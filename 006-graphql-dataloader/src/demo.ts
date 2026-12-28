import { createBatchedContext, createNaiveContext } from "./context.js";
import { Db } from "./db.js";
import { run } from "./run.js";
import { seed } from "./seed.js";

const QUERY = "{ quotes { id customer { name } lines { name } } }";

for (const [label, build] of [
  ["naive", createNaiveContext],
  ["batched", createBatchedContext],
] as const) {
  const db = new Db(seed());
  await run(QUERY, build(db));
  console.log(`${label}: ${db.queries.length} queries`);
  for (const q of db.queries) console.log(`  ${q}`);
}
