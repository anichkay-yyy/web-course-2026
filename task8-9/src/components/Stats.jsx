import React from "react";

export function Stats({ tasks }) {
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
