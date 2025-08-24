// storage (single key: items + seq)
const KEY = "pdd_min_v2";
const load = () =>
  JSON.parse(localStorage.getItem(KEY) || '{"items":[],"seq":0}');
let { items, seq } = load();
const save = () =>
  localStorage.setItem(KEY, JSON.stringify({ items, seq }));

// state & DOM
const getEl = (id) => document.getElementById(id);
const listEl   = getEl("list");
const statsEl  = getEl("stats");
const titleEl  = getEl("title");
const addBtn   = getEl("add");
const clearBtn = getEl("clearAll");
const queryEl  = getEl("q");
const sortByEl = getEl("sortBy");
const sortDirEl= getEl("sortDir");

// utils
const now = () => Date.now();
const fmtDate = (t) => new Date(t).toLocaleDateString();

// actions: add
addBtn.addEventListener("click", () => {
  const t = titleEl.value.trim();
  if (!t) return;
  items.push({ id: seq++, title: t, createdAt: now() }); // ids: 0,1,2,...
  save();
  titleEl.value = "";
  render();
});

// actions: clear all (also reset seq)
clearBtn.addEventListener("click", () => {
  items = [];
  seq = 0;
  save();
  render();
});

// controls: live filter/sort
[queryEl, sortByEl, sortDirEl].forEach((c) => {
  c.addEventListener("input", render);
  c.addEventListener("change", render);
});

// list actions: edit / delete
listEl.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.classList.contains("edit")) {
    const it = items.find((x) => x.id === id);
    const nt = prompt("Edit title", it.title);
    if (nt && nt.trim() && nt !== it.title) {
      it.title = nt.trim();
      save();
      render();
    }
  } else if (e.target.classList.contains("del")) {
    items = items.filter((x) => x.id !== id);
    save();
    render();
  }
});

// render
function render() {
  const q = queryEl.value.trim().toLowerCase();
  const by = sortByEl.value;
  const dir = sortDirEl.value;

  // filter (destructuring)
  let view = items.filter(({ title }) =>
    (title || "").toLowerCase().includes(q)
  );

  // sort
  const pick = (o) => (by === "createdAt" ? o.createdAt : o[by] ?? "");
  view.sort((a, b) => {
    const A = pick(a);
    const B = pick(b);
    const cmp = typeof A === "string" ? A.localeCompare(B) : A - B;
    return dir === "asc" ? cmp : -cmp;
  });

  // map to DOM (destructuring)
  listEl.innerHTML = view.length
    ? view
        .map(
          ({ id, title, createdAt }) => `
      <li data-id="${id}">
        <div class="item">
          <div class="grow"><strong>${title}</strong> <small>(${fmtDate(createdAt)})</small></div>
          <a class="btn edit">edit</a>
          <a class="btn del">del</a>
        </div>
      </li>`
        )
        .join("")
    : '<li><small>Empty.</small></li>';

  // reduce → stats
  const { total } = items.reduce(
    (acc) => ((acc.total += 1), acc),
    { total: 0 }
  );
  statsEl.textContent = `total: ${total}`;
}

// init
render();
