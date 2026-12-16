(() => {
  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  // Mobile navigation toggle
  function setMenuOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Закрыть меню навигации" : "Открыть меню навигации"
    );
    primaryNav.classList.toggle("is-open", isOpen);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  // Smooth scrolling for navigation and anchor links
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      const headerOffset = header ? header.offsetHeight + 12 : 0;
      const top =
        targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      if (primaryNav && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  });

  // Active nav item highlight on scroll
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      {
        rootMargin: "-35% 0px -50% 0px",
        threshold: 0.05,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // Gallery lightbox
  const triggers = Array.from(document.querySelectorAll(".gallery-trigger"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let currentIndex = 0;
  let lastFocusedTrigger = null;

  function renderLightbox(index) {
    if (!triggers.length || !lightboxImg || !lightboxCaption) return;
    currentIndex = (index + triggers.length) % triggers.length;
    const item = triggers[currentIndex];
    const img = item.querySelector("img");
    lightboxImg.src = item.dataset.full || (img ? img.src : "");
    lightboxImg.alt = img ? img.alt : "";
    lightboxCaption.textContent = item.dataset.caption || "";
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastFocusedTrigger = triggerEl || triggers[index];
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  }

  triggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => openLightbox(index, trigger));
  });

  if (lightbox) {
    lightbox
      .querySelectorAll("[data-lightbox-close]")
      .forEach((el) => el.addEventListener("click", closeLightbox));

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", () =>
        renderLightbox(currentIndex - 1)
      );
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", () =>
        renderLightbox(currentIndex + 1)
      );
    }

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") renderLightbox(currentIndex - 1);
      if (event.key === "ArrowRight") renderLightbox(currentIndex + 1);
    });
  }

  // Contact form validation (explicitly checks for '@' and valid domain)
  const form = document.getElementById("contact-form");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");
  const statusBox = document.getElementById("form-status");

  function setFieldError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return;
    const hasError = Boolean(message);
    input.setAttribute("aria-invalid", String(hasError));
    errorEl.textContent = message;
  }

  function validateName() {
    const value = nameInput.value.trim();
    if (!value) {
      setFieldError(nameInput, "error-name", "Пожалуйста, укажите ваше имя.");
      return false;
    }
    if (value.length < 2) {
      setFieldError(
        nameInput,
        "error-name",
        "Имя должно содержать минимум 2 символа."
      );
      return false;
    }
    setFieldError(nameInput, "error-name", "");
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (!value) {
      setFieldError(emailInput, "error-email", "Пожалуйста, введите email.");
      return false;
    }
    if (!value.includes("@")) {
      setFieldError(
        emailInput,
        "error-email",
        "Email должен содержать символ @ (например, anna@example.ru)."
      );
      return false;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(value)) {
      setFieldError(
        emailInput,
        "error-email",
        "Проверьте корректность домена в адресе электронной почты."
      );
      return false;
    }
    setFieldError(emailInput, "error-email", "");
    return true;
  }

  function validateMessage() {
    const value = messageInput.value.trim();
    if (!value) {
      setFieldError(
        messageInput,
        "error-message",
        "Напишите, пожалуйста, текст сообщения."
      );
      return false;
    }
    if (value.length < 10) {
      setFieldError(
        messageInput,
        "error-message",
        "Сообщение слишком короткое — добавьте минимум 10 символов."
      );
      return false;
    }
    setFieldError(messageInput, "error-message", "");
    return true;
  }

  if (form && nameInput && emailInput && messageInput && statusBox) {
    nameInput.addEventListener("input", () => {
      if (nameInput.getAttribute("aria-invalid") === "true") validateName();
    });
    emailInput.addEventListener("input", () => {
      if (emailInput.getAttribute("aria-invalid") === "true") validateEmail();
    });
    messageInput.addEventListener("input", () => {
      if (messageInput.getAttribute("aria-invalid") === "true")
        validateMessage();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      statusBox.className = "form-status";
      statusBox.textContent = "";

      const isNameOk = validateName();
      const isEmailOk = validateEmail();
      const isMessageOk = validateMessage();

      if (!isNameOk || !isEmailOk || !isMessageOk) {
        statusBox.classList.add("is-error");
        statusBox.textContent =
          "Пожалуйста, исправьте ошибки в отмеченных полях формы.";
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const senderName = nameInput.value.trim();
      const senderEmail = emailInput.value.trim();
      form.reset();
      setFieldError(nameInput, "error-name", "");
      setFieldError(emailInput, "error-email", "");
      setFieldError(messageInput, "error-message", "");

      statusBox.classList.add("is-success");
      statusBox.textContent = `Спасибо, ${senderName}! Сообщение принято, мы ответим на ${senderEmail} в ближайшее время.`;
    });
  }
})();
