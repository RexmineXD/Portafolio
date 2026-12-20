
/* =====================================
   1. ANIMACIÓN DE ENTRADA
===================================== */

const enterButton = document.getElementById("enterButton");
const intro = document.getElementById("intro");
const portfolio = document.getElementById("portfolio");

let opened = false;

enterButton.addEventListener("click", () => {

    if (opened) return;

    opened = true;

    intro.classList.add("is-opening");

    setTimeout(() => {

        portfolio.classList.add("is-visible");
        intro.classList.add("is-hidden");

    }, 650);

});



/* =====================================
   2. MODO OSCURO
===================================== */

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {

    const darkMode = document.body.classList.toggle("dark-mode");

    themeToggle.setAttribute("aria-pressed", String(darkMode));

    themeToggle.setAttribute(
        "aria-label",
        darkMode ? "Activar modo claro" : "Activar modo oscuro"
    );

});



/* =====================================
   3. GALERÍAS HORIZONTALES
===================================== */

const galleries = document.querySelectorAll(".gallery-track");


// Actualizar flechas
function updateGalleryButtons(track) {

    const section = track.closest(".gallery-section");

    if (!section) return;

    const previous = section.querySelector(
        '.gallery-arrow[data-direction="-1"]'
    );

    const next = section.querySelector(
        '.gallery-arrow[data-direction="1"]'
    );

    if (!previous || !next) return;

    previous.disabled = track.scrollLeft <= 2;

    next.disabled =
        track.scrollLeft + track.clientWidth >=
        track.scrollWidth - 2;

}


// Configurar cada galería
galleries.forEach((track) => {

    const section = track.closest(".gallery-section");

    const arrows = section.querySelectorAll(".gallery-arrow");

    arrows.forEach((button) => {

        button.addEventListener("click", () => {

            const direction = Number(button.dataset.direction);

            const distance = Math.max(
                track.clientWidth * 0.8,
                220
            );

            track.scrollBy({
                left: direction * distance,
                behavior: "smooth"
            });

        });

    });


    track.addEventListener("scroll", () => {
        updateGalleryButtons(track);
    });

    updateGalleryButtons(track);

});


window.addEventListener("resize", () => {

    galleries.forEach((track) => {
        updateGalleryButtons(track);
    });

});



/* =====================================
   4. VISOR DE ILUSTRACIONES
===================================== */

const lightbox = document.getElementById("lightbox");

const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");

const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let activeImages = [];
let activeIndex = 0;

let lastFocusedImage = null;
let previousBodyOverflow = "";


// Mostrar imagen seleccionada
function showLightboxImage(index) {

    activeIndex = index;

    const image = activeImages[activeIndex];

    lightboxImage.src = image.currentSrc || image.src;

    lightboxImage.alt = image.alt || "Ilustración ampliada";


    // Obtener el texto de la ilustración
    const card = image.closest(".artwork-card");

    const caption = card?.querySelector("p");

    const figureCaption = image
        .closest("figure")
        ?.querySelector("figcaption");

    lightboxCaption.textContent =
        caption?.textContent.trim() ||
        figureCaption?.textContent.trim() ||
        image.alt ||
        "Ilustración";


    // Controlar las flechas
    lightboxPrev.hidden = activeIndex === 0;

    lightboxNext.hidden =
        activeIndex === activeImages.length - 1;

}


// Abrir imagen
function openLightbox(image) {

    // Solo permite recorrer las imágenes de la misma galería
    const track = image.closest(".gallery-track");

    activeImages = track
        ? Array.from(track.querySelectorAll(".artwork-frame img"))
        : [image];

    activeIndex = activeImages.indexOf(image);

    if (activeIndex === -1) return;

    lastFocusedImage = image;

    previousBodyOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    showLightboxImage(activeIndex);

    lightbox.classList.add("is-open");

    lightbox.setAttribute("aria-hidden", "false");

    lightboxClose.focus();

}


// Cerrar imagen
function closeLightbox() {

    lightbox.classList.remove("is-open");

    lightbox.setAttribute("aria-hidden", "true");

    document.body.style.overflow = previousBodyOverflow;

    if (lastFocusedImage && lastFocusedImage.isConnected) {
        lastFocusedImage.focus();
    }

}


// Flechas
lightboxPrev.addEventListener("click", () => {

    if (activeIndex > 0) {
        showLightboxImage(activeIndex - 1);
    }

});


lightboxNext.addEventListener("click", () => {

    if (activeIndex < activeImages.length - 1) {
        showLightboxImage(activeIndex + 1);
    }

});


// Botón cerrar
lightboxClose.addEventListener("click", closeLightbox);


// Clic en el fondo
lightbox.addEventListener("click", (event) => {

    if (event.target === lightbox) {
        closeLightbox();
    }

});


// Conectar todas las imágenes principales y de personajes
const lightboxImages = document.querySelectorAll(
    ".artwork-frame img, .character-main-image img"
);

lightboxImages.forEach((image) => {

    image.tabIndex = 0;

    image.setAttribute("role", "button");

    image.setAttribute(
        "aria-label",
        "Ampliar: " + (image.alt || "ilustración")
    );

    image.addEventListener("click", () => {
        openLightbox(image);
    });


    image.addEventListener("keydown", (event) => {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            openLightbox(image);

        }

    });

});



