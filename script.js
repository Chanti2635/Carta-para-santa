
const SUPABASE_URL = "https://yaovxwbmyrzgemrciupf.supabase.co";
const SUPABASE_KEY = "sb_publishable_Q8uFjhhojcHQ3ubEzOL9og_NysaY9eY";

// Supabase se inicializa cuando se necesita.
// Así, un fallo de conexión no bloquea la vista previa.
let supabaseClient = null;

function obtenerCliente() {
  if (supabaseClient) return supabaseClient;

  if (!window.supabase || !window.supabase.createClient) {
    throw new Error("No se pudo cargar la conexión con Supabase.");
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  return supabaseClient;
}

// Elementos del formulario
const form = document.getElementById("cartaForm");
const nombre = document.getElementById("nombre");
const saludo = document.getElementById("saludo");
const mensaje = document.getElementById("mensaje");
const deseos = document.getElementById("deseos");
const tema = document.getElementById("tema");

const previewNombre = document.getElementById("previewNombre");
const previewSaludo = document.getElementById("previewSaludo");
const previewMensaje = document.getElementById("previewMensaje");
const previewDeseos = document.getElementById("previewDeseos");
const vistaCarta = document.getElementById("vistaCarta");

const estadoEnvio = document.getElementById("estadoEnvio");
const enviarBtn = document.getElementById("enviarBtn");

// Actualizar la vista previa
function actualizarVista() {
  previewNombre.textContent =
    nombre.value.trim() || "Tu nombre aparecerá aquí";

  previewSaludo.textContent =
    saludo.value.trim() || "Querido Santa:";

  previewMensaje.textContent =
    mensaje.value.trim() || "Tu mensaje aparecerá aquí...";

  previewDeseos.replaceChildren();

  const listaDeseos = deseos.value
    .split("\n")
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 8);

  if (listaDeseos.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Tus deseos aparecerán aquí.";
    previewDeseos.appendChild(li);
  } else {
    listaDeseos.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      previewDeseos.appendChild(li);
    });
  }

  vistaCarta.className = "letter-preview " + tema.value;
}

// Escuchar cambios en los campos
[nombre, saludo, mensaje, deseos, tema].forEach(elemento => {
  elemento.addEventListener("input", actualizarVista);
  elemento.addEventListener("change", actualizarVista);
});

// Enviar carta a Supabase
form.addEventListener("submit", async event => {
  event.preventDefault();

  const nombreValor = nombre.value.trim();
  const saludoValor = saludo.value.trim();
  const mensajeValor = mensaje.value.trim();

  if (!nombreValor || !saludoValor || !mensajeValor) {
    estadoEnvio.textContent = "Completa los campos obligatorios.";
    estadoEnvio.style.color = "#a52d38";
    return;
  }

  const deseosValor = deseos.value
    .split("\n")
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 8);

  enviarBtn.disabled = true;
  enviarBtn.textContent = "Enviando...";
  estadoEnvio.textContent = "";

  try {
    const cliente = obtenerCliente();

    const { error } = await cliente
      .from("cartas")
      .insert([{
        nombre: nombreValor,
        saludo: saludoValor,
        mensaje: mensajeValor,
        deseos: deseosValor,
        tema: tema.value
      }]);

    if (error) throw error;

    estadoEnvio.textContent =
      "¡Tu carta se envió correctamente! 🎄";

    estadoEnvio.style.color = "#176b45";

    form.reset();
    saludo.value = "Querido Santa:";
    tema.value = "clasico";
    actualizarVista();

  } catch (error) {
    console.error("Error al enviar la carta:", error);

    estadoEnvio.textContent =
      error.message === "No se pudo cargar la conexión con Supabase."
        ? "No se pudo conectar. Comprueba tu conexión a internet."
        : "No se pudo enviar la carta. Revisa la conexión y los permisos.";

    estadoEnvio.style.color = "#a52d38";

  } finally {
    enviarBtn.disabled = false;
    enviarBtn.textContent = "Enviar mi carta a Santa";
  }
});

// Limpiar formulario
document.getElementById("limpiarBtn").addEventListener("click", () => {
  form.reset();
  saludo.value = "Querido Santa:";
  tema.value = "clasico";
  estadoEnvio.textContent = "";
  actualizarVista();
});

// Imprimir o guardar como PDF
document.getElementById("imprimirBtn").addEventListener("click", () => {
  window.print();
});

// Descargar carta
document.getElementById("descargarBtn").addEventListener("click", () => {
  const contenido = vistaCarta.innerHTML;

  const documento = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Mi carta para Santa</title>
      <style>
        body {
          font-family: Georgia, serif;
          padding: 25px;
          background: #f8f2e7;
        }
        .carta {
          max-width: 650px;
          margin: 20px auto;
          padding: 35px;
          border: 1px solid #c9a765;
          background: #fffdf7;
          line-height: 1.9;
          overflow-wrap: anywhere;
        }
        .nieve {
          background: #243b61;
          color: white;
        }
        .dulce {
          background: #fff0ec;
          color: #754b50;
        }
        h3 { color: #9d3940; }
      </style>
    </head>
    <body>
      <article class="carta ${tema.value}">
        ${contenido}
      </article>
    </body>
    </html>
  `;

  const archivo = new Blob(
    [documento],
    { type: "text/html;charset=utf-8" }
  );

  const url = URL.createObjectURL(archivo);

  // En iPhone se abre la carta para poder guardarla o compartirla.
  const esIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (esIOS) {
    const nuevaVentana = window.open(url, "_blank");

    if (!nuevaVentana) {
      estadoEnvio.textContent =
        "Permite abrir ventanas para guardar tu carta.";
      estadoEnvio.style.color = "#a52d38";
    }

    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } else {
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "mi-carta-para-santa.html";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
});

// Inicializar vista previa al abrir la página
actualizarVista();
