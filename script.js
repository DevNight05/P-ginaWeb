/**
 * script.js — IA en la Educación | Proyecto Vibe Coding
 * Funcionalidades: navbar, smooth scroll, reveal, contadores,
 *                  validación, back-to-top, hamburger, año actual
 */

'use strict';

/* ============================================================
   UTILIDADES
   ============================================================ */

/**
 * Retorna true si la cadena es un email válido.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Genera un retraso basado en el índice de un elemento en el DOM.
 * Sirve para escalonar animaciones de tarjetas.
 * @param {Element} el
 * @param {Element[]} siblings
 * @returns {number} delay en ms
 */
function getStaggerDelay(el, siblings) {
  const idx = siblings.indexOf(el);
  return idx * 80;
}

/* ============================================================
   1. AÑO ACTUAL EN EL FOOTER
   ============================================================ */
(function setCurrentYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();

/* ============================================================
   2. NAVBAR — scroll state + active link
   ============================================================ */
(function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('section[id]'));

  if (!navbar) return;

  /** Marca la sección activa en el menú */
  function updateActiveLink() {
    const scrollY = window.scrollY;

    let current = '';
    sections.forEach(section => {
      const offsetTop    = section.offsetTop - 90;
      const offsetBottom = offsetTop + section.offsetHeight;
      if (scrollY >= offsetTop && scrollY < offsetBottom) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href')?.replace('#', '');
      if (href === current) link.classList.add('active');
    });
  }

  /** Añade clase 'scrolled' cuando hay scroll */
  function handleScroll() {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // estado inicial
})();

/* ============================================================
   3. HAMBURGER MENU
   ============================================================ */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  function closeMenu() {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Cierra al hacer clic en un link
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Cierra si se hace click fuera del menú
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      closeMenu();
    }
  });

  // Cierra con la tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ============================================================
   4. SMOOTH SCROLL
   Complementa el CSS scroll-behavior con offset para la navbar.
   ============================================================ */
(function initSmoothScroll() {
  const NAVBAR_OFFSET = 72; // px

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   5. REVEAL ON SCROLL (IntersectionObserver)
   ============================================================ */
(function initReveal() {
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (!revealEls.length) return;

  // Agrupa por sección para escalonar
  const groups = {};
  revealEls.forEach(el => {
    const section = el.closest('section')?.id || 'root';
    if (!groups[section]) groups[section] = [];
    groups[section].push(el);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el      = entry.target;
      const section = el.closest('section')?.id || 'root';
      const siblings = groups[section] || [];
      const delay    = getStaggerDelay(el, siblings);

      setTimeout(() => {
        el.classList.add('visible');
      }, delay);

      observer.unobserve(el);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => observer.observe(el));
})();

/* ============================================================
   6. CONTADORES ANIMADOS
   ============================================================ */
(function initCounters() {
  const counterEls = Array.from(document.querySelectorAll('.stat-counter'));
  if (!counterEls.length) return;

  /**
   * Anima un contador de 0 al valor target.
   * @param {Element} el
   */
  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const suffix   = el.dataset.suffix || '';
    const duration = 1800; // ms
    const start    = performance.now();

    function tick(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);

      // Easing: easeOutExpo
      const eased  = 1 - Math.pow(2, -10 * progress);
      const current = Math.round(eased * target);

      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  counterEls.forEach(el => observer.observe(el));
})();

/* ============================================================
   7. VALIDACIÓN DEL FORMULARIO DE CONTACTO
   ============================================================ */
(function initContactForm() {
  const form       = document.getElementById('contactForm');
  const successBox = document.getElementById('formSuccess');
  if (!form) return;

  const fields = {
    nombre:  { el: document.getElementById('nombre'),  errId: 'nombre-error'  },
    correo:  { el: document.getElementById('correo'),  errId: 'correo-error'  },
    mensaje: { el: document.getElementById('mensaje'), errId: 'mensaje-error' },
  };

  /**
   * Muestra o limpia el error de un campo.
   * @param {string} key - nombre del campo
   * @param {string} msg - mensaje de error ('') para limpiar
   */
  function setError(key, msg) {
    const { el, errId } = fields[key];
    const errEl = document.getElementById(errId);
    if (!errEl) return;

    errEl.textContent = msg;

    if (msg) {
      el.classList.add('error');
      el.setAttribute('aria-invalid', 'true');
    } else {
      el.classList.remove('error');
      el.removeAttribute('aria-invalid');
    }
  }

  /**
   * Valida todos los campos.
   * @returns {boolean} true si todos son válidos
   */
  function validate() {
    let valid = true;

    // Nombre
    const nombre = fields.nombre.el.value.trim();
    if (!nombre) {
      setError('nombre', 'Por favor, ingresa tu nombre.');
      valid = false;
    } else if (nombre.length < 3) {
      setError('nombre', 'El nombre debe tener al menos 3 caracteres.');
      valid = false;
    } else {
      setError('nombre', '');
    }

    // Correo
    const correo = fields.correo.el.value.trim();
    if (!correo) {
      setError('correo', 'Por favor, ingresa tu correo electrónico.');
      valid = false;
    } else if (!isValidEmail(correo)) {
      setError('correo', 'Ingresa un correo electrónico válido.');
      valid = false;
    } else {
      setError('correo', '');
    }

    // Mensaje
    const mensaje = fields.mensaje.el.value.trim();
    if (!mensaje) {
      setError('mensaje', 'Por favor, escribe tu mensaje.');
      valid = false;
    } else if (mensaje.length < 10) {
      setError('mensaje', 'El mensaje debe tener al menos 10 caracteres.');
      valid = false;
    } else {
      setError('mensaje', '');
    }

    return valid;
  }

  // Validar en tiempo real al salir de un campo
  Object.values(fields).forEach(({ el }) => {
    el.addEventListener('blur', () => validate());
    el.addEventListener('input', () => {
      // Solo limpia el error al escribir, no muestra nuevos
      const key = Object.entries(fields).find(([, v]) => v.el === el)?.[0];
      if (key && el.classList.contains('error')) validate();
    });
  });

  // Enviar formulario
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      // Enfoca el primer campo con error
      const firstError = Object.values(fields).find(({ el }) => el.classList.contains('error'));
      if (firstError) firstError.el.focus();
      return;
    }

    // Simula envío (reemplaza con fetch real si lo necesitas)
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    setTimeout(() => {
      form.reset();
      Object.keys(fields).forEach(k => setError(k, ''));

      if (successBox) {
        successBox.hidden = false;
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => { successBox.hidden = true; }, 5000);
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = `Enviar Mensaje
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <line x1="22" y1="2" x2="11" y2="13"/>
          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>`;
    }, 1200);
  });
})();

