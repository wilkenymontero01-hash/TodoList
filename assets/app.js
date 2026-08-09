// ========================================
// ARREGLO INICIAL DE TAREAS
// ========================================

let tareas = [
    {
        id: 1,
        descripcion: "Estudiar JavaScript",
        completado: false
    },
    {
        id: 2,
        descripcion: "Hacer el desafío",
        completado: false
    },
    {
        id: 3,
        descripcion: "Practicar DOM",
        completado: false
    }
];


// ========================================
// SELECCIONAR ELEMENTOS DEL HTML
// ========================================

const inputTarea = document.querySelector("#inputTarea");

const btnAgregar = document.querySelector("#btnAgregar");

const listaTareas = document.querySelector("#listaTareas");

const totalTareas = document.querySelector("#totalTareas");

const tareasRealizadas = document.querySelector("#tareasRealizadas");


// ========================================
// MOSTRAR LAS TAREAS
// ========================================

function renderTareas() {

    // Limpiamos la lista
    listaTareas.innerHTML = "";


    // Recorremos el arreglo
    tareas.forEach(function(tarea) {

        const divTarea = document.createElement("div");

        divTarea.classList.add("tarea");


        divTarea.innerHTML = `

            <div class="tarea-info">

                <span class="tarea-id">
                    ${tarea.id}
                </span>

                <span class="${tarea.completado ? "tarea-completada" : ""}">
                    ${tarea.descripcion}
                </span>

            </div>


            <div class="botones">

                <button
                    class="btnCambiar"
                    data-id="${tarea.id}">
                    Cambiar
                </button>

                <button
                    class="btnEliminar"
                    data-id="${tarea.id}">
                    Eliminar
                </button>

            </div>

        `;


        listaTareas.appendChild(divTarea);

    });


    actualizarResumen();
}


// ========================================
// AGREGAR TAREA
// ========================================

function agregarTarea() {

    const descripcion = inputTarea.value.trim();


    // Evitar tareas vacías
    if (descripcion === "") {

        return;

    }


    // Crear nueva tarea
    const nuevaTarea = {

        id: Date.now(),

        descripcion: descripcion,

        completado: false

    };


    // Agregar al arreglo
    tareas.push(nuevaTarea);


    // Limpiar input
    inputTarea.value = "";


    // Actualizar la lista
    renderTareas();

}


// ========================================
// ELIMINAR TAREA
// ========================================

function eliminarTarea(id) {

    tareas = tareas.filter(function(tarea) {

        return tarea.id !== id;

    });


    // Actualizar lista
    renderTareas();

}


// ========================================
// CAMBIAR ESTADO DE TAREA
// ========================================

function cambiarEstado(id) {

    const tarea = tareas.find(function(tarea) {

        return tarea.id === id;

    });


    if (tarea) {

        tarea.completado = !tarea.completado;

    }


    // Actualizar lista
    renderTareas();

}


// ========================================
// ACTUALIZAR RESUMEN
// ========================================

function actualizarResumen() {

    // Total de tareas
    totalTareas.textContent = tareas.length;


    // Filtrar tareas realizadas
    const realizadas = tareas.filter(function(tarea) {

        return tarea.completado === true;

    });


    // Mostrar cantidad de realizadas
    tareasRealizadas.textContent = realizadas.length;

}


// ========================================
// EVENTOS DE LOS BOTONES
// ========================================

btnAgregar.addEventListener("click", agregarTarea);


// ========================================
// EVENTOS PARA ELIMINAR Y COMPLETAR
// ========================================

listaTareas.addEventListener("click", function(event) {


    // Botón eliminar
    if (event.target.classList.contains("btnEliminar")) {

        const id = Number(event.target.dataset.id);

        eliminarTarea(id);

    }


    // Botón cambiar
    if (event.target.classList.contains("btnCambiar")) {

        const id = Number(event.target.dataset.id);

        cambiarEstado(id);

    }

});


// ========================================
// MOSTRAR LAS TAREAS AL INICIAR
// ========================================

renderTareas();