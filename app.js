// ==========================================
// VARIABLES GLOBALES
// ==========================================



let tareas = [];   //array vacio
let idCounter = 1;   // Contador para IDs unicos
let filtroActual = 'todas';   // Filtro por defecto



// ==========================================
// FUNCIONES PRINCIPALES
// ==========================================


// Crear tarea
function crearTarea(titulo, descripcion, prioridad) {
    const tarea = {      //crea objeto tarea
        id: idCounter++,
        titulo: titulo,
        descripcion: descripcion,
        prioridad: prioridad,
        estado: 'pendiente'  //no es parametro, es predeterminado
    };
    tareas.push(tarea);  //agrega tarea al array original tareas
    guardar(); // se guardan aunque se cirre el navegador
}

// Eliminar tarea
function eliminarTarea(id) {
    tareas = tareas.filter(t => t.id !== id); //se filtra el id de las tareas que no coinciden con el id a eliminar
    guardar();  //actualiza el almacenamiento
    renderizar();  //quita la tarea del DOM
}

// Cambiar estado
function cambiarEstado(id, nuevoEstado) {
    const tarea = tareas.find(t => t.id === id); //encuentra la primera tarea que cumpla esta condicion
    if (tarea) {
        tarea.estado = nuevoEstado;
        guardar();
        renderizar();
    }
}

// Renderizar todas las tareas (mostrarlas en el dom) o sea en el html
function renderizar() {
    const container = document.getElementById('task-container');
    container.innerHTML = ''; // Limpiar contenedor sino se acumulan
    
    // Filtrar tareas
    let tareasFiltradas = tareas;

    if (filtroActual !== 'todas') {
        tareasFiltradas = tareas.filter(t => t.estado === filtroActual);
    }
    
    // Si no hay tareas
    if (tareasFiltradas.length === 0) {
        container.innerHTML = '<p class="sin-tareas">No hay tareas</p>';  //si no hay tareas muestra ese mensaje
        actualizarContador(); // actualiza el contador
        return;  //sale de la funcion
    }
    
    // Crear cada tarea
    tareasFiltradas.forEach(tarea => {  // recorre el array
        const div = document.createElement('div');  // crea una caja 
        div.className = 'tarea';   //le asigna una class a ese div (para el css)
    
        //llena esa caja con el siguiente contenido
        div.innerHTML = `  
            <h3> ${tarea.titulo}</h3>  
            <p class="descripcion">${tarea.descripcion}</p>  
            <div class="prioridad-badge prioridad-${tarea.prioridad}">
                ${tarea.prioridad === 'alta' ? '🔴' : tarea.prioridad === 'media' ? '🟡' : '🟢'} 
                Prioridad: ${tarea.prioridad.toUpperCase()}  

                <div class="acciones">
                    <button class="estado-btn" data-id="${tarea.id}" data-estado="pendiente">⏳</button>
                    <button class="estado-btn" data-id="${tarea.id}" data-estado="en proceso">🔄</button>
                    <button class="estado-btn" data-id="${tarea.id}" data-estado="completada">✅</button>
                </div>

            </div>
            <button class="btn-eliminar" data-id="${tarea.id}"> Eliminar</button>
        `;
//titulo
//descripcion
// es como un if - else
//convierte a mayusculas

        container.appendChild(div);  // agrega la caja a la pantalla
        actualizarContador(); // actualiza el contador
    });
}

// Actualizar contador
function actualizarContador() {
    const total = tareas.length;  //cuenta todas las tareas
    const pendientes = tareas.filter(t => t.estado === 'pendiente').length;  // cuenta las pendientes
    const completadas = tareas.filter(t => t.estado === 'completada').length; // cuenta las completadas
    const enProceso = tareas.filter(t => t.estado === 'en proceso').length; // cuenta las en proceso
    
    //agrega el conteo al html
    document.getElementById('contador').innerHTML = `
        Total: ${total} | Pendientes: ${pendientes} | En Proceso: ${enProceso} | Completadas: ${completadas}
    `;
}

