/**
 * Cliente HTTP para comunicarse con la API REST en Node.js/MySQL.
 *
 * Si el servidor no responde (sin XAMPP, archivo abierto con file:// o MySQL apagado),
 * cambia automáticamente a "modo demostración" usando los datos de js/mock.js.
 */
window.RedSolidariaAPI = (function () {
  const { apiUrl } = window.RedSolidariaConfig;

  // Se recuerda durante la pestaña para no esperar el timeout de MySQL en cada página.
  const SESSION_KEY = 'rs-demo-mode';

  function readSessionFlag() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  // Al abrir el HTML como archivo local no hay servidor: se usa el modo demo directamente.
  let demoMode = window.location.protocol === 'file:' || readSessionFlag();
  const listeners = [];

  function enableDemoMode() {
    if (demoMode) return;
    demoMode = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch (e) {
      /* ignorar */
    }
    listeners.forEach((fn) => fn());
  }

  /** Vuelve a intentar con el servidor real en la siguiente carga. */
  function resetDemoMode() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {
      /* ignorar */
    }
  }

  function onDemoMode(fn) {
    if (demoMode) fn();
    else listeners.push(fn);
  }

  function isDemoMode() {
    return demoMode;
  }

  /** Simula latencia de red para que los estados de carga se aprecien en el prototipo. */
  function mockRequest(route, options, queryParams) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(window.RedSolidariaMock.handle(route, options.method || 'GET', queryParams, options.body));
        } catch (error) {
          reject(error);
        }
      }, 350);
    });
  }

  async function request(route, options = {}, queryParams = {}) {
    if (demoMode) {
      return mockRequest(route, options, queryParams);
    }

    const fetchOptions = {
      method: options.method || 'GET',
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    };

    let response;
    let data;
    try {
      response = await fetch(apiUrl(route, queryParams), fetchOptions);
      data = await response.json();
    } catch (networkOrParseError) {
      // Sin servidor Node o respuesta no JSON: continuar con datos de demostración.
      enableDemoMode();
      return mockRequest(route, options, queryParams);
    }

    if (response.status === 503) {
      // MySQL apagado: continuar con datos de demostración.
      enableDemoMode();
      return mockRequest(route, options, queryParams);
    }

    if (!response.ok || data.ok === false) {
      const error = new Error(data.message || 'Ocurrió un error al procesar la solicitud.');
      error.errors = data.errors || {};
      error.status = response.status;
      throw error;
    }

    return data;
  }

  return {
    isDemoMode,
    onDemoMode,
    resetDemoMode,
    obtenerDonaciones(filtros = {}) {
      return request('donaciones', { method: 'GET' }, filtros);
    },
    crearDonacion(payload) {
      return request('donaciones', { method: 'POST', body: payload });
    },
    actualizarEstadoDonacion(id, estadoSeguimiento) {
      return request(`donaciones/${id}/estado`, {
        method: 'POST',
        body: { estado_seguimiento: estadoSeguimiento },
      });
    },
    crearSolicitud(payload) {
      return request('solicitudes', { method: 'POST', body: payload });
    },
  };
})();
