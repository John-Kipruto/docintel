import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  NotFoundException,
  BadGatewayException,
} from "@nestjs/common";
import { actor, requireRole, parse, pool, tx } from "./common";
import { register, login } from "./auth";
import { z } from "zod";
const text = z.string().trim().min(1).max(50000);
const query = z.object({ query: z.string().trim().min(1).max(2000) });
const vector = z.array(z.number().finite()).length(1536);
import { ai, model } from "./ai";
async function checkModel() {
  await pool.query(
    "INSERT INTO embedding_config(id,model) VALUES(true,$1) ON CONFLICT(id) DO NOTHING",
    [model],
  );
  const existing = (
    await pool.query("SELECT model FROM embedding_config WHERE id=true")
  ).rows[0];
  if (existing.model !== model)
    throw new BadGatewayException(
      "Embedding model changed; migrate embeddings or use a fresh demo database",
    );
}
async function retrieve(tenant: string, q: string) {
  await checkModel();
  const v = parse(vector, (await ai("embed", { text: q })).embedding);
  return (
    await pool.query(
      "SELECT c.id,c.content,d.name,c.position,1-(c.embedding <=> $2::vector) AS similarity FROM chunks c JOIN documents d ON d.id=c.document_id WHERE d.tenant_id=$1 AND (c.embedding <=> $2::vector)<0.85 ORDER BY c.embedding <=> $2::vector LIMIT 6",
      [tenant, JSON.stringify(v)],
    )
  ).rows;
}
@Controller()
export class Api {
  @Get("health") health() {
    return { ok: true };
  }
  @Post("register") register(@Body() b: unknown) {
    return register(b);
  }
  @Post("login") login(@Body() b: unknown) {
    return login(b);
  }
  @Get("documents") async docs(@Headers("authorization") h: string) {
    const a = actor(h);
    return (
      await pool.query(
        "SELECT id,name,created_at FROM documents WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 100",
        [a.tenant],
      )
    ).rows;
  }
  @Post("documents") async doc(
    @Headers("authorization") h: string,
    @Body() body: unknown,
  ) {
    const a = actor(h);
    const b = parse(
      z.object({ name: z.string().min(1).max(200), content: text }),
      body,
    );
    await checkModel();
    const parts = parse(
      z
        .array(z.object({ content: text, embedding: vector }))
        .min(1)
        .max(500),
      (await ai("ingest", { text: b.content })).chunks,
    );
    return tx(async (c) => {
      const d = (
        await c.query(
          "INSERT INTO documents(tenant_id,name,content) VALUES($1,$2,$3) RETURNING id,name",
          [a.tenant, b.name, b.content],
        )
      ).rows[0];
      for (const [i, p] of parts.entries())
        await c.query(
          "INSERT INTO chunks(document_id,position,content,embedding) VALUES($1,$2,$3,$4::vector)",
          [d.id, i, p.content, JSON.stringify(p.embedding)],
        );
      await c.query(
        "INSERT INTO audit(tenant_id,actor_id,action,details) VALUES($1,$2,$3,$4)",
        [
          a.tenant,
          a.sub,
          "DOCUMENT_INGESTED",
          JSON.stringify({ id: d.id, chunks: parts.length }),
        ],
      );
      return { ...d, chunks: parts.length };
    });
  }
  @Post("search") async search(
    @Headers("authorization") h: string,
    @Body() body: unknown,
  ) {
    const a = actor(h);
    return retrieve(a.tenant, parse(query, body).query);
  }
  @Post("ask") async ask(
    @Headers("authorization") h: string,
    @Body() body: unknown,
  ) {
    const a = actor(h);
    const q = parse(query, body).query;
    const sources = await retrieve(a.tenant, q);
    const result = parse(
      z.object({ answer: z.string(), mode: z.string() }),
      await ai("ask", {
        query: q,
        sources: sources.map((s) => ({ id: s.id, content: s.content })),
      }),
    );
    return (
      await pool.query(
        "INSERT INTO answers(tenant_id,question,answer,sources,mode) VALUES($1,$2,$3,$4,$5) RETURNING *",
        [a.tenant, q, result.answer, JSON.stringify(sources), result.mode],
      )
    ).rows[0];
  }
  @Get("answers") async answers(@Headers("authorization") h: string) {
    const a = actor(h);
    return (
      await pool.query(
        "SELECT * FROM answers WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 100",
        [a.tenant],
      )
    ).rows;
  }
  @Post("classify") classify(
    @Headers("authorization") h: string,
    @Body() body: unknown,
  ) {
    actor(h);
    return ai("classify", {
      text: parse(z.object({ content: text }), body).content,
    });
  }
  @Post("reviews") async review(
    @Headers("authorization") h: string,
    @Body() body: unknown,
  ) {
    const a = actor(h);
    requireRole(a, "ADMIN", "REVIEWER");
    const b = parse(
      z.object({
        answerId: z.string().uuid(),
        decision: z.enum(["APPROVED", "REJECTED"]),
        comment: z.string().max(5000),
      }),
      body,
    );
    const row = (
      await pool.query(
        "INSERT INTO reviews(answer_id,actor_id,decision,comment) SELECT id,$1,$2,$3 FROM answers WHERE id=$4 AND tenant_id=$5 RETURNING *",
        [a.sub, b.decision, b.comment, b.answerId, a.tenant],
      )
    ).rows[0];
    if (!row) throw new NotFoundException();
    return row;
  }
  @Get("reviews") async reviews(@Headers("authorization") h: string) {
    const a = actor(h);
    return (
      await pool.query(
        "SELECT r.* FROM reviews r JOIN answers a ON a.id=r.answer_id WHERE a.tenant_id=$1 ORDER BY r.created_at DESC LIMIT 100",
        [a.tenant],
      )
    ).rows;
  }
  @Post("evaluate") async evaluate(
    @Headers("authorization") h: string,
    @Body() body: unknown,
  ) {
    const a = actor(h);
    const b = parse(
      z.object({ answerId: z.string().uuid(), expected: text }),
      body,
    );
    const ans = (
      await pool.query(
        "SELECT answer FROM answers WHERE id=$1 AND tenant_id=$2",
        [b.answerId, a.tenant],
      )
    ).rows[0];
    if (!ans) throw new NotFoundException();
    const result = parse(
      z.object({ score: z.number().min(0).max(1), metric: z.string() }),
      await ai("evaluate", { answer: ans.answer, expected: b.expected }),
    );
    await pool.query(
      "INSERT INTO evaluations(answer_id,expected,score) VALUES($1,$2,$3)",
      [b.answerId, b.expected, result.score],
    );
    return result;
  }
  @Get("audit") async audit(@Headers("authorization") h: string) {
    const a = actor(h);
    return (
      await pool.query(
        "SELECT * FROM audit WHERE tenant_id=$1 ORDER BY id DESC LIMIT 100",
        [a.tenant],
      )
    ).rows;
  }
}