// LocalStorage
function guardar() {
               //guarda un valor---convierte array a texto (local storage solo guarda texto)
    localStorage.setItem('tareas', JSON.stringify(tareas));
}   //guarda asi cierres la pagina

function cargar() {
    const guardadas = localStorage.getItem('tareas');  //lee las tareas guardadas-si no hay nada (null)
    if (guardadas) {
        tareas = JSON.parse(guardadas);  //convierte texto a array

        // Encontrar el ID más alto y le suma 1
        if (tareas.length > 0) {
            idCounter = Math.max(...tareas.map(t => t.id)) + 1;
        }
    }
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Cuando carga la página
document.addEventListener('DOMContentLoaded', () => {   // espera a que cargue toda la pagina para ejecutar
    cargar();     // carga las tareas guardadas
    renderizar();  // muestra las tareas en pantalla
    
    // Formulario - crear tarea
    document.getElementById('task-form').addEventListener('submit', (e) => {   // escucha el evento(click en crear tarea)
        e.preventDefault();  // que se cree la tarea sin recargar la pagina
        
        // obtiene la info que el usuario escribio en el formulario
        const titulo = document.getElementById('titulo').value;
        const descripcion = document.getElementById('descripcion').value;
        const prioridad = document.getElementById('prioridad').value;
        
        if (titulo.trim() && descripcion.trim()) {   // .trim valida que no este vacio
            crearTarea(titulo, descripcion, prioridad);   // llama la funcion crear tarea
            renderizar();     // muestra la tarea en pantalla
            e.target.reset();   //(e.target es el formulario) reset limpia el formulario
        }
    });
    
    // Delegacion: eliminar tarea
    document.getElementById('task-container').addEventListener('click', (e) => {   // escucha el evento(click en crear tarea)
        if (e.target.classList.contains('btn-eliminar')) {// si el click fue un boton con clase btn-eliminar
            const id = parseInt(e.target.dataset.id); // obtiene el id de data-id y lo convierte a numero
            eliminarTarea(id);   // llama la funcion eliminar tarea
        }
    });
    
    // Delegacion: cambiar estado
    document.getElementById('task-container').addEventListener('change', (e) => {   // escucha el evento(click en crear tarea)
        if (e.target.classList.contains('estado-select')) {  // el cambio fue en un select con clase estado-select
            const id = parseInt(e.target.dataset.id);  // obtiene el id de data-id y lo convierte a numero
            const nuevoEstado = e.target.value;    // obtiene el nuevo estado seleccionado
            cambiarEstado(id, nuevoEstado);   // cambia el estado de esta tarea
            renderizar();   // actualiza la pantalla
        }
    });
    
    // Filtros
    document.querySelectorAll('.filtro-btn').forEach(btn => {   // selecciona todos los botones de filtro y los recorre
        btn.addEventListener('click', (e) => {  // a cada boton le agrega un evento click
            // Quitar active de todos
            document.querySelectorAll('.filtro-btn').forEach(b => b.classList.remove('active'));  // cuando hace click en uno, quita la clase active de todos para que se vea solo uno precionado

            // e.target es el boton que se clickeo
            e.target.classList.add('active'); // agrega la clase "active" al boton clickeado

            // Actualizar filtro
            filtroActual = e.target.dataset.estado;// lee el atributo del boton data-estado y lo asigna a filtroActual

            renderizar(); // muestra las tareas segun el filtro escogido
        });
    });

    // Tema oscuro
    document.getElementById('tema-btn').addEventListener('click', () => {
        document.body.classList.toggle('oscuro');
    });

    document.getElementById('task-container').addEventListener('click', (e) => {  // escucha el evento(click en crear tarea)
        if (e.target.classList.contains('estado-btn')) { // si el click fue en un boton con clase estado-btn
            const id = parseInt(e.target.dataset.id);   // obtiene el id de data-id y lo convierte a numero
            const nuevoEstado = e.target.dataset.estado;  // obtiene el nuevo estado de data-estado
            cambiarEstado(id, nuevoEstado);         // cambia el estado de esta tarea
            renderizar();  // actualiza la pantalla
        }
    });


});