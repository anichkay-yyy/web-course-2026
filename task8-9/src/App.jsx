import React, { memo, useState, useMemo, useCallback, useEffect } from "react";
import { filters, orders, selectTasks, loadTasks } from "./tasks";

export function TodoForm({ onAdd }) {
  const [text, setText] = useState(""),
    [completed, setCompleted] = useState(false);
  function submit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    onAdd(text.trim(), completed);
    setText("");
    setCompleted(false);
  }
  return (
    <form onSubmit={submit}>
      <input
        aria-label="Задача"
        placeholder="Что нужно сделать?"
        maxLength={180}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <select
        aria-label="Статус"
        value={completed ? "done" : "open"}
        onChange={(event) => setCompleted(event.target.value === "done")}
      >
        <option value="open">Активная</option>
        <option value="done">Выполнена</option>
      </select>
      <button type="submit" disabled={!text.trim()}>
        ＋ Добавить
      </button>
    </form>
  );
}
export const TodoItem = memo(function TodoItem({ task, onToggle, onDelete }) {
  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span>{task.text}</span>
      </label>
      <button onClick={() => onDelete(task.id)}>Удалить</button>
    </li>
  );
});
function TodoList({ tasks, onToggle, onDelete }) {
  return tasks.length ? (
    <ul>
      {tasks.map((task) => (
        <TodoItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  ) : (
    <p>Здесь пока нет задач</p>
  );
}
function Filters({ filter, order, onFilter, onOrder }) {
  return (
    <nav>
      {Object.keys(filters).map((name) => (
        <button
          key={name}
          aria-pressed={name === filter}
          onClick={() => onFilter(name)}
        >
          {name}
        </button>
      ))}
      <select
        aria-label="Сортировка"
        value={order}
        onChange={(event) => onOrder(event.target.value)}
      >
        {Object.keys(orders).map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </nav>
  );
}
function Stats({ tasks }) {
  const done = tasks.filter((t) => t.completed).length;
  return (
    <header>
      <small>
        Всего: {tasks.length} · Осталось: {tasks.length - done} · Выполнено:{" "}
        {done}
      </small>
      <progress aria-label="Прогресс" max={tasks.length || 1} value={done} />
    </header>
  );
}
export default function App() {
  const [tasks, setTasks] = useState(loadTasks),
    [filter, setFilter] = useState("Все"),
    [order, setOrder] = useState("Сначала новые");
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem("planner.react", JSON.stringify(tasks));
      setError("");
    } catch {
      setError("Не удалось сохранить задачи на устройстве");
    }
  }, [tasks]);
  const visible = useMemo(
    () => selectTasks(tasks, filter, order),
    [tasks, filter, order],
  );
  const toggle = useCallback(
    (id) =>
      setTasks((old) =>
        old.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
      ),
    [],
  );
  const remove = useCallback(
    (id) => setTasks((old) => old.filter((t) => t.id !== id)),
    [],
  );
  function add(text, completed) {
    const task = {
      id: crypto.randomUUID(),
      text,
      completed,
      created: Date.now(),
    };
    setTasks((old) => [...old, task]);
    setFilter("Все");
  }
  return (
    <main>
      <strong>✓ ПЛАН ДНЯ</strong>
      <h1>Мои задачи</h1>
      <Stats tasks={tasks} />
      <TodoForm onAdd={add} />
      {error && <p role="alert">{error}</p>}
      <section>
        <Filters
          filter={filter}
          order={order}
          onFilter={setFilter}
          onOrder={setOrder}
        />
        <TodoList tasks={visible} onToggle={toggle} onDelete={remove} />
      </section>
    </main>
  );
}
