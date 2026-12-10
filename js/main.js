const teamMembers = [
  { name: "Menú principal", role: "¡Explora nuestras configuraciones!" },
  { name: "Posición de guardia", role: "¡Mírate, así se hace!" },
  { name: "Posición de gancho", role: "¡Aprende a golpear!" },
  { name: "Estadísticas", role: "¡Estadísticas completas!" },
  { name: "Niveles", role: "Disponibles tras avanzar en la trama" },
  { name: "Gameplay", role: "Esto es Vortex" },
];
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const themeToggle = document.querySelector(".theme-toggle");
const form = document.querySelector("#contact-form");
const cards = document.querySelectorAll(".card");
const dots = document.querySelectorAll(".dot");
const memberName = document.querySelector(".member-name");
const memberRole = document.querySelector(".member-role");
const leftArrow = document.querySelector(".nav-arrow.left");
const rightArrow = document.querySelector(".nav-arrow.right");
let currentIndex = 0;
let isAnimating = false;

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.querySelector(".sr-only").textContent = isOpen
    ? "Cerrar menu"
    : "Abrir menu";
});

mainNav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

const savedTheme = localStorage.getItem("vortex-theme");
if (savedTheme === "light") {
  document.body.classList.add("light");
}

themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light");
  localStorage.setItem("vortex-theme", isLight ? "light" : "dark");
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

const validationRules = {
  name: (field) =>
    field.value.trim() ? "" : "Escribe tu nombre completo.",
  email: (field) => {
    if (!field.value.trim()) return "Escribe tu correo electrónico.";
    return field.validity.typeMismatch
      ? "Escribe un correo electrónico válido."
      : "";
  },
  reason: (field) =>
    field.value ? "" : "Selecciona un motivo de contacto.",
  message: (field) => {
    if (!field.value.trim()) return "Escribe un mensaje.";
    return field.value.trim().length < 20
      ? "El mensaje debe tener al menos 20 caracteres."
      : "";
  },
  privacy: (field) =>
    field.checked ? "" : "Debes aceptar el aviso de privacidad.",
};

function showFieldError(field) {
  const rule = validationRules[field.name];
  if (!rule) return true;

  const message = rule(field);
  const error = document.querySelector(`#${field.name}-error`);
  field.classList.toggle("invalid", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  if (error) error.textContent = message;
  return !message;
}

Object.keys(validationRules).forEach((fieldName) => {
  const field = form.elements[fieldName];
  field.addEventListener(field.type === "checkbox" ? "change" : "blur", () =>
    showFieldError(field)
  );
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  let isValid = true;

  Object.keys(validationRules).forEach((fieldName) => {
    if (!showFieldError(form.elements[fieldName])) isValid = false;
  });

  if (!isValid) {
    const firstInvalid = form.querySelector(".invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const success = document.querySelector("#form-success");
  success.textContent = "¡Gracias! Te responderemos pronto.";
  form.reset();
  Object.keys(validationRules).forEach((fieldName) => {
    const field = form.elements[fieldName];
    field.classList.remove("invalid");
    field.setAttribute("aria-invalid", "false");
  });
});

function updateCarousel(newIndex) {
  if (isAnimating) return;
  isAnimating = true;

  currentIndex = (newIndex + cards.length) % cards.length;

  cards.forEach((card, i) => {
    const offset = (i - currentIndex + cards.length) % cards.length;

    card.classList.remove(
      "center",
      "left-1",
      "left-2",
      "right-1",
      "right-2",
      "hidden",
    );

    if (offset === 0) {
      card.classList.add("center");
    } else if (offset === 1) {
      card.classList.add("right-1");
    } else if (offset === 2) {
      card.classList.add("right-2");
    } else if (offset === cards.length - 1) {
      card.classList.add("left-1");
    } else if (offset === cards.length - 2) {
      card.classList.add("left-2");
    } else {
      card.classList.add("hidden");
    }
  });

  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === currentIndex);
  });

  memberName.style.opacity = "0";
  memberRole.style.opacity = "0";

  setTimeout(() => {
    memberName.textContent = teamMembers[currentIndex].name;
    memberRole.textContent = teamMembers[currentIndex].role;
    memberName.style.opacity = "1";
    memberRole.style.opacity = "1";
  }, 300);

  setTimeout(() => {
    isAnimating = false;
  }, 800);
}

leftArrow.addEventListener("click", () => {
  updateCarousel(currentIndex - 1);
});

rightArrow.addEventListener("click", () => {
  updateCarousel(currentIndex + 1);
});

dots.forEach((dot, i) => {
  dot.addEventListener("click", () => {
    updateCarousel(i);
  });
});

cards.forEach((card, i) => {
  card.addEventListener("click", () => {
    updateCarousel(i);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    updateCarousel(currentIndex - 1);
  } else if (e.key === "ArrowRight") {
    updateCarousel(currentIndex + 1);
  }
});

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener("touchend", (e) => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
});

function handleSwipe() {
  const swipeThreshold = 50;
  const diff = touchStartX - touchEndX;

  if (Math.abs(diff) > swipeThreshold) {
    if (diff > 0) {
      updateCarousel(currentIndex + 1);
    } else {
      updateCarousel(currentIndex - 1);
    }
  }
}

updateCarousel(0);
