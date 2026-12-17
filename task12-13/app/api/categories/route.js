import { categories, addCategory } from "../../../lib/db.js";
import { handle } from "../../../lib/http.js";
export const GET = handle(() => categories());
export const POST = handle(
  async (request) => addCategory(await request.json()),
  201,
);