/* ============================================================
   8. BOTÓN VOLVER ARRIBA
   ============================================================ */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  function toggleVisibility() {
    const show = window.scrollY > 400;
    btn.classList.toggle('visible', show);
  }

  window.addEventListener('scroll', toggleVisibility, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  toggleVisibility(); // estado inicial
})();

/* ============================================================
   9. GALERÍA — lightbox sencillo
   ============================================================ */
(function initGallery() {
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  if (!galleryItems.length) return;

  // Crear overlay de lightbox
  const overlay = document.createElement('div');
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Vista ampliada de imagen');
  overlay.style.cssText = `
    display: none; position: fixed; inset: 0; z-index: 9999;
    background: rgba(0,0,0,0.92); cursor: zoom-out;
    align-items: center; justify-content: center;
    backdrop-filter: blur(4px);
  `;

  const img = document.createElement('img');
  img.style.cssText = `
    max-width: 90vw; max-height: 85vh; border-radius: 12px;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
    object-fit: contain; transition: transform 0.3s ease;
  `;

  const caption = document.createElement('div');
  caption.style.cssText = `
    position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%);
    color: rgba(255,255,255,0.8); font-size: 0.875rem;
    font-family: 'Sora', sans-serif; font-weight: 500;
    background: rgba(0,0,0,0.5); padding: 0.5rem 1.25rem;
    border-radius: 999px; backdrop-filter: blur(8px);
    white-space: nowrap;
  `;

  const closeBtn = document.createElement('button');
  closeBtn.setAttribute('aria-label', 'Cerrar imagen');
  closeBtn.style.cssText = `
    position: absolute; top: 1.5rem; right: 1.5rem;
    background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3);
    color: white; width: 42px; height: 42px; border-radius: 50%;
    font-size: 1.3rem; cursor: pointer; display: flex;
    align-items: center; justify-content: center; line-height: 1;
    transition: background 0.2s ease;
  `;
  closeBtn.innerHTML = '✕';
  closeBtn.addEventListener('mouseenter', () => {
    closeBtn.style.background = 'rgba(255,255,255,0.25)';
  });
  closeBtn.addEventListener('mouseleave', () => {
    closeBtn.style.background = 'rgba(255,255,255,0.15)';
  });

  overlay.appendChild(img);
  overlay.appendChild(caption);
  overlay.appendChild(closeBtn);
  document.body.appendChild(overlay);

  function openLightbox(src, alt) {
    img.src = src;
    img.alt = alt;
    caption.textContent = alt;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    overlay.style.display = 'none';
    document.body.style.overflow = '';
  }

  galleryItems.forEach(item => {
    const image = item.querySelector('img');
    if (!image) return;

    item.style.cursor = 'zoom-in';
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `Ampliar: ${image.alt}`);

    const clickHandler = () => openLightbox(image.src, image.alt);
    item.addEventListener('click', clickHandler);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clickHandler();
      }
    });
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeLightbox();
  });

  closeBtn.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.style.display === 'flex') {
      closeLightbox();
    }
  });
})();

