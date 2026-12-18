import { createElement as h } from "react";
import { it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import App from "./App";
import { TodoForm } from "./components/TodoForm";
import { TodoItem } from "./components/TodoItem";

afterEach(() => {
  cleanup();
  localStorage.clear();
});
it("показывает поле и блокирует добавление пробелов", () => {
  render(h(TodoForm));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "  " } });
  expect(screen.getByRole("button", { name: /Добавить/ }).disabled).toBe(true);
});
it("передаёт очищенный текст и выбранный статус", () => {
  const onAdd = vi.fn();
  render(h(TodoForm, { onAdd }));
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: " Ужин " },
  });
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "done" } });
  fireEvent.click(screen.getByRole("button"));
  expect(onAdd).toHaveBeenCalledWith("Ужин", true);
});
it("удаляет по идентификатору", () => {
  const onDelete = vi.fn();
  render(
    h(TodoItem, {
      task: { id: "a", completed: false, text: "Парк" },
      onDelete,
    }),
  );
  fireEvent.click(screen.getByText("Удалить"));
  expect(onDelete).toHaveBeenCalledWith("a");
});
it("сохраняет статус, фильтрует и удаляет после повторного открытия", () => {
  render(h(App));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Хлеб" } });
  fireEvent.click(screen.getByText(/Добавить/));
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByText("Активные"));
  expect(screen.queryByText("Хлеб")).toBeNull();
  cleanup();
  render(h(App));
  expect(screen.getByRole("checkbox").checked).toBe(true);
  fireEvent.click(screen.getByText("Удалить"));
  expect(screen.queryByText("Хлеб")).toBeNull();
});
