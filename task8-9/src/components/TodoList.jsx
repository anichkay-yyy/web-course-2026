import React from "react";
import { TodoItem } from "./TodoItem";

export function TodoList({ tasks, onToggle, onDelete }) {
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
