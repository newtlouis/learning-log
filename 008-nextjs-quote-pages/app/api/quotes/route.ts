import { createQuote, listQuotes, validateQuoteInput } from "@/lib/quotes";

// GET /api/quotes?status=sent
export async function GET(request: Request) {
  const status = new URL(request.url).searchParams.get("status") ?? undefined;
  return Response.json(listQuotes(status));
}

// POST /api/quotes with a JSON body
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ errors: { body: "body must be valid JSON" } }, { status: 400 });
  }

  const result = validateQuoteInput(body);
  if (!result.ok) {
    return Response.json({ errors: result.errors }, { status: 422 });
  }
  return Response.json(createQuote(result.value), { status: 201 });
}
