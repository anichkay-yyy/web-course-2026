const format = new Intl.NumberFormat("ru", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function options(select, categories, all = false) {
  const previous = select.value;
  select.replaceChildren(...categories.map((c) => new Option(c.name, c.id)));
  if (all) select.prepend(new Option("Все категории", ""));
  if ([...select.options].some((o) => o.value === previous))
    select.value = previous;
}
function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}
export function render(rows, edit, remove) {
  const totals = { income: 0, expense: 0 };
  const list = document.querySelector("#list");
  list.replaceChildren();
  if (!rows.length)
    list.append(element("p", "Нет операций за выбранный период", "empty"));
  for (const row of rows) {
    totals[row.type] += Math.round(row.amount * 100);
    const line = element("article", "", "row");
    const info = element("div", "");
    info.append(
      element("strong", row.name),
      element("small", [row.date, row.comment].filter(Boolean).join(" · ")),
    );
    const amount = element(
      "b",
      (row.type === "income" ? "+" : "−") + format.format(row.amount),
      row.type,
    );
    const change = element("button", "Изменить"),
      del = element("button", "Удалить", "expense");
    change.onclick = () => edit(row);
    del.onclick = () => remove(row.id);
    line.append(info, amount, change, del);
    list.append(line);
  }
  totals.balance = totals.income - totals.expense;
  for (const [key, value] of Object.entries(totals))
    document.getElementById(key).textContent = format.format(value / 100);
}
