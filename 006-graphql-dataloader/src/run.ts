import { graphql } from "graphql";
import type { Context } from "./context.js";
import { schema } from "./schema.js";

/** Runs one GraphQL query string against the schema. One call = one request. */
export function run(source: string, contextValue: Context, variableValues?: Record<string, unknown>) {
  return graphql({ schema, source, contextValue, variableValues });
}
