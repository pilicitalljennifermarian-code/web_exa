/*=========================
VARIABLES GLOBALES
=========================*/

let nodos = [];
let conexiones = [];
let posiciones = {};

/*=========================
MENSAJES
=========================*/

function mostrarMensaje(id, texto, tipo) {

    let m = document.getElementById(id);

    m.className = "mensaje " + tipo;
    m.innerHTML = texto;

    setTimeout(() => {

        m.innerHTML = "";
        m.className = "";

    }, 3000);
}

/*=========================
AGREGAR NODO
=========================*/

function agregarNodo() {

    let nombre = document.getElementById("nodo").value.trim();

    if (nombre === "") {

        mostrarMensaje(
            "mensajeNodo",
            "❌ Ingrese un nombre",
            "error"
        );
        return;
    }

    if (nodos.includes(nombre)) {

        mostrarMensaje(
            "mensajeNodo",
            "❌ Nodo duplicado",
            "error"
        );
        return;
    }

    nodos.push(nombre);

    document.getElementById("nodo").value = "";

    mostrarMensaje(
        "mensajeNodo",
        "✅ Nodo agregado",
        "exito"
    );

    actualizarTodo();
}

/*=========================
ELIMINAR NODO
=========================*/

function eliminarNodo(nombre) {

    nodos = nodos.filter(n => n !== nombre);

    conexiones = conexiones.filter(c =>
        c.origen !== nombre &&
        c.destino !== nombre
    );

    delete posiciones[nombre];

    actualizarTodo();
}

/*=========================
MOSTRAR NODOS
=========================*/

function mostrarNodos() {

    let lista = document.getElementById("listaNodos");

    lista.innerHTML = "";

    nodos.forEach(n => {

        lista.innerHTML += `
        <div class="item">
            ${n}
            <button
                class="btnEliminar"
                onclick="eliminarNodo('${n}')">
                🗑
            </button>
        </div>
        `;
    });
}

/*=========================
SELECTS
=========================*/

function actualizarSelects() {

    const ids = [
        "origen",
        "destino",
        "inicio",
        "fin"
    ];

    ids.forEach(id => {

        let s = document.getElementById(id);

        s.innerHTML =
            `<option value="">Seleccionar</option>`;

        nodos.forEach(n => {

            s.innerHTML += `
            <option value="${n}">
                ${n}
            </option>
            `;
        });
    });
}

/*=========================
CONEXION
=========================*/

function agregarConexion() {

    let origen =
        document.getElementById("origen").value;

    let destino =
        document.getElementById("destino").value;

    let distancia = parseFloat(
        document.getElementById("distancia").value
    );

    if (origen === "") {

        mostrarMensaje(
            "mensajeConexion",
            "❌ Seleccione origen",
            "error"
        );
        return;
    }

    if (destino === "") {

        mostrarMensaje(
            "mensajeConexion",
            "❌ Seleccione destino",
            "error"
        );
        return;
    }

    if (origen === destino) {

        mostrarMensaje(
            "mensajeConexion",
            "❌ Nodos iguales",
            "error"
        );
        return;
    }

    if (isNaN(distancia) || distancia <= 0) {

        mostrarMensaje(
            "mensajeConexion",
            "❌ Distancia inválida",
            "error"
        );
        return;
    }

    // CORRECCIÓN: validar conexión duplicada (en ambas direcciones)
    let duplicada = conexiones.find(c =>
        (c.origen === origen && c.destino === destino) ||
        (c.origen === destino && c.destino === origen)
    );

    if (duplicada) {

        mostrarMensaje(
            "mensajeConexion",
            "❌ Ya existe esa conexión",
            "error"
        );
        return;
    }

    conexiones.push({
        origen,
        destino,
        distancia
    });

    document.getElementById(
        "distancia"
    ).value = "";

    mostrarMensaje(
        "mensajeConexion",
        "✅ Conexión registrada",
        "exito"
    );

    actualizarTodo();
}

/*=========================
MOSTRAR CONEXIONES
=========================*/

function mostrarConexiones() {

    let lista =
        document.getElementById(
            "listaConexiones"
        );

    lista.innerHTML = "";

    conexiones.forEach(c => {

        lista.innerHTML += `
        <div class="item">
            ${c.origen}
            ➜
            ${c.destino}
            (${c.distancia} km)
        </div>
        `;
    });
}

/*=========================
CONTADORES
=========================*/

function actualizarContadores() {

    document.getElementById(
        "nNodos"
    ).innerText = nodos.length;

    document.getElementById(
        "nConexiones"
    ).innerText = conexiones.length;
}

/*=========================
DIBUJAR RED
=========================*/

