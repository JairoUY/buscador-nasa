const urlNasa = "https://images-api.nasa.gov/";

const input = document.getElementById("inputBuscar");
const btnBuscar = document.getElementById("btnBuscar");
const contenedor = document.getElementById("contenedor");

const fetchNasaData = async (query) => {
  const response = await fetch(`${urlNasa}search?q=${query}`);
  if (!response.ok) throw new Error("Error en la respuesta del servidor");
  return await response.json();
};

const mostrarSpinner = () => {
  contenedor.className = "";
  contenedor.innerHTML = `
    <div class="text-center py-5">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
    </div>
  `;
};

const mostrarMensaje = (mensaje, tipo = "danger") => {
  contenedor.className = "";
  contenedor.innerHTML = `<p class="text-${tipo} text-center">${mensaje}</p>`;
};

const crearCard = (item) => {
  const { title, description, date_created } = item.data[0];
  const { href } = item.links[0];

  const col = document.createElement("div");
  col.className = "col";

  const card = document.createElement("div");
  card.className = "card h-100";

  card.innerHTML = `
    <img src="${href}" class="card-img-top w-100" alt="${title}" style="cursor: pointer;">
    <div class="card-body p-3">
      <h5 class="card-title">${title}</h5>
      <p class="card-text m-0 overflow-y-auto">${
        description || "Sin descripción disponible."
      }</p>
    </div>
    <div class="card-footer bg-white border-0">
      <small class="text-muted">Publicado el ${new Date(
        date_created
      ).toLocaleDateString()}</small>
    </div>
  `;

  const img = card.querySelector("img");
  img.addEventListener("click", () => {
    const imagenModal = document.getElementById("imagenModal");
    if (imagenModal) {
      imagenModal.src = href;
      const modal = new bootstrap.Modal(document.getElementById("modalImagen"));
      modal.show();
    }
  });

  col.appendChild(card);
  return col;
};

const searchImages = async () => {
  const query = input.value.trim();

  if (!query) {
    mostrarMensaje("Debes ingresar un texto para buscar.");
    return;
  }

  mostrarSpinner();

  try {
    const data = await fetchNasaData(query);
    const { items, metadata } = data.collection;

    if (!metadata?.total_hits) {
      mostrarMensaje(`No se encontraron resultados para "${query}".`);
      return;
    }

    contenedor.className = "row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3";
    contenedor.innerHTML = "";

    items.forEach((item) => contenedor.appendChild(crearCard(item)));
  } catch (error) {
    console.error("Error al obtener datos de la NASA:", error.message);
    mostrarMensaje(
      "Ocurrió un error al obtener los datos. Intenta nuevamente más tarde."
    );
  }
};

btnBuscar.addEventListener("click", searchImages);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") searchImages();
});
