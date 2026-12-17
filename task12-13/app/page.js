"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { request } from "../lib/api";

const format = new Intl.NumberFormat("ru", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
function Summary({ rows }) {
  const totals = { income: 0, expense: 0 };
  for (const row of rows) totals[row.type] += Math.round(row.amount * 100);
  return (
    <div className="stats">
      <div>
        Баланс<b>{format.format((totals.income - totals.expense) / 100)}</b>
      </div>
      <div>
        Доходы<b className="income">{format.format(totals.income / 100)}</b>
      </div>
      <div>
        Расходы<b className="expense">{format.format(totals.expense / 100)}</b>
      </div>
    </div>
  );
}
export default function Home() {
  const [categories, setCategories] = useState([]),
    [rows, setRows] = useState(null);
  const [query, setQuery] = useState(""),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setError("");
    setRows(null);
    Promise.all([request("categories"), request("transactions?" + query)])
      .then(([cats, entries]) => {
        if (active) {
          setCategories(cats);
          setRows(entries);
        }
      })
      .catch((reason) => {
        if (active) setError(reason.message);
      });
    return () => {
      active = false;
    };
  }, [query]);
  function filter(event) {
    event.preventDefault();
    setQuery(
      new URLSearchParams(
        [...new FormData(event.currentTarget)].filter(([, v]) => v),
      ).toString(),
    );
  }
  return (
    <>
      <header>
        <h1>Мои финансы</h1>
        <Link className="button" href="/add">
          ＋ Новая операция
        </Link>
      </header>
      {rows && <Summary rows={rows} />}
      <section>
        <h2>История операций</h2>
        <form onSubmit={filter} onReset={() => setQuery("")}>
          <label>
            Тип
            <select name="type">
              <option value="">Все типы</option>
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
          </label>
          <label>
            Категория
            <select name="category_id">
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            С<input type="date" name="from" />
          </label>
          <label>
            По
            <input type="date" name="to" />
          </label>
          <button type="submit">Применить</button>
          <button type="reset">Сбросить</button>
        </form>
        {error ? (
          <p role="alert">{error}</p>
        ) : !rows ? (
          <p className="empty">Загрузка…</p>
        ) : !rows.length ? (
          <p className="empty">Нет операций за выбранный период</p>
        ) : (
          rows.map((row) => (
            <article className="row" key={row.id}>
              <div>
                <Link href={"/transaction/" + row.id}>{row.name}</Link>
                <small>
                  {row.date} {row.comment}
                </small>
              </div>
              <b className={row.type}>
                {row.type === "income" ? "+" : "−"}
                {format.format(row.amount)}
              </b>
              <Link href={"/transaction/" + row.id}>Подробнее →</Link>
            </article>
          ))
        )}
      </section>
    </>
  );
}
