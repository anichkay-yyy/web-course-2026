import { transaction, save, remove } from "../../../../lib/db.js";
import { handle } from "../../../../lib/http.js";
export const GET = handle(async (request, { params }) =>
  transaction((await params).id),
);
export const PUT = handle(async (request, { params }) =>
  save(await request.json(), (await params).id),
);
export const DELETE = handle(async (request, { params }) =>
  remove((await params).id),
);
