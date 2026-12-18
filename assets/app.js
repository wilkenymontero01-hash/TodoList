/* =========================================================
   Todo List · estado en un arreglo de objetos, render a partir del estado
   y guardado automático en localStorage.
   Tarea: { id, descripcion, completado, prioridad, limite, creada }
   ========================================================= */

const $ = (s) => document.querySelector(s);
const el = {
  form: $("#form"), input: $("#inputTarea"), prio: $("#prio"), limite: $("#fechaLim"), aviso: $("#aviso"),
  lista: $("#listaTareas"), vacio: $("#vacio"), buscar: $("#buscar"), orden: $("#orden"), filtros: $("#filtros"),
  total: $("#totalTareas"), hechas: $("#tareasRealizadas"), pend: $("#pendientes"), pct: $("#pct"), arco: $("#arco"),
  cT: $("#c-todas"), cP: $("#c-pend"), cH: $("#c-hechas"),
  toast: $("#toast"), tema: $("#tema"), fecha: $("#fecha"),
};

const PESO = { alta: 0, media: 1, baja: 2 };
const NOMBRE_PRIO = { alta: "Alta", media: "Media", baja: "Baja" };

// Las tres tareas del desafío original aparecen la primera vez que se abre la app.
const INICIALES = [
  { id: "1", descripcion: "Estudiar JavaScript", completado: false, prioridad: "alta", limite: "", creada: 1 },
  { id: "2", descripcion: "Hacer el desafío", completado: false, prioridad: "media", limite: "", creada: 2 },
  { id: "3", descripcion: "Practicar DOM", completado: false, prioridad: "media", limite: "", creada: 3 },
];

let tareas = cargar();
let filtro = "todas", nuevoId_ = null, editando = null, arrastrando = null, deshacer = null, tToast = 0;

/* ---------- Persistencia ---------- */
function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem("todo:tareas"));
    if (Array.isArray(d)) return d;
  } catch { /* primera vez o datos dañados */ }
  return structuredClone(INICIALES);
}
const guardar = () => { try { localStorage.setItem("todo:tareas", JSON.stringify(tareas)); } catch { /* sin espacio */ } };
const nuevoId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));

/* ---------- Utilidades ---------- */
const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
function infoFecha(limite) {
  if (!limite) return null;
  const [y, m, d] = limite.split("-").map(Number);
  const f = new Date(y, m - 1, d), dias = Math.round((f - hoy()) / 86400000);
  const txt = dias === 0 ? "Hoy" : dias === 1 ? "Mañana" : dias === -1 ? "Ayer"
    : f.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
  return { txt, vencida: dias < 0, pronto: dias >= 0 && dias <= 1 };
}
function avisar(msg, ok = false) { el.aviso.textContent = msg; el.aviso.className = "aviso" + (ok ? " ok" : ""); }

/* ---------- Acciones (modifican el estado y vuelven a pintar) ---------- */
function agregar(descripcion, prioridad, limite) {
  const texto = descripcion.trim().replace(/\s+/g, " ");
  if (!texto) return avisar("Escribe una tarea antes de agregarla.");
  if (tareas.some((t) => t.descripcion.toLowerCase() === texto.toLowerCase() && !t.completado)) return avisar("Esa tarea ya está en tu lista.");
  const t = { id: nuevoId(), descripcion: texto, completado: false, prioridad, limite, creada: Date.now() };
  nuevoId_ = t.id; tareas.unshift(t);
  avisar("");
  pintar();
}
const cambiar = (id) => { const t = tareas.find((x) => x.id === id); if (t) { t.completado = !t.completado; pintar(); } };
function eliminar(id) {
  const i = tareas.findIndex((x) => x.id === id); if (i < 0) return;
  const [t] = tareas.splice(i, 1);
  deshacer = () => { tareas.splice(Math.min(i, tareas.length), 0, t); pintar(); };
  mostrarToast(`Eliminaste «${t.descripcion.slice(0, 28)}${t.descripcion.length > 28 ? "…" : ""}»`);
  pintar();
}
function guardarEdicion(id, texto) {
  const t = tareas.find((x) => x.id === id), limpio = texto.trim().replace(/\s+/g, " ");
  editando = null;
  if (t && limpio) t.descripcion = limpio;
  pintar();
}

