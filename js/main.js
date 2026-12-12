document.addEventListener("DOMContentLoaded", () => {
  // 1. Año actual en el pie legal
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Menú móvil y dropdowns
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  document.querySelectorAll(".dropdown-trigger").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const parent = trigger.closest(".has-dropdown");
      const wasOpen = parent.classList.contains("is-open");

      document.querySelectorAll(".has-dropdown.is-open").forEach((item) => {
        item.classList.remove("is-open");
        item.querySelector(".dropdown-trigger")?.setAttribute("aria-expanded", "false");
      });

      if (!wasOpen) {
        parent.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".has-dropdown.is-open").forEach((item) => {
      item.classList.remove("is-open");
      item.querySelector(".dropdown-trigger")?.setAttribute("aria-expanded", "false");
    });
  });

  // 3. Carrusel Hero
  const slides = Array.from(document.querySelectorAll(".carousel-slide"));
  const dots = Array.from(document.querySelectorAll("#heroDots .dot"));
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  let currentSlide = 0;
  let autoTimer = null;

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === currentSlide);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === currentSlide);
    });
  }

  function startAutoplay() {
    stopAutoplay();
    autoTimer = setInterval(() => showSlide(currentSlide + 1), 5500);
  }

  function stopAutoplay() {
    if (autoTimer) clearInterval(autoTimer);
  }

  if (slides.length) {
    prevBtn?.addEventListener("click", () => {
      showSlide(currentSlide - 1);
      startAutoplay();
    });

    nextBtn?.addEventListener("click", () => {
      showSlide(currentSlide + 1);
      startAutoplay();
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = Number(dot.dataset.slide || 0);
        showSlide(target);
        startAutoplay();
      });
    });

    const carouselEl = document.querySelector(".hero-carousel");
    carouselEl?.addEventListener("mouseenter", stopAutoplay);
    carouselEl?.addEventListener("mouseleave", startAutoplay);
    startAutoplay();
  }

  // 4. Paginación del bloque Nuestros Servicios (flechas < >)
  const serviceCards = Array.from(document.querySelectorAll("#servicesGrid .service-card"));
  const servicesPrev = document.getElementById("servicesPrev");
  const servicesNext = document.getElementById("servicesNext");
  const totalPages = Math.max(
    1,
    new Set(serviceCards.map((card) => card.dataset.page || "0")).size
  );
  let servicePage = 0;

  function showServicePage(page) {
    servicePage = (page + totalPages) % totalPages;
    serviceCards.forEach((card) => {
      const cardPage = Number(card.dataset.page || 0);
      card.classList.toggle("is-hidden", cardPage !== servicePage);
    });
  }

  servicesPrev?.addEventListener("click", () => showServicePage(servicePage - 1));
  servicesNext?.addEventListener("click", () => showServicePage(servicePage + 1));

  // Filtro desde el dropdown de Servicios y desde el Buscador
  function highlightService(query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return;

    let firstMatch = null;
    serviceCards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const matches = text.includes(normalized) || card.dataset.category === normalized;
      card.classList.toggle("is-highlighted", matches);
      if (matches && !firstMatch) firstMatch = card;
    });

    if (firstMatch) {
      showServicePage(Number(firstMatch.dataset.page || 0));
      document.getElementById("servicios")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  document.querySelectorAll("[data-service-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      highlightService(link.dataset.serviceFilter || "");
      mainNav?.classList.remove("is-open");
    });
  });

  // 5. Validación del formulario modal de cotización técnica
  const quoteForm = document.getElementById("quoteForm");
  const feedback = document.getElementById("formFeedback");

  quoteForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const servicio = quoteForm.servicio.value;
    const campo1 = quoteForm.campo1.value.trim();
    const campo3 = quoteForm.campo3.value.trim();
    const origen = quoteForm.origen.value.trim();
    const campo2 = quoteForm.campo2.value.trim();
    const destino = quoteForm.destino.value.trim();
    const operacion = quoteForm.operacion.value;
    const mensaje = quoteForm.mensaje.value.trim();

    if (!servicio || !campo1 || !campo3 || !origen || !campo2 || !destino || !operacion || !mensaje) {
      feedback.textContent = "Complete todos los campos obligatorios marcados con *.";
      feedback.className = "form-feedback is-error";
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(campo2)) {
      feedback.textContent = "Ingrese un correo electrónico válido.";
      feedback.className = "form-feedback is-error";
      return;
    }

    feedback.textContent = "Consulta técnica enviada correctamente. Nuestro equipo en Santa Cruz lo contactará pronto.";
    feedback.className = "form-feedback is-success";
    quoteForm.reset();
  });

  // 6. Mapa interactivo del footer
  const mapPinBtn = document.getElementById("mapPinBtn");
  const mapTooltip = document.getElementById("mapTooltip");
  mapPinBtn?.addEventListener("click", () => {
    mapTooltip?.classList.toggle("is-visible");
  });

  // 7. Modales (Cotizador pantalla completa, Tracking, Incoterms, Noticias)
  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    const anyOpen = Array.from(document.querySelectorAll(".modal-backdrop")).some((m) => !m.hidden);
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  document.querySelectorAll("[data-modal-open]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const modalId = trigger.dataset.modalOpen;
      const modal = modalId ? document.getElementById(modalId) : null;
      openModal(modal);
      mainNav?.classList.remove("is-open");
      navToggle?.setAttribute("aria-expanded", "false");
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest("[data-modal-close]")) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal-backdrop").forEach((modal) => {
        if (!modal.hidden) closeModal(modal);
      });
    }
  });

  const trackingForm = document.getElementById("trackingForm");
  const trackingCode = document.getElementById("trackingCode");
  const trackingResult = document.getElementById("trackingResult");
  trackingForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const code = trackingCode?.value.trim();
    if (!code) return;
    trackingResult.textContent = `Referencia ${code}: En tránsito — Último reporte operativo actualizado.`;
  });
});
