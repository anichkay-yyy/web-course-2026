import test from "node:test";
import assert from "node:assert/strict";
process.env.MONEY_DB = ":memory:";
const money = await import("./db.js");
const entry = { amount: 12.5, date: "2026-04-02", category_id: 1 };
test("Проверка суммы, категории и даты", () => {
  for (const patch of [
    { amount: 0 },
    { amount: "12" },
    { category_id: 999 },
    { date: "2026-02-31" },
  ]) {
    assert.throws(() => money.save({ ...entry, ...patch }), { status: 400 });
  }
});
test("Фильтры SQL и редактирование", () => {
  const category = money.addCategory({ name: "Кино", type: "expense" });
  const first = money.save(entry);
  const second = money.save({ ...entry, category_id: category.id });
  assert.deepEqual(
    money.transactions({
      from: entry.date,
      to: entry.date,
      type: "expense",
      category_id: String(category.id),
    }),
    [second],
  );
  assert.deepEqual(money.transactions({ type: "income" }), []);
  assert.deepEqual(money.transactions({ to: "2026-03-31" }), []);
  assert.equal(money.save({ ...entry, amount: 44 }, first.id).amount, 44);
  money.remove(first.id);
  assert.throws(() => money.remove(first.id), { status: 404 });
});
