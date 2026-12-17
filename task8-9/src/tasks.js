export const filters = {
  Все: () => true,
  Активные: (task) => !task.completed,
  Завершённые: (task) => task.completed,
};
export const orders = {
  "Сначала новые": (a, b) => b.created - a.created,
  "Сначала старые": (a, b) => a.created - b.created,
  "По алфавиту": (a, b) => a.text.localeCompare(b.text, "ru"),
};
export function selectTasks(tasks, filter, order) {
  if (!Object.hasOwn(filters, filter) || !Object.hasOwn(orders, order))
    throw new RangeError("Неизвестный фильтр или сортировка");
  return tasks.filter(filters[filter]).sort(orders[order]);
}
export function loadTasks() {
  try {
    const tasks = JSON.parse(localStorage.getItem("planner.react") ?? "[]");
    if (
      Array.isArray(tasks) &&
      tasks.every(
        (t) =>
          typeof t?.text === "string" &&
          typeof t.id === "string" &&
          typeof t.completed === "boolean" &&
          Number.isFinite(t.created),
      )
    )
      return tasks;
  } catch (error) {
    console.warn("Ошибка чтения задач", error);
  }
  return [];
}
