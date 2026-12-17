"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { request } from "../lib/api";

export default function Editor({ id }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]),
    [row, setRow] = useState(null);
  const [type, setType] = useState("expense"),
    [category, setCategory] = useState("");
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cats, entry] = await Promise.all([
          request("categories"),
          id
            ? request("transactions/" + id)
            : { type: "expense", date: new Date().toLocaleDateString("sv-SE") },
        ]);
        if (active) {
          setRow(entry);
          setCategories(cats);
          setType(entry.type);
          setCategory(
            entry.category_id ??
              cats.find((c) => c.type === entry.type)?.id ??
              "",
          );
        }
      } catch (reason) {
        if (active) setError(reason.message);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);
  async function perform(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }
  function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    perform(async () => {
      await request(
        id ? "transactions/" + id : "transactions",
        id ? "PUT" : "POST",
        {
          ...values,
          amount: Number(values.amount),
          category_id: Number(category),
        },
      );
      router.push("/");
    });
  }
  function createCategory(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = new FormData(form).get("name");
    perform(async () => {
      const created = await request("categories", "POST", { name, type });
      setCategories([...categories, created]);
      setCategory(created.id);
      form.reset();
      form.parentElement.open = false;
    });
  }
  function remove() {
    if (confirm("Удалить операцию?"))
      perform(async () => {
        await request("transactions/" + id, "DELETE");
        router.push("/");
      });
  }
  return (
    <>
      <Link href="/">← Все операции</Link>
      <h1>{id ? "Операция №" + id : "Новая операция"}</h1>
      {error && <p role="alert">{error}</p>}
      {!row ? (
        !error && <p>Загрузка…</p>
      ) : (
        <>
          <section>
            {id && (
              <h2 className={row.type}>
                {row.name} · {row.type === "income" ? "+" : "−"}
                {row.amount.toFixed(2)} BYN
              </h2>
            )}
            <form onSubmit={save}>
              <label>
                Сумма, BYN
                <input
                  type="number"
                  step=".01"
                  min=".01"
                  required
                  name="amount"
                  defaultValue={row.amount}
                />
              </label>
              <label>
                Тип
                <select
                  value={type}
                  onChange={(event) => {
                    const next = event.target.value;
                    setType(next);
                    setCategory(
                      categories.find((c) => c.type === next)?.id ?? "",
                    );
                  }}
                >
                  <option value="expense">Расход</option>
                  <option value="income">Доход</option>
                </select>
              </label>
              <label>
                Категория
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Дата
                <input
                  type="date"
                  required
                  name="date"
                  defaultValue={row.date}
                />
              </label>
              <label className="wide">
                Комментарий
                <input
                  name="comment"
                  maxLength={300}
                  defaultValue={row.comment}
                />
              </label>
              <button disabled={busy} type="submit">
                Сохранить
              </button>
              {id && (
                <button
                  disabled={busy}
                  className="expense"
                  type="button"
                  onClick={remove}
                >
                  Удалить
                </button>
              )}
            </form>
          </section>
          <details>
            <summary>
              ＋ Категория для {type === "income" ? "доходов" : "расходов"}
            </summary>
            <form onSubmit={createCategory}>
              <label>
                Название
                <input required maxLength={60} name="name" />
              </label>
              <button disabled={busy} type="submit">
                Создать
              </button>
            </form>
          </details>
        </>
      )}
    </>
  );
}
