import { it, expect } from "vitest";
import { selectTasks } from "./tasks";
const tasks = Object.freeze([
  { text: "Банк", created: 1, completed: false },
  { text: "Аптека", created: 2, completed: true },
]);
const newest = "Сначала новые";
it("сортирует по алфавиту без изменения исходника", () =>
  expect(selectTasks(tasks, "Все", "По алфавиту")).toEqual([
    tasks[1],
    tasks[0],
  ]));
it("показывает сначала новые", () =>
  expect(selectTasks(tasks, "Все", newest)).toEqual([tasks[1], tasks[0]]));
it("возвращает старые первыми", () =>
  expect(selectTasks([...tasks].reverse(), "Все", "Сначала старые")).toEqual(
    tasks,
  ));
it("оставляет активные", () =>
  expect(selectTasks(tasks, "Активные", newest)).toEqual([tasks[0]]));
it("обрабатывает пустой список", () =>
  expect(selectTasks([], "Все", newest)).toEqual([]));
it("нет выполненных", () =>
  expect(selectTasks([tasks[0]], "Завершённые", newest)).toEqual([]));
it("отклоняет неизвестный фильтр", () =>
  expect(() => selectTasks(tasks, "?", newest)).toThrow(RangeError));
