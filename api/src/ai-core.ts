import { createHash } from "node:crypto";
export const DIM = 1536;
export function terms(s: string) {
  return s.toLowerCase().match(/[a-z0-9]+/g) || [];
}
export function chunks(s: string, size = 180, overlap = 30) {
  if (size <= overlap || overlap < 0) throw Error("Invalid chunk settings");
  const w = s.trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < w.length; i += size - overlap) {
    out.push(w.slice(i, i + size).join(" "));
    if (i + size >= w.length) break;
  }
  return out;
}
export function localEmbedding(s: string) {
  const v = Array<number>(DIM).fill(0);
  for (const t of terms(s)) {
    const h = createHash("sha256").update(t).digest();
    const n = h.readUInt32BE(0);
    v[n % DIM] += h[4] & 1 ? 1 : -1;
  }
  const norm = Math.hypot(...v);
  return norm ? v.map((x) => x / norm) : v;
}
export function overlapScore(a: string, b: string) {
  const x = new Set(terms(a)),
    y = new Set(terms(b));
  return y.size ? [...y].filter((t) => x.has(t)).length / y.size : 0;
}
export function classify(s: string) {
  const t = new Set(terms(s));
  const rules: Record<string, string[]> = {
    FINANCE: ["invoice", "payment", "balance", "tax"],
    LEGAL: ["contract", "agreement", "clause", "liability"],
    HR: ["employee", "salary", "leave", "recruitment"],
  };
  const scores = Object.entries(rules)
    .map(([k, v]) => ({ k, n: v.filter((x) => t.has(x)).length }))
    .sort((a, b) => b.n - a.n);
  return scores[0].n ? scores[0].k : "OTHER";
}