function dibujarRed() {

    let red = document.getElementById("red");

    red.innerHTML = "";

    let radio = 160;
    let cx = 300;
    let cy = 200;

    let total = nodos.length;

    if (total === 0) return;

    nodos.forEach((n, i) => {

        let angulo =
            (2 * Math.PI / total) * i;

        let x =
            cx + radio * Math.cos(angulo);

        let y =
            cy + radio * Math.sin(angulo);

        posiciones[n] = { x, y };
    });

    // CORRECCIÓN: construir HTML completo antes de asignar
    let html = "";

    conexiones.forEach(c => {

        let a = posiciones[c.origen];
        let b = posiciones[c.destino];

        if (a && b) {

            let dx = b.x - a.x;
            let dy = b.y - a.y;

            let largo =
                Math.sqrt(dx * dx + dy * dy);

            let angulo =
                Math.atan2(dy, dx) *
                180 / Math.PI;

            html += `
            <div style="
                position:absolute;
                left:${a.x + 40}px;
                top:${a.y + 40}px;
                width:${largo}px;
                height:2px;
                background:#00ffd0;
                transform:rotate(${angulo}deg);
                transform-origin:left center;">
            </div>
            `;
        }
    });

    nodos.forEach(n => {

        let p = posiciones[n];

        html += `
        <div
            class="nodoDemo"
            style="
            left:${p.x}px;
            top:${p.y}px;">
            ${n}
        </div>
        `;
    });

    red.innerHTML = html;
}

/*=========================
BUSCAR CONEXION
(directa en ambas direcciones)
=========================*/

function buscarConexionDirecta(a, b) {

    return conexiones.find(c =>
        (c.origen === a && c.destino === b) ||
        (c.origen === b && c.destino === a)
    ) || null;
}

/*=========================
BUSCAR RUTA
=========================*/

function buscarRuta() {

    let inicio =
        document.getElementById("inicio").value;

    let fin =
        document.getElementById("fin").value;

    let resultado =
        document.getElementById("resultado");

    resultado.innerHTML = "";

    // Validar selección
    if (inicio === "" || fin === "") {

        mostrarMensaje(
            "mensajeRuta",
            "❌ Seleccione ambos nodos",
            "error"
        );
        return;
    }

    if (inicio === fin) {

        mostrarMensaje(
            "mensajeRuta",
            "❌ El origen y destino son iguales",
            "error"
        );
        return;
    }

    let rutas = [];

    // REQUISITO 6: conexión directa (ambas direcciones)
    let directa = buscarConexionDirecta(inicio, fin);

    if (directa) {

        rutas.push({
            etiqueta: `Directa: ${inicio} → ${fin}`,
            nodos: [inicio, fin],
            distancia: directa.distancia
        });
    }

    // REQUISITO 7: rutas con un nodo intermedio
    nodos.forEach(medio => {

        if (medio === inicio || medio === fin) return;

        let tramo1 = buscarConexionDirecta(inicio, medio);
        let tramo2 = buscarConexionDirecta(medio, fin);

        if (tramo1 && tramo2) {

            rutas.push({
                etiqueta: `Vía ${medio}: ${inicio} → ${medio} → ${fin}`,
                nodos: [inicio, medio, fin],
                distancia: tramo1.distancia + tramo2.distancia
            });
        }
    });

    // Sin rutas
    if (rutas.length === 0) {

        mostrarMensaje(
            "mensajeRuta",
            "❌ No existe ruta entre esos nodos",
            "error"
        );
        return;
    }

    // REQUISITO 8: ordenar y marcar la mejor
    rutas.sort((a, b) => a.distancia - b.distancia);

    let html = "";

    rutas.forEach((r, i) => {

        // Construir visualización de nodos de la ruta
        let visual = "";

        r.nodos.forEach((n, j) => {

            visual += `<div class="circulo">${n}</div>`;

            if (j < r.nodos.length - 1) {

                visual += `<div class="linea"></div>`;
            }
        });

        if (i === 0) {

            // Mejor ruta
            html += `
            <div class="mejor">
                <h2>⭐ Mejor Ruta</h2>
                <p>${r.etiqueta}</p>
                <div class="rutaVisual">${visual}</div>
                <p>Distancia total: <span>${r.distancia} km</span></p>
            </div>
            `;

        } else {

            // Otras rutas
            html += `
            <div class="ruta">
                <h3>Ruta alternativa</h3>
                <p>${r.etiqueta}</p>
                <div class="rutaVisual">${visual}</div>
                <p>Distancia total: <span>${r.distancia} km</span></p>
            </div>
            `;
        }
    });

    resultado.innerHTML = html;
}

/*=========================
ACTUALIZAR TODO
=========================*/

function actualizarTodo() {

    mostrarNodos();

    mostrarConexiones();

    actualizarSelects();

    actualizarContadores();

    dibujarRed();
}

/*=========================
INICIAR
=========================*/

actualizarTodo();
