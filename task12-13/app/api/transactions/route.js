import { transactions, save } from "../../../lib/db.js";
import { handle } from "../../../lib/http.js";
export const GET = handle((request) =>
  transactions(Object.fromEntries(new URL(request.url).searchParams)),
);
export const POST = handle(async (request) => save(await request.json()), 201);
