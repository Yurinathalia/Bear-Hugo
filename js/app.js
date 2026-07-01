const APIKEY = "c6caa937";

let todasLasPeliculas = [];
let decadaSeleccionada = "todas";

window.addEventListener("DOMContentLoaded", () => {

    if (!window.location.pathname.includes("detalle.html")) {
        cargarPeliculas();
    }

    if (window.location.pathname.includes("detalle.html")) {
        cargarDetalle();
    }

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
            (item, index, self) =>
                index === self.findIndex(t => t.imdbID === item.imdbID)
        );

        filtrarYMostrar();

    } catch (error) {

        console.error(error);
        mostrarError("Error al cargar las películas.");

    }

}

function seleccionarDecada(btn) {

    document.querySelectorAll(".btn-decada")
        .forEach(b => b.classList.remove("activo"));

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
    const contador = document.getElementById("contador");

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

    contador.textContent =
        `${peliculas.length} película${peliculas.length !== 1 ? "s" : ""} encontrada${peliculas.length !== 1 ? "s" : ""}`;

    galeria.innerHTML = peliculas.map(p => {

        return `

        <div class="tarjeta" onclick="verDetalle('${p.imdbID}')">

            <div class="tarjeta-poster">

                ${
                    p.Poster !== "N/A"
                    ? `<img src="${p.Poster}" alt="${p.Title}" loading="lazy">`
                    : `<div class="sin-poster">
                            <p>Sin imagen</p>
                       </div>`
                }

            </div>

            <div class="tarjeta-info">

                <h3>${p.Title}</h3>

            </div>

        </div>

        `;

    }).join("");

}

async function verDetalle(imdbID) {

    try {

        const respuesta = await fetch(
            `https://www.omdbapi.com/?i=${imdbID}&plot=full&apikey=${APIKEY}`
        );

        const pelicula = await respuesta.json();

        localStorage.setItem("pelicula", JSON.stringify(pelicula));

        window.location.href = "pages/detalle.html";

    } catch (error) {

        console.error(error);

    }

}

function cargarDetalle() {

    const pelicula = JSON.parse(localStorage.getItem("pelicula"));

    if (!pelicula) {

        window.location.href = "../index.html";
        return;

    }

    document.getElementById("poster").src = pelicula.Poster;

    document.getElementById("titulo").textContent = pelicula.Title;

    document.getElementById("id").textContent = pelicula.imdbID;

    document.getElementById("pais").textContent = pelicula.Country;

    document.getElementById("fecha").textContent = pelicula.Released;

    document.getElementById("idioma").textContent = pelicula.Language;

    document.getElementById("descripcion").textContent = pelicula.Plot;


    const director = document.getElementById("director");
    if (director) director.textContent = pelicula.Director;

    const actores = document.getElementById("actores");
    if (actores) actores.textContent = pelicula.Actors;

    const genero = document.getElementById("genero");
    if (genero) genero.textContent = pelicula.Genre;

    const duracion = document.getElementById("duracion");
    if (duracion) duracion.textContent = pelicula.Runtime;

}

function mostrarError(mensaje) {

    const galeria = document.getElementById("galeria");

    if (galeria) {

        galeria.innerHTML = `
            <div class="mensaje-error">
                <h2>${mensaje}</h2>
            </div>
        `;

    }

}