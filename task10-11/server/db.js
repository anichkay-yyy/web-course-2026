import Database from "better-sqlite3";
import path from "node:path";

const db = new Database(
  process.env.MONEY_DB || path.join(process.cwd(), "database.sqlite"),
);
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS categories (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
 type TEXT NOT NULL CHECK(type IN ('income','expense'))
);
CREATE TABLE IF NOT EXISTS transactions (
 id INTEGER PRIMARY KEY AUTOINCREMENT, amount REAL NOT NULL,
 category_id INTEGER NOT NULL REFERENCES categories(id), date TEXT NOT NULL, comment TEXT
);
INSERT INTO categories(name,type)
SELECT column1,column2 FROM (VALUES ('Еда','expense'),('Транспорт','expense'),('Зарплата','income'))
WHERE NOT EXISTS (SELECT 1 FROM categories);
`);

function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status });
}
function id(value) {
  check(
    /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)),
    "Неверный идентификатор",
  );
  return Number(value);
}
function date(value) {
  check(
    typeof value === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().startsWith(value),
    "Некорректная дата",
  );
  return value;
}
function type(value) {
  check(["income", "expense"].includes(value), "Выберите доход или расход");
  return value;
}
export function categories() {
  return db.prepare("SELECT * FROM categories ORDER BY id").all();
}
export function addCategory(body) {
  const name = body?.name;
  check(
    typeof name === "string" && name.trim() && name.length <= 60,
    "Название должно содержать от 1 до 60 символов",
  );
  const kind = type(body.type);
  const result = db
    .prepare("INSERT INTO categories(name,type) VALUES (?,?)")
    .run(name.trim(), kind);
  return { id: result.lastInsertRowid, name: name.trim(), type: kind };
}
const select = `SELECT t.*,c.name,c.type FROM transactions t JOIN categories c ON c.id=t.category_id`;
export function transactions(query) {
  const where = [],
    args = [];
  function clause(sql, value) {
    where.push(sql);
    args.push(value);
  }
  if (query.category_id !== undefined)
    clause("t.category_id = ?", id(query.category_id));
  if (query.type !== undefined) clause("c.type = ?", type(query.type));
  if (query.from !== undefined) clause("t.date >= ?", date(query.from));
  if (query.to !== undefined) clause("t.date <= ?", date(query.to));
  check(!(query.from > query.to), "Начало периода позже конца");
  const filter = where.length ? " WHERE " + where.join(" AND ") : "";
  return db
    .prepare(select + filter + " ORDER BY t.date DESC,t.id DESC")
    .all(...args);
}
export function transaction(key) {
  const row = db.prepare(select + " WHERE t.id=?").get(id(key));
  check(row, "Операция не найдена", 404);
  return row;
}
export function save(body, key) {
  if (key !== undefined) transaction(key);
  const { amount, category_id, comment = "" } = body ?? {};
  check(
    Number.isFinite(amount) &&
      amount > 0 &&
      Number.isSafeInteger(Math.round(amount * 100)) &&
      Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-6 &&
      amount >= 0.01,
    "Введите положительную сумму с точностью до копеек",
  );
  check(
    Number.isSafeInteger(category_id) &&
      db.prepare("SELECT id FROM categories WHERE id=?").get(category_id),
    "Категория не найдена",
  );
  check(
    typeof comment === "string" && comment.length <= 300,
    "Комментарий до 300 символов",
  );
  const values = [amount, category_id, date(body.date), comment.trim()];
  if (key === undefined) {
    return transaction(
      db
        .prepare(
          "INSERT INTO transactions(amount,category_id,date,comment) VALUES (?,?,?,?)",
        )
        .run(...values).lastInsertRowid,
    );
  }
  db.prepare(
    "UPDATE transactions SET amount=?,category_id=?,date=?,comment=? WHERE id=?",
  ).run(...values, id(key));
  return transaction(key);
}
export function remove(key) {
  const row = transaction(key);
  db.prepare("DELETE FROM transactions WHERE id=?").run(row.id);
  return row;
}
