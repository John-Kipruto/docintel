# DocIntel | TypeScript document intelligence

Next.js and NestJS with PostgreSQL/pgvector. No Python service. Local web http://localhost:3400; API http://localhost:3401/api. Copy `.env.example` to `.env` then `docker compose up --build -d`.

## Demo

Create a workspace. Ingest the content of `examples/leave-policy.txt` using the document ingestion form. Ask "How many annual leave days?" and inspect stored source passages. Try Search passages, Classify text, Review answer, and Evaluate answer (expected text). Reviews and answer history are scoped to the workspace. Local evaluation is token recall, not a factual correctness guarantee.

Local mode uses deterministic hashed-token vectors and extractive answers, no API cost. Set `OPENAI_API_KEY`, `OPENAI_MODEL` and `EMBEDDING_MODEL` to enable semantic embeddings and model-generated answers. A database-level embedding-model marker prevents mixing incompatible models; switching modes requires a migration or a fresh disposable volume. Send only authorized text to external providers. LLM output may be inaccurate despite prompt constraints; human review is important.

Text-only ingestion is synchronous and size-limited. PDF/DOCX extraction, OCR, asynchronous ingestion, autonomous agents, usage accounting and document-level ACLs are future extensions. No LLM calls were tested in assembly. Run `node ../scripts/smoke.mjs docintel` after startup (local mode recommended), or unit tests and build in `api`.
