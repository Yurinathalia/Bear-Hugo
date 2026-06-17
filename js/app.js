const APIKEY = "c6caa937";

let todasLasPeliculas = [];
let decadaSeleccionada = "todas";

window.addEventListener("DOMContentLoaded", () => {
    cargarPeliculas();
});

async function cargarPeliculas() {
    todasLasPeliculas = [];

    try {
        const paginas = [1, 2, 3];
        const promesas = paginas.map(p =>
            fetch(`https://www.omdbapi.com/?s=bear&type=movie&page=${p}&apikey=${APIKEY}`)
                .then(r => r.json())
        );

        const resultados = await Promise.all(promesas);

        resultados.forEach(res => {
            if (res.Response === "True" && res.Search) {
                todasLasPeliculas.push(...res.Search);
            }
        });

        todasLasPeliculas = todasLasPeliculas.filter(
            (item, index, self) => index === self.findIndex(t => t.imdbID === item.imdbID)
        );
        filtrarYMostrar();

    } catch (error) {
        mostrarError("Error de conexión. Revisa tu internet e intenta nuevamente.", "conexion");
        console.error("Error al consultar OMDB:", error);
    }
}

function seleccionarDecada(btn) {
    document.querySelectorAll(".btn-decada").forEach(b => b.classList.remove("activo"));
    btn.classList.add("activo");
    decadaSeleccionada = btn.dataset.decada;
    filtrarYMostrar();
}

function filtrarYMostrar() {
    let peliculas = [...todasLasPeliculas];

    if (decadaSeleccionada !== "todas") {
        const inicio = parseInt(decadaSeleccionada);
        const fin = inicio + 9;
        peliculas = peliculas.filter(p => {
            const anio = parseInt(p.Year);
            return anio >= inicio && anio <= fin;
        });
    }

    mostrarGaleria(peliculas);
}

function mostrarGaleria(peliculas) {
    const galeria = document.getElementById("galeria");

    if (peliculas.length === 0) {
        contador.textContent = "";
        galeria.innerHTML = `
            <div class="vacio">
                <p>No hay películas en esta década.</p>
                <p>Prueba con otro rango de años.</p>
            </div>
        `;
        return;
    }

    contador.textContent = `${peliculas.length} película${peliculas.length !== 1 ? "s" : ""} encontrada${peliculas.length !== 1 ? "s" : ""}`;

    galeria.innerHTML = peliculas.map(p => {
        const poster = (p.Poster && p.Poster !== "N/A")
            ? `<img src="${p.Poster}" alt="Poster de ${p.Title}" loading="lazy"
                    onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">`
            : "";

        const sinPoster = `
            <div class="sin-poster" style="${p.Poster && p.Poster !== 'N/A' ? 'display:none' : 'display:flex'}">
                <p>Sin imagen</p>
            </div>`;

        return `
            <div class="tarjeta">
                <div class="tarjeta-poster">
                    ${poster}
                    ${sinPoster}
                </div>
                <div class="tarjeta-info">
                    <h3>${p.Title || "Sin título"}</h3>
                </div>
            </div>
        `;
    }).join("");
}

function mostrarCargando(estado) {
    document.getElementById("contador").textContent = estado ? "" : document.getElementById("contador").textContent;
}

function mostrarError(mensaje, tipo = "general") {
    const sugerencias = {
        "conexion": "Revisa tu conexión a internet e intenta nuevamente.",
        "general": "Ocurrió un problema inesperado. Intenta de nuevo."
    };

    document.getElementById("galeria").innerHTML = `
        <div class="mensaje-error">
            <div class="icono-error">${iconos[tipo]}</div>
            <p><strong>${mensaje}</strong></p>
            <p>${sugerencias[tipo]}</p>
        </div>
    `;
}