/**
 * Lógica de la pantalla de Inicio (/inicio).
 */
document.addEventListener('DOMContentLoaded', async () => {
  const UI = window.RedSolidariaUI;
  const { pageUrl } = window.RedSolidariaConfig;
  const { obtenerDonaciones } = window.RedSolidariaAPI;

  UI.initPage('inicio');

  // Las tarjetas de categoría abren el catálogo ya filtrado.
  document.querySelectorAll('[data-category]').forEach((link) => {
    link.href = `${pageUrl('donaciones')}?tipo=${encodeURIComponent(link.getAttribute('data-category'))}`;
  });

  // Donaciones disponibles más recientes
  const grid = document.getElementById('recientesGrid');
  const colClass = 'col-12 col-md-6 col-lg-4';
  grid.innerHTML = UI.renderCardSkeletons(3, colClass);

  try {
    const { data = [] } = await obtenerDonaciones({ solo_disponibles: '1' });
    const recientes = data
      .slice()
      .sort((a, b) => String(b.fecha_registro || '').localeCompare(String(a.fecha_registro || '')) || b.id - a.id)
      .slice(0, 3);

    if (!recientes.length) {
      grid.innerHTML = `
        <div class="col-12"><div class="rs-card rs-empty-state">
          <i class="bi bi-inbox"></i>
          <p class="mb-0">Aún no hay donaciones disponibles. ¡Sé la primera persona en donar!</p>
        </div></div>`;
      return;
    }

    grid.innerHTML = recientes
      .map((item, i) => `<div class="${colClass}">${UI.renderDonationCard(item, { index: i, actions: false })}</div>`)
      .join('');
  } catch (error) {
    grid.innerHTML = `<div class="col-12"><div class="alert alert-warning">${UI.escapeHtml(error.message)}</div></div>`;
  }
});