/* ---------- Aviso con «Deshacer» ---------- */
function mostrarToast(msg) {
  el.toast.hidden = false; el.toast.firstElementChild.textContent = msg;
  clearTimeout(tToast); tToast = setTimeout(() => (el.toast.hidden = true), 6000);
}
el.toast.querySelector("button").addEventListener("click", () => { deshacer?.(); deshacer = null; el.toast.hidden = true; });

/* ---------- Render ---------- */
function visibles() {
  const q = el.buscar.value.trim().toLowerCase();
  let l = tareas.filter((t) =>
    (filtro === "todas" || (filtro === "hechas" ? t.completado : !t.completado)) &&
    (!q || t.descripcion.toLowerCase().includes(q)));
  if (el.orden.value === "prioridad") l = [...l].sort((a, b) => PESO[a.prioridad] - PESO[b.prioridad]);
  if (el.orden.value === "fecha") l = [...l].sort((a, b) => (a.limite || "9999") < (b.limite || "9999") ? -1 : 1);
  return l;
}

function pintar() {
  const lista = visibles();
  el.lista.innerHTML = "";
  for (const t of lista) el.lista.append(crearItem(t));

  const total = tareas.length, hechas = tareas.filter((t) => t.completado).length, pct = total ? Math.round((hechas / total) * 100) : 0;
  el.total.textContent = total; el.hechas.textContent = hechas; el.pend.textContent = total - hechas;
  el.cT.textContent = total; el.cP.textContent = total - hechas; el.cH.textContent = hechas;
  el.pct.textContent = pct + "%"; el.arco.style.strokeDashoffset = 100 - pct;

  el.vacio.hidden = lista.length > 0;
  if (!lista.length) {
    el.vacio.innerHTML = total === 0 ? "<b>Todo al día</b><p>No tienes tareas. Agrega la primera arriba.</p>"
      : el.buscar.value ? "<b>Sin resultados</b><p>Ninguna tarea coincide con tu búsqueda.</p>"
      : filtro === "hechas" ? "<b>Aún nada hecho</b><p>Marca una tarea como completada y aparecerá aquí.</p>"
      : "<b>¡Lo lograste!</b><p>No te quedan tareas pendientes.</p>";
  }
  nuevoId_ = null;
  guardar();
}

function crearItem(t) {
  const li = document.createElement("li");
  li.className = "tarea" + (t.completado ? " hecha" : "") + (t.id === nuevoId_ ? " nuevo" : "");
  li.dataset.id = t.id;
  li.draggable = el.orden.value === "manual" && !editando && !el.buscar.value && filtro === "todas";

  const f = infoFecha(t.limite);
  const chk = document.createElement("button");
  chk.type = "button"; chk.className = "chk"; chk.setAttribute("role", "checkbox");
  chk.setAttribute("aria-checked", t.completado); chk.setAttribute("aria-label", `Marcar «${t.descripcion}» como ${t.completado ? "pendiente" : "realizada"}`);
  chk.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 6.8"/></svg>';
  chk.addEventListener("click", () => cambiar(t.id));

  const cuerpo = document.createElement("div");
  cuerpo.className = "cuerpo";
  if (editando === t.id) {
    const inp = document.createElement("input");
    inp.className = "edit"; inp.value = t.descripcion; inp.maxLength = 120; inp.setAttribute("aria-label", "Editar tarea");
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") guardarEdicion(t.id, inp.value); if (e.key === "Escape") { editando = null; pintar(); } });
    inp.addEventListener("blur", () => { if (editando === t.id) guardarEdicion(t.id, inp.value); });
    cuerpo.append(inp);
    queueMicrotask(() => { inp.focus(); inp.select(); });
  } else {
    const tx = document.createElement("span");
    tx.className = "texto"; tx.textContent = t.descripcion;
    tx.addEventListener("dblclick", () => { editando = t.id; pintar(); });
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `<span class="tag p-${t.prioridad}">${NOMBRE_PRIO[t.prioridad]}</span>` +
      (f ? `<span class="tag f${f.vencida && !t.completado ? " vencida" : f.pronto && !t.completado ? " pronto" : ""}">${f.vencida && !t.completado ? "Vencida · " : ""}${f.txt}</span>` : "");
    cuerpo.append(tx, meta);
  }

  const acc = document.createElement("div");
  acc.className = "acc";
  acc.innerHTML = `<button type="button" class="btnCambiar" aria-label="Editar tarea" title="Editar">✎</button><button type="button" class="btnEliminar" aria-label="Eliminar tarea" title="Eliminar">✕</button>`;
  acc.firstChild.addEventListener("click", () => { editando = t.id; pintar(); });
  acc.lastChild.addEventListener("click", () => eliminar(t.id));

  li.append(chk, cuerpo, acc);

  // Arrastrar y soltar para ordenar (solo en orden manual y sin filtros)
  li.addEventListener("dragstart", (e) => { arrastrando = t.id; li.classList.add("arrastra"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", t.id); });
  li.addEventListener("dragend", () => { arrastrando = null; li.classList.remove("arrastra"); document.querySelectorAll(".sobre").forEach((n) => n.classList.remove("sobre")); });
  li.addEventListener("dragover", (e) => { if (arrastrando && arrastrando !== t.id) { e.preventDefault(); li.classList.add("sobre"); } });
  li.addEventListener("dragleave", () => li.classList.remove("sobre"));
  li.addEventListener("drop", (e) => {
    e.preventDefault();
    const de = tareas.findIndex((x) => x.id === arrastrando), a = tareas.findIndex((x) => x.id === t.id);
    if (de < 0 || a < 0) return;
    tareas.splice(a, 0, tareas.splice(de, 1)[0]); pintar();
  });
  return li;
}

/* ---------- Eventos ---------- */
el.form.addEventListener("submit", (e) => {
  e.preventDefault();
  agregar(el.input.value, el.prio.value, el.limite.value);
  if (!el.aviso.textContent) { el.input.value = ""; el.limite.value = ""; el.input.focus(); }
});
el.input.addEventListener("input", () => avisar(""));
el.filtros.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-f]"); if (!b) return;
  filtro = b.dataset.f;
  el.filtros.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
  pintar();
});
el.buscar.addEventListener("input", pintar);
el.orden.addEventListener("change", pintar);

