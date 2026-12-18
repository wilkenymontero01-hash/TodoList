# 📝 Todo List

Lista de tareas con prioridades, fechas límite, filtros, búsqueda, orden por arrastre y guardado automático. Parte del desafío de Desafío Latam y llevada mucho más lejos.

👉 **Ver en vivo:** https://wilkenymontero01-hash.github.io/TodoList/

## ✨ Qué incluye

- Agregar, **editar** (doble click o ✎), completar y eliminar tareas, con **deshacer**.
- Resumen con total, realizadas, pendientes y **anillo de progreso**.
- **Prioridad** (alta, media, baja) y **fecha límite** con aviso de «vencida».
- Filtros (todas, pendientes, hechas), **búsqueda** y orden (manual, por prioridad o por fecha).
- **Arrastrar y soltar** para ordenar manualmente.
- Guardado en `localStorage`, exportar/importar JSON y atajos de teclado (`/`, `N`, `Esc`).
- Tema claro/oscuro, mensajes de estado vacío y accesibilidad (roles `checkbox`, `aria-live`).

## 🛠️ Tecnologías

HTML5 · CSS3 · JavaScript (módulos ES, DOM, arrays de objetos, `filter`, `find`, `Drag and Drop`, `localStorage`)

Sin frameworks ni dependencias externas: se abre directamente desde GitHub Pages.

## 📂 Estructura

```text
index.html
assets/
├── style.css
└── app.js
```

## ▶️ Probarlo en tu computador

Como usa módulos de JavaScript, ábrelo con un servidor local (no con doble click):

```bash
python3 -m http.server 8000
# luego entra a http://localhost:8000
```

## 📝 Notas

- El estado vive en un arreglo de objetos `{ id, descripcion, completado, prioridad, limite }` y la pantalla se vuelve a pintar a partir de él.
- Las tres tareas del desafío original aparecen la primera vez que se abre la app.

## 👩‍💻 Autora

**Wilkeny Montero** · [GitHub](https://github.com/wilkenymontero01-hash) · [LinkedIn](https://www.linkedin.com/in/wilkeny-montero-per%C3%A9z-9281b6388)
