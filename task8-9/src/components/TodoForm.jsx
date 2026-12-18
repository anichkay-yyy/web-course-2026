import React, { useState } from "react";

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
