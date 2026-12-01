/**
 * Lógica de la pantalla Donaciones disponibles (/donaciones).
 *
 * Tipo y talla se filtran en el servidor; la búsqueda por texto, el orden y
 * "solo favoritos" se aplican en el cliente sobre los resultados recibidos.
 */
document.addEventListener('DOMContentLoaded', () => {
  const UI = window.RedSolidariaUI;
  const { escapeHtml, showAlert, clearAlert, toast } = UI;
  const { obtenerDonaciones, crearSolicitud } = window.RedSolidariaAPI;
  const { imageForCategory, pageUrl } = window.RedSolidariaConfig;

  UI.initPage('donaciones');
  UI.initSteppers();

  const COL_CLASS = 'col-12 col-md-6 col-lg-4';

  const $ = (id) => document.getElementById(id);
  const grid = $('catalogoGrid');
  const alertContainer = $('alertContainer');
  const resultsCount = $('resultsCount');
  const formFiltros = $('formFiltros');
  const filtroTexto = $('filtroTexto');
  const filtroTipo = $('filtroTipo');
  const filtroTalla = $('filtroTalla');
  const filtroOrden = $('filtroOrden');
  const soloFavoritos = $('soloFavoritos');
  const quickCats = $('quickCats');

  // Modal de solicitud
  const modalEl = $('modalSolicitar');
  const modalInstance = new bootstrap.Modal(modalEl);
  const formSolicitud = $('formSolicitud');
  const modalAlert = $('modalAlert');
  const modalResumen = $('modalResumenPrenda');
  const inputDonacionId = $('solicitudDonacionId');
  const inputCantidad = $('solicitudCantidad');
  const inputOrganizacion = $('solicitudOrganizacion');
  const inputComentarios = $('solicitudComentarios');
  const cantidadHelp = $('cantidadHelp');
  const btnConfirmarSolicitud = $('btnConfirmarSolicitud');

  let donaciones = [];
  let requestId = 0;

  /* ---------------- Estado inicial desde la URL (?tipo=...) ---------------- */
  const params = new URLSearchParams(window.location.search);
  const tipoInicial = params.get('tipo');
  if (tipoInicial && [...filtroTipo.options].some((o) => o.value === tipoInicial)) {
    filtroTipo.value = tipoInicial;
  }
  syncQuickCats();

  /* ---------------- Carga y render ---------------- */

  async function cargarCatalogo() {
    const current = ++requestId;
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = UI.renderCardSkeletons(6, COL_CLASS);

    try {
      const response = await obtenerDonaciones({
        solo_disponibles: '1',
        tipo_prenda: filtroTipo.value,
        talla: filtroTalla.value,
      });
      if (current !== requestId) return; // Respuesta de una búsqueda anterior
      donaciones = response.data || [];
      render();
    } catch (error) {
      if (current !== requestId) return;
      grid.innerHTML = '';
      resultsCount.textContent = '';
      showAlert(alertContainer, error.message, 'danger');
    } finally {
      if (current === requestId) grid.setAttribute('aria-busy', 'false');
    }
  }

  function normalizar(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }

  function aplicarFiltrosCliente(items) {
    const q = normalizar(filtroTexto.value.trim());
    const favs = UI.getFavorites();

    let result = items.filter((d) => {
      if (soloFavoritos.checked && !favs.includes(d.id)) return false;
      if (!q) return true;
      return normalizar(`${d.tipo_prenda} ${d.talla} ${d.estado_prenda} ${d.descripcion}`).includes(q);
    });

    const orden = filtroOrden.value;
    result = result.slice().sort((a, b) => {
      if (orden === 'cantidad') return b.cantidad - a.cantidad;
      if (orden === 'nombre') return a.tipo_prenda.localeCompare(b.tipo_prenda, 'es');
      return String(b.fecha_registro || '').localeCompare(String(a.fecha_registro || '')) || b.id - a.id;
    });
    return result;
  }

  function renderResultsCount(count) {
    const chips = [];
    if (filtroTipo.value !== 'Todas') chips.push(['tipo', filtroTipo.value]);
    if (filtroTalla.value !== 'Todas') chips.push(['talla', `Talla ${filtroTalla.value}`]);
    if (filtroTexto.value.trim()) chips.push(['texto', `“${filtroTexto.value.trim()}”`]);

    const prendas = aplicarFiltrosCliente(donaciones).reduce((acc, d) => acc + d.cantidad, 0);
    resultsCount.innerHTML =
      `<strong>${count}</strong> ${count === 1 ? 'lote' : 'lotes'} · <strong>${prendas}</strong> prendas` +
      chips
        .map(
          ([key, label]) =>
            `<span class="rs-active-filter">${escapeHtml(label)}<button type="button" data-clear="${key}" aria-label="Quitar filtro ${escapeHtml(label)}"><i class="bi bi-x"></i></button></span>`
        )
        .join('');
  }

  function render() {
    const items = aplicarFiltrosCliente(donaciones);
    renderResultsCount(items.length);

    if (!items.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="rs-card rs-empty-state">
            <i class="bi bi-inbox"></i>
            <h2 class="h5 fw-bold text-dark">No hay donaciones con esos filtros</h2>
            <p class="mb-3">Prueba limpiando los filtros o registra una nueva donación.</p>
            <div class="d-flex justify-content-center gap-2 flex-wrap">
              <button type="button" class="btn btn-rs-ghost" data-clear="all"><i class="bi bi-arrow-counterclockwise"></i> Limpiar filtros</button>
              <a href="${pageUrl('donar')}" class="btn btn-rs-yellow"><i class="bi bi-plus-lg"></i> Registrar donación</a>
            </div>
          </div>
        </div>`;
      return;
    }

    grid.innerHTML = items
      .map((item, i) => `<div class="${COL_CLASS}">${UI.renderDonationCard(item, { index: i })}</div>`)
      .join('');
  }

  /* ---------------- Filtros ---------------- */

  function syncQuickCats() {
    quickCats.querySelectorAll('button').forEach((btn) => {
      const active = btn.getAttribute('data-tipo') === filtroTipo.value;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function limpiarFiltro(key) {
    if (key === 'tipo' || key === 'all') filtroTipo.value = 'Todas';
    if (key === 'talla' || key === 'all') filtroTalla.value = 'Todas';
    if (key === 'texto' || key === 'all') filtroTexto.value = '';
    if (key === 'all') soloFavoritos.checked = false;
    syncQuickCats();
    if (key === 'texto') render();
    else cargarCatalogo();
  }

  quickCats.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-tipo]');
    if (!btn) return;
    filtroTipo.value = btn.getAttribute('data-tipo');
    syncQuickCats();
    cargarCatalogo();
  });

  filtroTipo.addEventListener('change', () => {
    syncQuickCats();
    cargarCatalogo();
  });
  filtroTalla.addEventListener('change', cargarCatalogo);
  filtroOrden.addEventListener('change', render);
  soloFavoritos.addEventListener('change', render);

  let debounce;
  filtroTexto.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(render, 200);
  });

  formFiltros.addEventListener('submit', (event) => event.preventDefault());
  formFiltros.addEventListener('reset', () => {
    // Esperar a que el navegador restablezca los campos
    setTimeout(() => limpiarFiltro('all'), 0);
  });

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-clear]');
    if (btn) limpiarFiltro(btn.getAttribute('data-clear'));
  });

  /* ---------------- Tarjetas: favoritos y solicitar ---------------- */

  UI.bindFavorites(grid);

  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('.btn-solicitar');
    if (!btn) return;
    const id = Number.parseInt(btn.getAttribute('data-id'), 10);
    const donacion = donaciones.find((d) => d.id === id);
    if (donacion) abrirModalSolicitud(donacion);
  });

  function abrirModalSolicitud(donacion) {
    clearAlert(modalAlert);
    formSolicitud.reset();
    formSolicitud.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

    inputDonacionId.value = String(donacion.id);
    inputCantidad.value = String(donacion.cantidad);
    inputCantidad.max = String(donacion.cantidad);
    inputCantidad.min = '1';
    cantidadHelp.textContent = `Puedes solicitar de 1 a ${donacion.cantidad} prendas. Si pides menos, el resto sigue disponible.`;

    modalResumen.innerHTML = `
      <img src="${escapeHtml(imageForCategory(donacion.tipo_prenda))}" alt="" />
      <div class="flex-grow-1">
        <strong style="color: var(--rs-navy);">${escapeHtml(donacion.tipo_prenda)}</strong>
        <div class="small text-muted">Talla ${escapeHtml(donacion.talla)} · ${escapeHtml(donacion.estado_prenda)}</div>
      </div>
      <span class="badge rounded-pill rs-status-disponible">${donacion.cantidad} disp.</span>
    `;

    modalInstance.show();
  }

  modalEl.addEventListener('shown.bs.modal', () => inputOrganizacion.focus());

  formSolicitud.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAlert(modalAlert);

    const max = Number(inputCantidad.max);
    const payload = {
      donacion_id: Number.parseInt(inputDonacionId.value, 10),
      organizacion: inputOrganizacion.value.trim(),
      cantidad_solicitada: Number.parseInt(inputCantidad.value, 10),
      comentarios: inputComentarios.value.trim(),
    };

    inputOrganizacion.classList.toggle('is-invalid', !payload.organizacion);
    const cantidadValida = Number.isInteger(payload.cantidad_solicitada) && payload.cantidad_solicitada >= 1 && payload.cantidad_solicitada <= max;
    inputCantidad.closest('[data-stepper]').classList.toggle('is-invalid', !cantidadValida);

    if (!payload.organizacion || !cantidadValida) {
      showAlert(modalAlert, !payload.organizacion ? 'Indica el nombre de la organización receptora.' : `La cantidad debe estar entre 1 y ${max}.`, 'danger');
      return;
    }

    try {
      await UI.withLoading(btnConfirmarSolicitud, 'Enviando…', () => crearSolicitud(payload));
      modalInstance.hide();
      toast('Solicitud registrada. El estado cambió a «Solicitada».', 'success');
      showAlert(
        alertContainer,
        `Solicitud registrada para ${payload.organizacion}.`,
        'success',
        `<div class="mt-2"><a href="${pageUrl('seguimiento')}" class="btn btn-sm btn-rs-navy">Ver en Seguimiento <i class="bi bi-arrow-right"></i></a></div>`
      );
      await cargarCatalogo();
    } catch (error) {
      showAlert(modalAlert, error.message, 'danger');
    }
  });

  cargarCatalogo();
});
