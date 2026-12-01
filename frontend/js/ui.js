/**
 * Utilidades compartidas de interfaz: layout (navbar/footer), navegación, badges de estado,
 * escape HTML, alertas, toasts, animaciones y formato de fechas.
 */
window.RedSolidariaUI = (function () {
  const { pageUrl } = window.RedSolidariaConfig;

  const ESTADOS = ['Disponible', 'Solicitada', 'En proceso', 'Entregada'];

  const STATUS_META = {
    Disponible: { cls: 'rs-status-disponible', icon: 'bi-box-seam' },
    Solicitada: { cls: 'rs-status-solicitada', icon: 'bi-hand-index-thumb' },
    'En proceso': { cls: 'rs-status-proceso', icon: 'bi-truck' },
    Entregada: { cls: 'rs-status-entregada', icon: 'bi-patch-check' },
  };

  const LOGO_PATH =
    'M11 6L4 11.5L7.8 16.5L11 14.3V30H25V14.3L28.2 16.5L32 11.5L25 6H22.2C21.4 8 19.8 9.2 18 9.2C16.2 9.2 14.6 8 13.8 6H11Z';

  const NAV_ITEMS = [
    { page: 'inicio', label: 'Inicio', icon: 'bi-house' },
    { page: 'donaciones', label: 'Donaciones', icon: 'bi-grid' },
    { page: 'seguimiento', label: 'Seguimiento', icon: 'bi-truck' },
  ];

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function logoSvg(size = 34, color = '#F7CA18') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="${LOGO_PATH}" fill="${color}"/></svg>`;
  }

  function statusClass(estado) {
    return (STATUS_META[estado] || STATUS_META.Disponible).cls;
  }

  function renderStatusBadge(estado) {
    return `<span class="rs-status-badge ${statusClass(estado)}">${escapeHtml(estado)}</span>`;
  }

  /** Fecha relativa en español: "hace 3 días". */
  function timeAgo(dateLike) {
    if (!dateLike) return '';
    const date = new Date(String(dateLike).replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) return '';
    const seconds = Math.round((date.getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
    const units = [
      ['year', 31536000],
      ['month', 2592000],
      ['week', 604800],
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
    ];
    for (const [unit, secs] of units) {
      if (Math.abs(seconds) >= secs) return rtf.format(Math.round(seconds / secs), unit);
    }
    return 'justo ahora';
  }

  function isRecent(dateLike, days = 3) {
    if (!dateLike) return false;
    const date = new Date(String(dateLike).replace(' ', 'T'));
    return Date.now() - date.getTime() < days * 86400000;
  }

  /* ------------------------------------------------------------------ */
  /* Layout compartido                                                   */
  /* ------------------------------------------------------------------ */

  function renderHeader(activePage) {
    const links = NAV_ITEMS.map(
      (item) => `
        <li class="nav-item">
          <a class="nav-link rs-nav-link${item.page === activePage ? ' active' : ''}"
             href="${pageUrl(item.page)}"${item.page === activePage ? ' aria-current="page"' : ''}>
            <i class="bi ${item.icon}" aria-hidden="true"></i>${item.label}
          </a>
        </li>`
    ).join('');

    return `
      <a class="rs-skip-link" href="#contenido">Saltar al contenido</a>
      <div id="rsDemoBanner" class="rs-demo-banner d-none" role="status">
        <div class="container d-flex flex-wrap align-items-center justify-content-center gap-2 text-center">
          <i class="bi bi-cone-striped" aria-hidden="true"></i>
          <span><strong>Modo demostración</strong><span class="d-none d-md-inline">: se muestran datos de ejemplo porque el servidor PHP/MySQL no está disponible.</span><span class="d-md-none"> · datos de ejemplo</span></span>
          <button type="button" id="rsDemoReset">Reiniciar datos</button>
        </div>
      </div>
      <nav class="navbar navbar-expand-lg navbar-dark rs-navbar sticky-top" aria-label="Principal">
        <div class="container">
          <a class="rs-brand" href="${pageUrl('inicio')}">
            ${logoSvg()}
            <span>Red Solidaria</span>
          </a>
          <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar"
                  aria-controls="mainNavbar" aria-expanded="false" aria-label="Abrir menú">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="mainNavbar">
            <ul class="navbar-nav ms-auto me-lg-4 mb-3 mb-lg-0 align-items-lg-center">${links}</ul>
            <a class="btn btn-rs-yellow" href="${pageUrl('donar')}"${activePage === 'donar' ? ' aria-current="page"' : ''}>
              ${logoSvg(20, 'currentColor')}
              <span>Donar ropa</span>
            </a>
          </div>
        </div>
      </nav>`;
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    return `
      <footer class="rs-footer">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-4">
              <div class="rs-footer-brand">${logoSvg(30)} Red Solidaria</div>
              <p class="mb-0" style="max-width: 320px;">
                Conectamos ropa en buen estado con personas y organizaciones de Morelia que la necesitan.
              </p>
              <div class="rs-socials">
                <a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
                <a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
                <a href="#" aria-label="WhatsApp"><i class="bi bi-whatsapp"></i></a>
                <a href="#" aria-label="Correo"><i class="bi bi-envelope"></i></a>
              </div>
            </div>
            <div class="col-6 col-lg-2">
              <h3>Plataforma</h3>
              <ul>
                <li><a href="${pageUrl('inicio')}">Inicio</a></li>
                <li><a href="${pageUrl('donar')}">Donar ropa</a></li>
                <li><a href="${pageUrl('donaciones')}">Donaciones</a></li>
                <li><a href="${pageUrl('seguimiento')}">Seguimiento</a></li>
              </ul>
            </div>
            <div class="col-6 col-lg-2">
              <h3>Contacto</h3>
              <ul>
                <li><i class="bi bi-geo-alt me-1"></i> Morelia, Mich.</li>
                <li><i class="bi bi-telephone me-1"></i> 443 000 0000</li>
                <li><i class="bi bi-clock me-1"></i> Lun–Vie 9:00–18:00</li>
              </ul>
            </div>
            <div class="col-lg-4">
              <h3>Boletín</h3>
              <p>Recibe avisos de campañas y necesidades urgentes.</p>
              <form class="rs-newsletter" data-newsletter>
                <label for="rsNewsletter" class="visually-hidden">Correo electrónico</label>
                <input type="email" id="rsNewsletter" placeholder="tu@correo.com" required />
                <button class="btn btn-rs-yellow" type="submit">Suscribirme</button>
              </form>
            </div>
          </div>
        </div>
        <div class="rs-footer-bottom">
          <div class="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
            <span>© ${year} Red Solidaria · Proyecto Integrador · Universidad Tecnológica de Morelia</span>
            <span class="rs-ods-badge"><i class="bi bi-recycle"></i> ODS 12 · Producción y consumo responsables</span>
          </div>
        </div>
      </footer>
      <div class="rs-toast-container" id="rsToasts" aria-live="polite" aria-atomic="false"></div>
      <button type="button" class="rs-back-top" id="rsBackTop" aria-label="Volver arriba"><i class="bi bi-arrow-up"></i></button>`;
  }

  function bindLayoutEvents() {
    const navbar = document.querySelector('.rs-navbar');
    const backTop = document.getElementById('rsBackTop');
    const onScroll = () => {
      const y = window.scrollY;
      if (navbar) navbar.classList.toggle('is-scrolled', y > 10);
      if (backTop) backTop.classList.toggle('is-visible', y > 500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backTop) {
      backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    document.querySelectorAll('[data-newsletter]').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        form.reset();
        toast('¡Listo! Te avisaremos de nuevas campañas (simulado).', 'success');
      });
    });

    // Enlaces sociales del prototipo sin destino real
    document.querySelectorAll('.rs-socials a[href="#"]').forEach((a) => {
      a.addEventListener('click', (event) => {
        event.preventDefault();
        toast('Redes sociales disponibles próximamente.', 'info');
      });
    });

    const api = window.RedSolidariaAPI;
    if (api) {
      api.onDemoMode(() => {
        const banner = document.getElementById('rsDemoBanner');
        if (banner) banner.classList.remove('d-none');
      });
      const resetBtn = document.getElementById('rsDemoReset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          window.RedSolidariaMock.reset();
          api.resetDemoMode();
          window.location.reload();
        });
      }
    }
  }

  /** Convierte los href data-page-link en URLs correctas según el modo de acceso. */
  function initNavigation() {
    document.querySelectorAll('[data-page-link]').forEach((el) => {
      const target = el.getAttribute('data-page-link');
      if (target) el.setAttribute('href', pageUrl(target));
    });
  }

  /**
   * Inicializa una página: inyecta navbar/footer, corrige enlaces y activa animaciones.
   */
  function initPage(activePage) {
    const header = document.getElementById('rs-header');
    const footer = document.getElementById('rs-footer');
    if (header) header.outerHTML = renderHeader(activePage);
    if (footer) footer.outerHTML = renderFooter();

    initNavigation();
    bindLayoutEvents();
    initReveal();
    initCounters();
  }

  /* ------------------------------------------------------------------ */
  /* Animaciones                                                          */
  /* ------------------------------------------------------------------ */

  function initReveal(root = document) {
    const items = root.querySelectorAll('.rs-reveal:not(.is-visible)');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  function animateCount(el, target, duration = 1200) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const format = (n) => n.toLocaleString('es-MX');
    const suffix = el.getAttribute('data-suffix') || '';
    if (reduce) {
      el.textContent = format(target) + suffix;
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function initCounters(root = document) {
    const counters = root.querySelectorAll('[data-count]');
    if (!counters.length) return;
    const run = (el) => animateCount(el, Number(el.getAttribute('data-count')) || 0);
    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            run(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------ */
  /* Mensajes                                                             */
  /* ------------------------------------------------------------------ */

  function showAlert(containerEl, message, type = 'success', extraHtml = '') {
    if (!containerEl) return;
    const icon =
      type === 'success' ? 'bi-check-circle-fill' : type === 'warning' ? 'bi-exclamation-triangle-fill' : 'bi-x-circle-fill';

    containerEl.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show d-flex align-items-start gap-2 rounded-3 shadow-sm" role="alert">
        <i class="bi ${icon} fs-5 mt-1" aria-hidden="true"></i>
        <div class="flex-grow-1">
          <div>${escapeHtml(message)}</div>
          ${extraHtml}
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
      </div>
    `;
  }

  function clearAlert(containerEl) {
    if (containerEl) containerEl.innerHTML = '';
  }

  function toast(message, type = 'success', timeout = 3500) {
    const container = document.getElementById('rsToasts');
    if (!container) return;
    const icon = type === 'success' ? 'bi-check-circle-fill' : type === 'danger' ? 'bi-x-circle-fill' : 'bi-info-circle-fill';
    const el = document.createElement('div');
    el.className = `rs-toast ${type}`;
    el.setAttribute('role', type === 'danger' ? 'alert' : 'status');
    el.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, timeout);
  }

  /* ------------------------------------------------------------------ */
  /* Componentes                                                          */
  /* ------------------------------------------------------------------ */

  const FAVORITES_KEY = 'rs-favoritos';

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function toggleFavorite(id) {
    const favs = new Set(getFavorites());
    if (favs.has(id)) favs.delete(id);
    else favs.add(id);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favs]));
    } catch (e) {
      /* ignorar */
    }
    return favs.has(id);
  }

  /** Tarjeta de donación reutilizada en Inicio y en el catálogo. */
  function renderDonationCard(item, { index = 0, actions = true } = {}) {
    const { imageForCategory } = window.RedSolidariaConfig;
    const isFav = getFavorites().includes(item.id);
    const desc = item.descripcion || 'Prendas en buen estado listas para distribución comunitaria.';
    const nuevo = isRecent(item.fecha_registro) ? '<span class="rs-new-tag">Nuevo</span>' : '';
    const fecha = item.fecha_registro ? `<span><i class="bi bi-clock"></i> ${escapeHtml(timeAgo(item.fecha_registro))}</span>` : '';

    return `
      <article class="rs-donation-card" style="animation-delay: ${Math.min(index, 8) * 60}ms">
        <div class="rs-donation-img-wrap">
          <img src="${escapeHtml(imageForCategory(item.tipo_prenda))}" alt="${escapeHtml(item.tipo_prenda)}" class="rs-donation-img" loading="lazy" />
          ${nuevo}
          <span class="rs-condition-tag">${escapeHtml(item.estado_prenda)}</span>
          ${
            actions
              ? `<button type="button" class="rs-fav-btn${isFav ? ' is-active' : ''}" data-fav="${item.id}"
                   aria-pressed="${isFav}" aria-label="Guardar ${escapeHtml(item.tipo_prenda)} en favoritos">
                   <i class="bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}"></i>
                 </button>`
              : ''
          }
        </div>
        <div class="rs-donation-body">
          <h3 class="rs-donation-title">${escapeHtml(item.tipo_prenda)}</h3>
          <div class="rs-donation-specs">
            <span class="rs-spec"><i class="bi bi-boxes"></i> ${Number(item.cantidad)} pzas.</span>
            <span class="rs-spec"><i class="bi bi-rulers"></i> Talla ${escapeHtml(item.talla)}</span>
          </div>
          <p class="rs-donation-desc">${escapeHtml(desc)}</p>
          <div class="rs-donation-footer">
            <span><i class="bi bi-geo-alt"></i> Morelia, Mich.</span>
            ${fecha}
          </div>
          ${
            actions
              ? `<button type="button" class="btn btn-rs-yellow w-100 mt-auto btn-solicitar" data-id="${item.id}">
                   <i class="bi bi-send"></i> Solicitar
                 </button>`
              : ''
          }
        </div>
      </article>`;
  }

  /** Delegación de eventos para el botón de favoritos. */
  function bindFavorites(container) {
    container.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-fav]');
      if (!btn) return;
      const active = toggleFavorite(Number(btn.getAttribute('data-fav')));
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.innerHTML = `<i class="bi ${active ? 'bi-heart-fill' : 'bi-heart'}"></i>`;
      toast(active ? 'Guardado en favoritos.' : 'Quitado de favoritos.', 'info', 2000);
    });
  }

  function renderCardSkeletons(count, colClass) {
    return Array.from(
      { length: count },
      () => `
        <div class="${colClass}">
          <div class="rs-donation-card" aria-hidden="true">
            <div class="rs-skeleton" style="aspect-ratio:16/10;border-radius:0"></div>
            <div class="rs-donation-body">
              <div class="rs-skeleton mb-3" style="height:22px;width:60%"></div>
              <div class="rs-skeleton mb-2" style="height:14px;width:80%"></div>
              <div class="rs-skeleton mb-4" style="height:14px;width:45%"></div>
              <div class="rs-skeleton" style="height:42px"></div>
            </div>
          </div>
        </div>`
    ).join('');
  }

  /** Botones +/− para inputs numéricos envueltos en [data-stepper]. */
  function initSteppers(root = document) {
    root.querySelectorAll('[data-stepper]').forEach((wrap) => {
      const input = wrap.querySelector('input');
      wrap.querySelectorAll('[data-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const min = Number(input.min || 1);
          const max = input.max ? Number(input.max) : Infinity;
          const current = Number.parseInt(input.value, 10) || min;
          const next = Math.min(max, Math.max(min, current + Number(btn.getAttribute('data-step'))));
          input.value = String(next);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      });
    });
  }

  /** Muestra un spinner en un botón mientras se ejecuta una promesa. */
  async function withLoading(button, label, task) {
    const original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> ${escapeHtml(label)}`;
    try {
      return await task();
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  }

  return {
    ESTADOS,
    STATUS_META,
    escapeHtml,
    logoSvg,
    statusClass,
    renderStatusBadge,
    timeAgo,
    isRecent,
    initPage,
    initNavigation,
    initReveal,
    initCounters,
    showAlert,
    clearAlert,
    toast,
    withLoading,
    getFavorites,
    renderDonationCard,
    renderCardSkeletons,
    bindFavorites,
    initSteppers,
  };
})();