/* ============================================================
   10. TIPEO ANIMADO EN EL HERO (efecto typewriter)
   ============================================================ */
(function initTypewriter() {
  const el = document.querySelector('.hero-subtitle');
  if (!el) return;

  const phrases = [
    'Descubre cómo la IA está revolucionando el aprendizaje, potenciando a estudiantes y docentes, y construyendo el futuro de la educación digital.',
    'Herramientas como ChatGPT, Gemini y Claude transforman la forma en que aprendemos y enseñamos cada día.',
    'El aprendizaje personalizado con IA mejora el rendimiento estudiantil hasta un 40% según estudios recientes.'
  ];

  let phraseIdx = 0;
  let charIdx   = phrases[0].length; // empieza con el texto ya visible
  let deleting  = false;
  let pauseTimer = null;

  const TYPING_SPEED  = 32;   // ms por carácter (escribir)
  const DELETE_SPEED  = 18;   // ms por carácter (borrar)
  const PAUSE_AFTER   = 3500; // ms antes de borrar
  const PAUSE_BEFORE  = 500;  // ms antes de escribir siguiente

  function tick() {
    const phrase = phrases[phraseIdx];

    if (!deleting) {
      // Escribiendo
      if (charIdx < phrase.length) {
        charIdx++;
        el.textContent = phrase.slice(0, charIdx);
        setTimeout(tick, TYPING_SPEED);
      } else {
        // Pausa antes de borrar
        pauseTimer = setTimeout(() => {
          deleting = true;
          tick();
        }, PAUSE_AFTER);
      }
    } else {
      // Borrando
      if (charIdx > 0) {
        charIdx--;
        el.textContent = phrase.slice(0, charIdx);
        setTimeout(tick, DELETE_SPEED);
      } else {
        // Pausa antes de siguiente frase
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        charIdx = 0;
        pauseTimer = setTimeout(tick, PAUSE_BEFORE);
      }
    }
  }

  // Arranca después del delay de la animación inicial (1.8 s)
  setTimeout(() => {
    // Borra el texto inicial y comienza el ciclo
    deleting = true;
    tick();
  }, 2500);
})();

/* ============================================================
   11. TOOLTIPS ACCESIBLES EN TARJETAS DE HERRAMIENTAS
   ============================================================ */
(function initToolCardHover() {
  const toolCards = document.querySelectorAll('.tool-card');

  toolCards.forEach(card => {
    const badge = card.querySelector('.tool-badge');
    if (!badge) return;

    card.addEventListener('mouseenter', () => {
      badge.style.transform = 'scale(1.05)';
    });

    card.addEventListener('mouseleave', () => {
      badge.style.transform = '';
    });
  });
})();

/* ============================================================
   12. PERFORMANCE — lazy load de imágenes con fallback
   ============================================================ */
(function initImageFallback() {
  const images = document.querySelectorAll('img[loading="lazy"]');

  images.forEach(img => {
    img.addEventListener('error', () => {
      // Placeholder SVG en caso de fallo de carga
      img.style.background = '#E2E8F0';
      img.style.minHeight  = '120px';
      img.alt = img.alt || 'Imagen no disponible';
    });
  });
})();

/* ============================================================
   13. ACCESIBILIDAD — skip link dinámico
   ============================================================ */
(function initSkipLink() {
  const skipLink = document.createElement('a');
  skipLink.href = '#inicio';
  skipLink.textContent = 'Saltar al contenido principal';
  skipLink.className = 'skip-link';
  skipLink.style.cssText = `
    position: fixed; top: -100%; left: 1rem; z-index: 10000;
    background: #1A73E8; color: white; padding: 0.75rem 1.25rem;
    border-radius: 0 0 8px 8px; font-family: 'Sora', sans-serif;
    font-size: 0.875rem; font-weight: 600; text-decoration: none;
    transition: top 0.2s ease;
  `;

  skipLink.addEventListener('focus', () => {
    skipLink.style.top = '0';
  });

  skipLink.addEventListener('blur', () => {
    skipLink.style.top = '-100%';
  });

  document.body.prepend(skipLink);
})();

/* ============================================================
   INIT LOG
   ============================================================ */
console.info(
  '%c IA en la Educación %c Proyecto Vibe Coding — JavaScript cargado correctamente ✓ ',
  'background:#1A73E8;color:#fff;padding:4px 8px;border-radius:4px 0 0 4px;font-weight:700;',
  'background:#0C1F3D;color:#00C2FF;padding:4px 8px;border-radius:0 4px 4px 0;'
);
