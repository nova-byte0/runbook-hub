const api = {
  list: () => fetch("/api/runbooks").then((r) => r.json()),
  get: (id) => fetch(`/api/runbooks/${id}`).then((r) => r.json()),
  search: (q) => fetch(`/api/search?q=${encodeURIComponent(q)}`).then((r) => r.json()),
  create: (data) =>
    fetch("/api/runbooks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json()),
  update: (id, data) =>
    fetch(`/api/runbooks/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then((r) => r.json()),
  remove: (id) => fetch(`/api/runbooks/${id}`, { method: "DELETE" }),
};

const $ = (sel) => document.querySelector(sel);

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The search API marks matches with \x02 and \x03 so the snippet can be escaped before highlighting.
const highlight = (snippet) => escapeHtml(snippet).replace(/\x02/g, "<mark>").replace(/\x03/g, "</mark>");
let current = null;

async function refreshList(items) {
  const rows = items || (await api.list());
  const ul = $("#runbook-list");
  ul.innerHTML = "";
  rows.forEach((r) => {
    const li = document.createElement("li");
    li.dataset.id = r.id;
    li.innerHTML = `<strong>${escapeHtml(r.title)}</strong>
      <span class="chip sev-${escapeHtml(r.severity)}">${escapeHtml(r.severity)}</span>
      ${r.snippet ? `<p class="snippet">${highlight(r.snippet)}</p>` : ""}`;
    li.onclick = () => show(r.id);
    ul.appendChild(li);
  });
}

async function show(id) {
  current = await api.get(id);
  $("#viewer").hidden = false;
  $("#editor").hidden = true;
  $("#empty-state").hidden = true;
  $("#v-title").textContent = current.title;
  $("#v-service").textContent = current.service;
  $("#v-severity").textContent = current.severity;
  $("#v-severity").className = `chip sev-${current.severity}`;
  $("#v-tags").textContent = current.tags ? `tags: ${current.tags}` : "";
  $("#v-body").textContent = current.body;
}

function edit(rb) {
  $("#viewer").hidden = true;
  $("#editor").hidden = false;
  $("#empty-state").hidden = true;
  $("#e-id").value = rb?.id || "";
  $("#e-title").value = rb?.title || "";
  $("#e-service").value = rb?.service || "";
  $("#e-severity").value = rb?.severity || "low";
  $("#e-tags").value = rb?.tags || "";
  $("#e-body").value = rb?.body || "";
}

$("#new-btn").onclick = () => edit(null);
$("#edit-btn").onclick = () => edit(current);
$("#cancel-btn").onclick = () => (current ? show(current.id) : ($("#editor").hidden = true));

$("#delete-btn").onclick = async () => {
  if (!current || !confirm(`Delete "${current.title}"?`)) return;
  await api.remove(current.id);
  current = null;
  $("#viewer").hidden = true;
  $("#empty-state").hidden = false;
  refreshList();
};

$("#editor").onsubmit = async (e) => {
  e.preventDefault();
  const data = {
    title: $("#e-title").value,
    service: $("#e-service").value || "general",
    severity: $("#e-severity").value,
    tags: $("#e-tags").value,
    body: $("#e-body").value,
  };
  const id = $("#e-id").value;
  const saved = id ? await api.update(id, data) : await api.create(data);
  await refreshList();
  show(saved.id);
};

let debounce;
$("#search").oninput = (e) => {
  clearTimeout(debounce);
  debounce = setTimeout(async () => {
    const q = e.target.value.trim();
    refreshList(q ? await api.search(q) : null);
  }, 250);
};

refreshList();
