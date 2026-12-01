/**
 * Lógica de la pantalla Seguimiento de donaciones (/seguimiento).
 *
 * Se cargan todas las donaciones una vez y el filtrado por estado/búsqueda se hace en
 * el cliente, así los KPIs y la actividad reciente siempre reflejan el total.
 */
document.addEventListener('DOMContentLoaded', () => {
  const UI = window.RedSolidariaUI;
  const { escapeHtml, renderStatusBadge, showAlert, clearAlert, toast, timeAgo, ESTADOS, STATUS_META } = UI;
  const { obtenerDonaciones, actualizarEstadoDonacion } = window.RedSolidariaAPI;
  const { imageForCategory } = window.RedSolidariaConfig;

  UI.initPage('seguimiento');

  const $ = (id) => document.getElementById(id);
  const tbody = $('tablaSeguimientoBody');
  const alertContainer = $('alertContainer');
  const filtroEstado = $('filtroEstado');
  const buscar = $('buscarSeguimiento');
  const kpis = $('kpis');
  const actividad = $('actividad');
  const tablaPie = $('tablaPie');

  const KPI_COLORS = {
    Disponible: ['var(--rs-st-disponible-bg)', 'var(--rs-st-disponible-fg)'],
    Solicitada: ['var(--rs-st-solicitada-bg)', 'var(--rs-st-solicitada-fg)'],
    'En proceso': ['var(--rs-st-proceso-bg)', 'var(--rs-st-proceso-fg)'],
    Entregada: ['var(--rs-st-entregada-bg)', 'var(--rs-st-entregada-fg)'],
  };

  let donaciones = [];

  /* ---------------- Carga ---------------- */

  async function cargarSeguimiento() {
    tbody.innerHTML = Array.from(
      { length: 4 },
      () => `<tr aria-hidden="true">${'<td><div class="rs-skeleton" style="height:18px"></div></td>'.repeat(5)}</tr>`
    ).join('');

    try {
      const response = await obtenerDonaciones({});
      donaciones = response.data || [];
      render();
    } catch (error) {
      tbody.innerHTML = '';
      showAlert(alertContainer, error.message, 'danger');
    }
  }

  /* ---------------- Render ---------------- */

  function render() {
    renderKpis();
    renderTabla();
    renderActividad();
  }

  function renderKpis() {
    const conteo = (estado) => donaciones.filter((d) => d.estado_seguimiento === estado);
    kpis.innerHTML = ESTADOS.map((estado) => {
      const items = conteo(estado);
      const prendas = items.reduce((acc, d) => acc + d.cantidad, 0);
      const [bg, fg] = KPI_COLORS[estado];
      const active = filtroEstado.value === estado;
      return `
        <div class="col-6 col-lg-3">
          <button type="button" class="rs-kpi${active ? ' is-active' : ''}" data-estado="${estado}" aria-pressed="${active}">
            <span class="ico" style="background:${bg};color:${fg}"><i class="bi ${STATUS_META[estado].icon}"></i></span>
            <span>
              <span class="val d-block">${items.length}</span>
              <span class="lbl d-block">${estado} · ${prendas} pzas.</span>
            </span>
          </button>
        </div>`;
    }).join('');
  }

  function filtrar() {
    const q = buscar.value.trim().toLowerCase();
    return donaciones.filter((d) => {
      if (filtroEstado.value !== 'Todos' && d.estado_seguimiento !== filtroEstado.value) return false;
      if (!q) return true;
      return `${d.tipo_prenda} ${d.talla} ${d.ultima_organizacion || ''}`.toLowerCase().includes(q);
    });
  }

  function renderProgreso(estado) {
    const paso = ESTADOS.indexOf(estado);
    const barras = ESTADOS.map((_, i) => `<span class="${i <= paso ? 'on' : ''}"></span>`).join('');
    return `
      <div class="rs-progress" role="img" aria-label="Paso ${paso + 1} de ${ESTADOS.length}">${barras}</div>
      <div class="rs-progress-label">Paso ${paso + 1} de ${ESTADOS.length}</div>`;
  }

  function renderTabla() {
    const items = filtrar();
    const total = items.reduce((acc, d) => acc + d.cantidad, 0);
    tablaPie.textContent = `Mostrando ${items.length} de ${donaciones.length} registros · ${total} prendas.`;

    if (!items.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-5 text-muted">
            <i class="bi bi-clipboard-x fs-2 d-block mb-2"></i>
            No hay donaciones que coincidan con el filtro.
          </td>
        </tr>`;
      return;
    }

    tbody.innerHTML = items
      .map((item) => {
        const detalle = item.ultima_organizacion
          ? `<i class="bi bi-building"></i> ${escapeHtml(item.ultima_organizacion)}`
          : `Talla ${escapeHtml(item.talla)} · ${escapeHtml(item.estado_prenda)}`;

        const options = ESTADOS.map(
          (st) => `<option value="${st}"${st === item.estado_seguimiento ? ' selected' : ''}>${st}</option>`
        ).join('');

        return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-3">
                <img class="rs-row-thumb" src="${escapeHtml(imageForCategory(item.tipo_prenda))}" alt="" loading="lazy" />
                <div>
                  <div class="fw-bold">${escapeHtml(item.tipo_prenda)} <span class="text-muted fw-normal small">#${item.id}</span></div>
                  <div class="small text-muted">${detalle}</div>
                </div>
              </div>
            </td>
            <td class="fw-semibold">${item.cantidad}</td>
            <td>${renderProgreso(item.estado_seguimiento)}</td>
            <td class="text-center">${renderStatusBadge(item.estado_seguimiento)}</td>
            <td class="text-end">
              <select class="form-select form-select-sm rs-status-select d-inline-block"
                      aria-label="Cambiar estado de ${escapeHtml(item.tipo_prenda)} #${item.id}"
                      data-id="${item.id}" data-prev="${escapeHtml(item.estado_seguimiento)}">
                ${options}
              </select>
            </td>
          </tr>`;
      })
      .join('');
  }

  /** Línea de tiempo construida con las fechas de registro y solicitud de cada donación. */
  function renderActividad() {
    const eventos = [];
    donaciones.forEach((d) => {
      if (d.fecha_registro) {
        eventos.push({ fecha: d.fecha_registro, icon: 'bi-plus-lg', color: KPI_COLORS.Disponible, texto: `Nueva donación: <strong>${d.cantidad} ${escapeHtml(d.tipo_prenda.toLowerCase())}</strong>` });
      }
      if (d.ultima_fecha_solicitud && d.ultima_organizacion) {
        eventos.push({ fecha: d.ultima_fecha_solicitud, icon: 'bi-hand-index-thumb', color: KPI_COLORS.Solicitada, texto: `<strong>${escapeHtml(d.ultima_organizacion)}</strong> solicitó ${escapeHtml(d.tipo_prenda.toLowerCase())}` });
      }
      if (d.estado_seguimiento === 'Entregada' && d.fecha_actualizacion) {
        eventos.push({ fecha: d.fecha_actualizacion, icon: 'bi-patch-check', color: KPI_COLORS.Entregada, texto: `Entregadas <strong>${d.cantidad} ${escapeHtml(d.tipo_prenda.toLowerCase())}</strong>` });
      }
    });

    const recientes = eventos.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 6);
    actividad.innerHTML = recientes.length
      ? recientes
          .map(
            (e) => `
            <li>
              <span class="dot" style="background:${e.color[0]};color:${e.color[1]}"><i class="bi ${e.icon}"></i></span>
              ${e.texto}
              <time datetime="${escapeHtml(e.fecha)}">${escapeHtml(timeAgo(e.fecha))}</time>
            </li>`
          )
          .join('')
      : '<li class="text-muted ps-0">Sin actividad todavía.</li>';
  }

  /* ---------------- Eventos ---------------- */

  tbody.addEventListener('change', async (event) => {
    const select = event.target.closest('.rs-status-select');
    if (!select) return;

    const id = Number.parseInt(select.getAttribute('data-id'), 10);
    const prev = select.getAttribute('data-prev');
    const nuevoEstado = select.value;

    select.disabled = true;
    clearAlert(alertContainer);

    try {
      await actualizarEstadoDonacion(id, nuevoEstado);
      toast(`Donación #${id}: estado actualizado a «${nuevoEstado}».`, 'success');
      await cargarSeguimiento();
    } catch (error) {
      select.value = prev;
      select.disabled = false;
      showAlert(alertContainer, error.message, 'danger');
    }
  });

  kpis.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-estado]');
    if (!btn) return;
    const estado = btn.getAttribute('data-estado');
    filtroEstado.value = filtroEstado.value === estado ? 'Todos' : estado;
    renderKpis();
    renderTabla();
  });

  filtroEstado.addEventListener('change', () => {
    renderKpis();
    renderTabla();
  });

  let debounce;
  buscar.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(renderTabla, 200);
  });

  $('btnRecargar').addEventListener('click', () => {
    clearAlert(alertContainer);
    cargarSeguimiento().then(() => toast('Datos actualizados.', 'info', 1800));
  });

  $('btnExportar').addEventListener('click', () => {
    const cols = ['id', 'tipo_prenda', 'talla', 'cantidad', 'estado_prenda', 'estado_seguimiento', 'ultima_organizacion', 'fecha_registro'];
    const csvCell = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...filtrar().map((d) => cols.map((c) => csvCell(d[c])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'seguimiento-donaciones.csv' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('CSV generado.', 'success', 2000);
  });

  cargarSeguimiento();
});