// Navegación por teclado y cierre de ventanas
document.addEventListener("keydown", (event) => {

    // Prioridad: visor de imágenes
    if (lightbox.classList.contains("is-open")) {

        if (event.key === "Escape") {

            event.preventDefault();
            closeLightbox();
            return;

        }

        if (event.key === "ArrowLeft" && activeIndex > 0) {

            showLightboxImage(activeIndex - 1);

        }

        if (
            event.key === "ArrowRight" &&
            activeIndex < activeImages.length - 1
        ) {

            showLightboxImage(activeIndex + 1);

        }

        return;

    }


    // Si no hay imagen abierta, cerrar la ficha del personaje
    if (
        event.key === "Escape" &&
        activeCharacterView
    ) {

        closeCharacterView(activeCharacterView);

    }

});



// Deslizar en móviles
let touchStartX = 0;

lightbox.addEventListener("touchstart", (event) => {

    touchStartX = event.changedTouches[0].clientX;

}, { passive: true });


lightbox.addEventListener("touchend", (event) => {

    const touchEndX = event.changedTouches[0].clientX;

    const difference = touchEndX - touchStartX;

    if (Math.abs(difference) < 50) return;

    if (difference > 0 && activeIndex > 0) {

        showLightboxImage(activeIndex - 1);

    } else if (
        difference < 0 &&
        activeIndex < activeImages.length - 1
    ) {

        showLightboxImage(activeIndex + 1);

    }

}, { passive: true });



/* =====================================
   5. APERTURA DE CARPETAS
===================================== */

const characterFolders = document.querySelectorAll(
    ".character-folder"
);

const characterViews = document.querySelectorAll(
    ".character-view"
);

let activeCharacterView = null;
let activeFolderButton = null;

let characterPreviousOverflow = "";


// Abrir una ficha
function openCharacterView(button) {

    const characterId = button.dataset.openCharacter;

    const view = document.getElementById(characterId);

    if (!view) {

        console.error("No se encontró la ficha:", characterId);

        return;

    }

    if (activeCharacterView) return;

    activeFolderButton = button;

    activeCharacterView = view;

    characterPreviousOverflow = document.body.style.overflow;

    // Bloquear el scroll de la página principal
    document.body.style.overflow = "hidden";

    // Mostrar la ficha
    view.classList.add("is-open");

    view.setAttribute("aria-hidden", "false");

    // Llevar el foco al botón de cerrar
    view.querySelector(".character-view-close").focus();

}


// Cerrar una ficha
function closeCharacterView(view) {

    if (!view || lightbox.classList.contains("is-open")) return;

    view.classList.remove("is-open");

    view.setAttribute("aria-hidden", "true");

    // Recuperar el scroll anterior
    document.body.style.overflow = characterPreviousOverflow;

    // Devolver el foco a la carpeta que se abrió
    if (activeFolderButton) {
        activeFolderButton.focus();
    }

    activeCharacterView = null;

    activeFolderButton = null;

}


// Conectar todas las carpetas
characterFolders.forEach((button) => {

    button.addEventListener("click", () => {

        openCharacterView(button);

    });

});


// Botones de cerrar
characterViews.forEach((view) => {

    const closeButton = view.querySelector(
        ".character-view-close"
    );

    closeButton.addEventListener("click", () => {

        closeCharacterView(view);

    });


    // Cerrar al pulsar fuera de la página
    view.addEventListener("click", (event) => {

        if (event.target === view) {

            closeCharacterView(view);

        }

    });

});



/* =====================================
   6. COPIAR CORREO
===================================== */

const copyEmailButton = document.getElementById("copyEmailButton");
const copyFeedback = document.getElementById("copyFeedback");

let copyFeedbackTimeout;


// Mostrar confirmación
function showCopyFeedback(success) {

    const feedbackText = copyFeedback.querySelector(
        ".copy-feedback-text"
    );

    const checkIcon = copyFeedback.querySelector("svg");

    feedbackText.textContent = success
        ? "Copiado"
        : "No se pudo copiar";

    checkIcon.hidden = !success;

    copyFeedback.hidden = false;

    clearTimeout(copyFeedbackTimeout);

    copyFeedbackTimeout = setTimeout(() => {

        copyFeedback.hidden = true;

    }, 2500);

}


// Copiar correo
async function copyEmail() {

    const email = copyEmailButton.dataset.email;

    try {

        await navigator.clipboard.writeText(email);

        showCopyFeedback(true);

    } catch (error) {

        try {

            const temporaryInput = document.createElement("textarea");

            temporaryInput.value = email;

            temporaryInput.setAttribute("readonly", "");

            temporaryInput.style.position = "fixed";
            temporaryInput.style.opacity = "0";

            document.body.appendChild(temporaryInput);

            temporaryInput.select();

            const copied = document.execCommand("copy");

            temporaryInput.remove();

            if (!copied) {
                throw new Error("No se pudo copiar el correo");
            }

            showCopyFeedback(true);

        } catch (fallbackError) {

            console.error("Error al copiar:", fallbackError);

            showCopyFeedback(false);

        }

    }

}


copyEmailButton.addEventListener("click", copyEmail);
