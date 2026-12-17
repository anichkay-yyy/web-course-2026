import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { bootstrapApplication } from "@angular/platform-browser";
import { TasksService } from "./tasks.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./app.html",
})
class AppComponent {
  constructor(public store: TasksService) {}
  text = "";
  completed = false;
  filters = ["Все", "Активные", "Завершённые"];
  filter = "Все";
  order = "Сначала новые";
  get visible() {
    const list = this.store.tasks.filter(
      (t) =>
        this.filter === "Все" ||
        t.completed === (this.filter === "Завершённые"),
    );
    if (this.order === "По алфавиту")
      return list.sort((a, b) => a.text.localeCompare(b.text, "ru"));
    return this.order === "Сначала старые" ? list.reverse() : list;
  }
  add() {
    if (!this.text.trim()) return;
    this.store.add(this.text, this.completed);
    this.text = "";
    this.completed = false;
    this.filter = "Все";
  }
}
bootstrapApplication(AppComponent).catch((error) => console.error(error));