$("#limpiar").addEventListener("click", () => {
  const n = tareas.filter((t) => t.completado).length;
  if (!n) return avisar("No hay tareas hechas para borrar.");
  const copia = [...tareas];
  tareas = tareas.filter((t) => !t.completado);
  deshacer = () => { tareas = copia; pintar(); };
  mostrarToast(`Se borraron ${n} tarea${n > 1 ? "s" : ""} hecha${n > 1 ? "s" : ""}`);
  avisar(""); pintar();
});

$("#exportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(tareas, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "mis-tareas.json"; a.click(); URL.revokeObjectURL(a.href);
});
$("#importar").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!Array.isArray(d) || !d.every((t) => typeof t.descripcion === "string")) throw new Error();
    tareas = d.map((t) => ({ id: nuevoId(), descripcion: String(t.descripcion).slice(0, 120), completado: !!t.completado, prioridad: PESO[t.prioridad] !== undefined ? t.prioridad : "media", limite: /^\d{4}-\d{2}-\d{2}$/.test(t.limite || "") ? t.limite : "", creada: Date.now() }));
    avisar(`Se importaron ${tareas.length} tareas.`, true); pintar();
  } catch { avisar("El archivo no es una lista de tareas válida."); }
  e.target.value = "";
});

document.addEventListener("keydown", (e) => {
  const escribiendo = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.key === "/" && !escribiendo) { e.preventDefault(); el.buscar.focus(); }
  else if (e.key.toLowerCase() === "n" && !escribiendo && !e.metaKey && !e.ctrlKey) { e.preventDefault(); el.input.focus(); }
  else if (e.key === "Escape") { el.buscar.value = ""; document.activeElement.blur?.(); pintar(); }
});

/* Tema */
const poner = (t) => { document.documentElement.dataset.tema = t; el.tema.textContent = t === "claro" ? "☾" : "☀"; try { localStorage.setItem("todo:tema", t); } catch { /* ignorar */ } };
el.tema.addEventListener("click", () => poner(document.documentElement.dataset.tema === "claro" ? "oscuro" : "claro"));
{ let t = null; try { t = localStorage.getItem("todo:tema"); } catch { /* ignorar */ }
  poner(t || (matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "oscuro")); }

el.fecha.textContent = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });
pintar();
