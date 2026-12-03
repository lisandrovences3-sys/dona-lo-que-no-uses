/**
 * Configuración de rutas del cliente para funcionar tanto con URLs limpias (.htaccess)
 * como accediendo directamente a /frontend/*.html en XAMPP.
 */
window.RedSolidariaConfig = (function () {
  const pathname = window.location.pathname;
  const isDirectFrontend = pathname.includes('/frontend/');

  let projectBase = '';
  if (isDirectFrontend) {
    projectBase = pathname.slice(0, pathname.indexOf('/frontend/'));
  } else {
    // Remueve el último segmento (/inicio, /donar, /donaciones, /seguimiento o /)
    projectBase = pathname.replace(/\/(inicio|donar|donaciones|seguimiento)(\.html)?\/?$/i, '');
    projectBase = projectBase.replace(/\/index\.(html|php)\/?$/i, '');
    projectBase = projectBase.replace(/\/$/, '');
  }

  function pageUrl(pageName) {
    if (isDirectFrontend) {
      return `${projectBase}/frontend/${pageName}.html`;
    }
    return `${projectBase}/${pageName}`;
  }

  // La API corre en el servidor Node (npm start, puerto 3000). Si la página se sirve
  // desde ese mismo servidor se usa una ruta relativa; si se abre desde Apache
  // (http://localhost/proyecto/...) se apunta al servidor Node directamente.
  const API_PORT = '3000';
  const apiBase =
    window.location.port === API_PORT
      ? '/api'
      : `${window.location.protocol}//${window.location.hostname || 'localhost'}:${API_PORT}/api`;

  function apiUrl(route, queryParams = {}) {
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });
    const query = params.toString();
    return `${apiBase}/${route.replace(/^\/+/, '')}${query ? `?${query}` : ''}`;
  }

  function imageForCategory(tipoPrenda) {
    const normalized = (tipoPrenda || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const imgBase = isDirectFrontend ? 'img' : `${projectBase}/frontend/img`;

    if (normalized.includes('playera') || normalized.includes('camisa')) {
      return `${imgBase}/playeras.jpg`;
    }
    if (normalized.includes('chamarra') || normalized.includes('abrigo') || normalized.includes('saco')) {
      return `${imgBase}/chamarras.jpg`;
    }
    if (normalized.includes('sueter') || normalized.includes('sudadera')) {
      return `${imgBase}/sueteres.jpg`;
    }
    if (normalized.includes('pantalon') || normalized.includes('jeans')) {
      return `${imgBase}/pantalones.jpg`;
    }
    return `${imgBase}/ropa-general.jpg`;
  }

  return {
    projectBase,
    isDirectFrontend,
    pageUrl,
    apiUrl,
    imageForCategory,
  };
})();
