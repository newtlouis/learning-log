import {
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";
import type { Context } from "./context.js";
import type { Customer, Line, Quote } from "./db.js";

const CustomerType = new GraphQLObjectType<Customer, Context>({
  name: "Customer",
  fields: {
    id: { type: new GraphQLNonNull(GraphQLInt) },
    name: { type: new GraphQLNonNull(GraphQLString) },
  },
});

const LineType = new GraphQLObjectType<Line, Context>({
  name: "Line",
  fields: {
    id: { type: new GraphQLNonNull(GraphQLInt) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    quantity: { type: new GraphQLNonNull(GraphQLInt) },
    unitPriceCents: { type: new GraphQLNonNull(GraphQLInt) },
  },
});

const QuoteType = new GraphQLObjectType<Quote, Context>({
  name: "Quote",
  fields: {
    id: { type: new GraphQLNonNull(GraphQLInt) },
    status: { type: new GraphQLNonNull(GraphQLString) },
    // A resolver runs once PER quote. Each one asks the context for its customer.
    customer: {
      type: CustomerType,
      resolve: (quote, _args, ctx) => ctx.customer(quote.customerId),
    },
    lines: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(LineType))),
      resolve: (quote, _args, ctx) => ctx.linesOf(quote.id),
    },
    // Computed from the lines, so it asks for the same data as the `lines` field.
    totalCents: {
      type: new GraphQLNonNull(GraphQLInt),
      resolve: async (quote, _args, ctx) => {
        const lines = await ctx.linesOf(quote.id);
        return lines.reduce((sum, l) => sum + l.quantity * l.unitPriceCents, 0);
      },
    },
  },
});

const QueryType = new GraphQLObjectType<unknown, Context>({
  name: "Query",
  fields: {
    quotes: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(QuoteType))),
      args: { status: { type: GraphQLString } },
      resolve: (_root, args: { status?: string }, ctx) => ctx.db.listQuotes(args.status),
    },
    quote: {
      type: QuoteType,
      args: { id: { type: new GraphQLNonNull(GraphQLInt) } },
      resolve: async (_root, args: { id: number }, ctx) =>
        (await ctx.db.quoteById(args.id)) ?? null,
    },
  },
});

export const schema = new GraphQLSchema({ query: QueryType });
