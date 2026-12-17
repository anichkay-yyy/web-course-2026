import express from "express";
import cors from "cors";
import * as money from "./db.js";

const app = express();
app.use(
  cors(),
  express.json(),
  express.static(new URL("../client", import.meta.url).pathname),
);
function route(handler, status = 200) {
  return (req, res, next) => {
    try {
      res.status(status).json(handler(req));
    } catch (error) {
      next(error);
    }
  };
}
app.get(
  "/categories",
  route(() => money.categories()),
);
app.post(
  "/categories",
  route((req) => money.addCategory(req.body), 201),
);
app.get(
  "/transactions",
  route((req) => money.transactions(req.query)),
);
app.post(
  "/transactions",
  route((req) => money.save(req.body), 201),
);
app.put(
  "/transactions/:id",
  route((req) => money.save(req.body, req.params.id)),
);
app.delete(
  "/transactions/:id",
  route((req) => money.remove(req.params.id)),
);
app.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res
    .status(status)
    .json({ error: status === 500 ? "Ошибка базы данных" : error.message });
});
app.listen(3001, "127.0.0.1", () => console.log("http://localhost:3001"));
