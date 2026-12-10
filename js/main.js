const botonMenu = document.querySelector(".boton-menu");
const navegacionPrincipal = document.querySelector(".navegacion-principal");
const botonTema = document.querySelector(".boton-tema");
const formulario = document.querySelector("#formulario-contacto");

// MENÚ MÓVIL (HAMBURGUESA)

botonMenu.addEventListener("click", () => {
  const estaAbierto = navegacionPrincipal.classList.toggle("open");
  botonMenu.setAttribute("aria-expanded", String(estaAbierto));
  botonMenu.querySelector(".solo-lectores").textContent = estaAbierto
    ? "Cerrar menú"
    : "Abrir menú";
});

// Cierra el menú al seleccionar un enlace de navegación
navegacionPrincipal.addEventListener("click", (evento) => {
  if (evento.target.matches("a")) {
    navegacionPrincipal.classList.remove("open");
    botonMenu.setAttribute("aria-expanded", "false");
  }
});


// MODO OSCURO / CLARO

// Carga la preferencia guardada en localStorage
const temaGuardado = localStorage.getItem("vortex-theme");
if (temaGuardado === "light") {
  document.body.classList.add("light");
}

// Alterna el tema y guarda la selección
botonTema.addEventListener("click", () => {
  const temaClaro = document.body.classList.toggle("light");
  localStorage.setItem("vortex-theme", temaClaro ? "light" : "dark");
});


// VALIDACIÓN DEL FORMULARIO DE CONTACTO

// Reglas de validación por campo
const reglasValidacion = {
  name: (campo) =>
    campo.value.trim() ? "" : "Escribe tu nombre completo.",
  email: (campo) => {
    if (!campo.value.trim()) return "Escribe tu correo electrónico.";
    return campo.validity.typeMismatch
      ? "Escribe un correo electrónico válido."
      : "";
  },
  reason: (campo) =>
    campo.value ? "" : "Selecciona un motivo de contacto.",
  message: (campo) => {
    if (!campo.value.trim()) return "Escribe un mensaje.";
    return campo.value.trim().length < 20
      ? "El mensaje debe tener al menos 20 caracteres."
      : "";
  },
  privacy: (campo) =>
    campo.checked ? "" : "Debes aceptar el aviso de privacidad.",
};

// Muestra u oculta el mensaje de error junto al campo
function mostrarErrorCampo(campo) {
  const regla = reglasValidacion[campo.name];
  if (!regla) return true;

  const mensaje = regla(campo);
  const mensajeError = document.querySelector(`#${campo.name}-error`);
  campo.classList.toggle("invalid", Boolean(mensaje));
  campo.setAttribute("aria-invalid", String(Boolean(mensaje)));
  if (mensajeError) mensajeError.textContent = mensaje;
  return !mensaje;
}

// Valida cada campo cuando pierde el foco o cambia
Object.keys(reglasValidacion).forEach((nombreCampo) => {
  const campo = formulario.elements[nombreCampo];
  campo.addEventListener(campo.type === "checkbox" ? "change" : "blur", () =>
    mostrarErrorCampo(campo)
  );
});

// Valida todos los campos al enviar el formulario
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  let esValido = true;

  Object.keys(reglasValidacion).forEach((nombreCampo) => {
    if (!mostrarErrorCampo(formulario.elements[nombreCampo])) esValido = false;
  });

  if (!esValido) {
    const primerCampoInvalido = formulario.querySelector(".invalid");
    if (primerCampoInvalido) primerCampoInvalido.focus();
    return;
  }

  // Muestra confirmación y limpia el formulario

  const mensajeExito = document.querySelector("#mensaje-exito");
  mensajeExito.textContent = "¡Gracias! Te responderemos pronto.";
  formulario.reset();
  Object.keys(reglasValidacion).forEach((nombreCampo) => {
    const campo = formulario.elements[nombreCampo];
    campo.classList.remove("invalid");
    campo.setAttribute("aria-invalid", "false");
  });
});


// PREGUNTAS FRECUENTES (ACORDEÓN FAQ)

const preguntas = document.querySelectorAll(".lista-preguntas details");
preguntas.forEach((pregunta) => {
  pregunta.addEventListener("toggle", () => {
    if (pregunta.open) {
      preguntas.forEach((otraPregunta) => {
        if (otraPregunta !== pregunta) otraPregunta.open = false;
      });
    }
  });
});