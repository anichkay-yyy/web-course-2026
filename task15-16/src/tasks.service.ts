import { Injectable } from "@angular/core";
interface Task {
  id: string;
  text: string;
  completed: boolean;
}
@Injectable({ providedIn: "root" })
export class TasksService {
  tasks: Task[] = [];
  error = "";
  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem("planner.angular") ?? "[]");
      if (
        !Array.isArray(saved) ||
        !saved.every(
          (t) =>
            typeof t?.text === "string" &&
            typeof t.id === "string" &&
            typeof t.completed === "boolean",
        )
      )
        throw new Error();
      this.tasks = saved;
    } catch {
      this.error = "Не удалось загрузить список";
    }
  }
  get done() {
    return this.tasks.filter((t) => t.completed).length;
  }
  add(text: string, completed: boolean) {
    if (!text.trim()) return;
    this.tasks.unshift({
      id: crypto.randomUUID(),
      text: text.trim(),
      completed,
    });
    this.save();
  }
  toggle(task: Task) {
    task.completed = !task.completed;
    this.save();
  }
  remove(id: string) {
    this.tasks = this.tasks.filter((t) => t.id !== id);
    this.save();
  }
  private save() {
    try {
      localStorage.setItem("planner.angular", JSON.stringify(this.tasks));
      this.error = "";
    } catch {
      this.error = "Не удалось сохранить задачи на устройстве";
    }
  }
}
