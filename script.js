
const SUPABASE_URL = "https://yaovxwbmyrzgemrciupf.supabase.co";
const SUPABASE_KEY = "sb_publishable_Q8uFjhhojcHQ3ubEzOL9og_NysaY9eY";

let supabaseClient = null;

function obtenerCliente() {
  if (supabaseClient) return supabaseClient;

  if (!window.supabase?.createClient) {
    throw new Error("No se pudo cargar Supabase.");
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  return supabaseClient;
}

// ELEMENTOS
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
const descargarBtn = document.getElementById("descargarBtn");

// ACTUALIZAR VISTA PREVIA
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

  if (!listaDeseos.length) {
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

// ESCUCHAR CAMBIOS
[nombre, saludo, mensaje, deseos, tema].forEach(elemento => {
  elemento.addEventListener("input", actualizarVista);
  elemento.addEventListener("change", actualizarVista);
});

// CARGAR HTML2CANVAS
async function cargarHtml2Canvas() {
  if (window.html2canvas) return;

  await new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";

    script.onload = resolve;

    script.onerror = () => reject(
      new Error("No se pudo cargar el generador de imágenes.")
    );

    document.head.appendChild(script);
  });
}

// ENVIAR CARTA
form.addEventListener("submit", async event => {
  event.preventDefault();

  const nombreValor = nombre.value.trim();
  const saludoValor = saludo.value.trim();
  const mensajeValor = mensaje.value.trim();

  if (!nombreValor || !saludoValor || !mensajeValor) {
    estadoEnvio.textContent =
      "Completa los campos obligatorios.";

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
    console.error("Error real al enviar la carta:", error);

    const detalle = [
      error.message,
      error.code ? "Código: " + error.code : "",
      error.details || "",
      error.hint || ""
    ].filter(Boolean).join(" | ");

    estadoEnvio.textContent =
      "No se pudo enviar la carta. " +
      (detalle || "Error desconocido. Revisa la consola.");

    estadoEnvio.style.color = "#a52d38";

  } finally {
    enviarBtn.disabled = false;
    enviarBtn.textContent = "Enviar mi carta a Santa";
  }
});

// LIMPIAR
document.getElementById("limpiarBtn").addEventListener("click", () => {
  form.reset();

  saludo.value = "Querido Santa:";
  tema.value = "clasico";

  estadoEnvio.textContent = "";

  actualizarVista();
});

// IMPRIMIR / GUARDAR PDF
document.getElementById("imprimirBtn").addEventListener("click", () => {
  window.print();
});

// DESCARGAR IMAGEN PNG
descargarBtn.addEventListener("click", async () => {
  descargarBtn.disabled = true;
  descargarBtn.textContent = "Preparando imagen...";

  try {
    await cargarHtml2Canvas();

    const canvas = await window.html2canvas(vistaCarta, {
      scale: 2,
      backgroundColor: null,
      useCORS: true
    });

    const enlace = document.createElement("a");

    const nombreArchivo = (nombre.value.trim() || "mi-carta")
      .replace(/[^a-z0-9áéíóúñ_-]/gi, "_");

    enlace.download = nombreArchivo + "-carta-santa.png";
    enlace.href = canvas.toDataURL("image/png");

    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    estadoEnvio.textContent = "¡Tu imagen está lista! 🎄";
    estadoEnvio.style.color = "#176b45";

  } catch (error) {
    console.error(error);

    estadoEnvio.textContent =
      "No se pudo generar la imagen. Comprueba tu conexión e inténtalo nuevamente.";

    estadoEnvio.style.color = "#a52d38";

  } finally {
    descargarBtn.disabled = false;
    descargarBtn.textContent = "Descargar carta";
  }
});

// INICIALIZAR
actualizarVista();
