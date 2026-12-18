import React, { useState, useMemo, useCallback, useEffect } from "react";
import { selectTasks, loadTasks } from "./tasks";
import { Filters } from "./components/Filters";
import { Stats } from "./components/Stats";
import { TodoForm } from "./components/TodoForm";
import { TodoList } from "./components/TodoList";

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
