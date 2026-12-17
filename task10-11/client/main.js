import { request } from "./api.js";
import { options, render } from "./ui.js";
const entry = document.forms.entry,
  category = document.forms.category,
  filters = document.forms.filters;
const fields = entry.elements,
  cancel = document.querySelector("#cancel"),
  alertBox = document.querySelector("[role=alert]");
let categories = [],
  editing = null,
  revision = 0;
async function run(action) {
  alertBox.textContent = "";
  try {
    await action();
  } catch (error) {
    alertBox.textContent = error.message;
    alertBox.scrollIntoView();
  }
}
function updateOptions() {
  options(
    fields.category_id,
    categories.filter((c) => c.type === fields.type.value),
  );
  options(filters.elements.category_id, categories, true);
}
function edit(row) {
  editing = row?.id ?? null;
  entry.reset();
  fields.type.value = row?.type ?? "expense";
  updateOptions();
  fields.date.value = row?.date ?? new Date().toLocaleDateString("sv-SE");
  if (row) {
    fields.amount.value = row.amount;
    fields.category_id.value = row.category_id;
    fields.comment.value = row.comment;
    fields.amount.focus();
  }
  cancel.hidden = !row;
  document.querySelector("#heading").textContent = row
    ? "Редактирование"
    : "Новая операция";
}
async function refresh() {
  const ticket = ++revision;
  const query = new URLSearchParams(
    [...new FormData(filters)].filter(([, v]) => v),
  );
  const rows = await request("transactions?" + query);
  if (ticket !== revision) return;
  localStorage.setItem("money.filters", query.toString());
  render(rows, edit, (id) =>
    run(async () => {
      if (!confirm("Удалить операцию?")) return;
      await request("transactions/" + id, "DELETE");
      if (editing === id) edit();
      await refresh();
    }),
  );
}
function submit(form, action) {
  form.onsubmit = (event) => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    run(action).finally(() => (button.disabled = false));
  };
}
fields.type.onchange = updateOptions;
cancel.onclick = () => edit();
submit(entry, async () => {
  const body = Object.fromEntries(new FormData(entry));
  body.amount = Number(body.amount);
  body.category_id = Number(body.category_id);
  await request(
    editing ? "transactions/" + editing : "transactions",
    editing ? "PUT" : "POST",
    body,
  );
  edit();
  await refresh();
});
submit(category, async () => {
  const created = await request(
    "categories",
    "POST",
    Object.fromEntries(new FormData(category)),
  );
  categories.push(created);
  fields.type.value = created.type;
  updateOptions();
  fields.category_id.value = created.id;
  category.reset();
  category.parentElement.open = false;
});
submit(filters, refresh);
document.querySelector("#clear").onclick = () => {
  filters.reset();
  run(refresh);
};
run(async () => {
  categories = await request("categories");
  edit();
  for (const [key, value] of new URLSearchParams(
    localStorage.getItem("money.filters") || "",
  )) {
    if (filters.elements.namedItem(key))
      filters.elements.namedItem(key).value = value;
  }
  await refresh();
});
