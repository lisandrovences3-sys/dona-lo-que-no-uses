/**
 * Datos estáticos de demostración.
 *
 * Se usan automáticamente cuando la API Node.js/MySQL no está disponible, para que el
 * prototipo funcione abriendo los HTML directamente o sin XAMPP. Los cambios se
 * guardan en localStorage del navegador y se pueden reiniciar desde el banner.
 */
window.RedSolidariaMock = (function () {
  const STORAGE_KEY = 'rs-demo-db-v1';

  const DIAS = 24 * 60 * 60 * 1000;
  const hace = (dias) => new Date(Date.now() - dias * DIAS).toISOString();

  const SEED = {
    nextDonacionId: 13,
    nextSolicitudId: 5,
    donaciones: [
      { id: 1, tipo_prenda: 'Playeras', talla: 'M, L', cantidad: 12, estado_prenda: 'Buen estado', descripcion: 'Playeras de algodón en colores blanco y azul marino, limpias y listas para entregar.', estado_seguimiento: 'Disponible', fecha_registro: hace(1) },
      { id: 2, tipo_prenda: 'Chamarras', talla: 'M, G', cantidad: 5, estado_prenda: 'Como nueva', descripcion: 'Chamarras acolchadas para temporada de frío en excelente estado.', estado_seguimiento: 'Disponible', fecha_registro: hace(2) },
      { id: 3, tipo_prenda: 'Suéteres', talla: 'S, M, L', cantidad: 8, estado_prenda: 'Buen estado', descripcion: 'Suéteres tejidos de punto en tonos neutros, ideales para invierno.', estado_seguimiento: 'Disponible', fecha_registro: hace(4) },
      { id: 4, tipo_prenda: 'Chamarras', talla: 'G', cantidad: 5, estado_prenda: 'Buen estado', descripcion: 'Lote de chamarras deportivas solicitadas para brigada comunitaria.', estado_seguimiento: 'Solicitada', fecha_registro: hace(9) },
      { id: 5, tipo_prenda: 'Suéteres', talla: 'M, L', cantidad: 8, estado_prenda: 'Como nueva', descripcion: 'Suéteres abrigadores en proceso de coordinación para entrega.', estado_seguimiento: 'En proceso', fecha_registro: hace(12) },
      { id: 6, tipo_prenda: 'Pantalones', talla: 'M', cantidad: 6, estado_prenda: 'Buen estado', descripcion: 'Pantalones de mezclilla en buen estado entregados a organización local.', estado_seguimiento: 'Entregada', fecha_registro: hace(20) },
      { id: 7, tipo_prenda: 'Pantalones', talla: 'S', cantidad: 10, estado_prenda: 'Como nueva', descripcion: 'Pantalones de vestir y mezclilla, tallas juveniles, lavados y doblados.', estado_seguimiento: 'Disponible', fecha_registro: hace(0) },
      { id: 8, tipo_prenda: 'Ropa infantil', talla: 'Infantil', cantidad: 20, estado_prenda: 'Buen estado', descripcion: 'Conjuntos para niñas y niños de 2 a 6 años, incluye pijamas y playeras.', estado_seguimiento: 'Disponible', fecha_registro: hace(3) },
      { id: 9, tipo_prenda: 'Vestidos', talla: 'M', cantidad: 4, estado_prenda: 'Nueva', descripcion: 'Vestidos casuales nuevos con etiqueta, donados por tienda local.', estado_seguimiento: 'Disponible', fecha_registro: hace(5) },
      { id: 10, tipo_prenda: 'Calzado', talla: 'Unitalla', cantidad: 7, estado_prenda: 'Usada (en buen estado)', descripcion: 'Pares de tenis escolares limpios, números del 22 al 26.', estado_seguimiento: 'Disponible', fecha_registro: hace(6) },
      { id: 11, tipo_prenda: 'Accesorios', talla: 'Unitalla', cantidad: 15, estado_prenda: 'Nueva', descripcion: 'Gorros y bufandas tejidas a mano por voluntarias del colectivo.', estado_seguimiento: 'En proceso', fecha_registro: hace(8) },
      { id: 12, tipo_prenda: 'Playeras', talla: 'XL', cantidad: 9, estado_prenda: 'Buen estado', descripcion: 'Playeras deportivas de evento, una sola puesta.', estado_seguimiento: 'Entregada', fecha_registro: hace(25) },
    ],
    solicitudes: [
      { id: 1, donacion_id: 4, organizacion: 'Fundación Abrigo Morelia', cantidad_solicitada: 5, comentarios: 'Recolección programada para esta semana.', fecha_solicitud: hace(7) },
      { id: 2, donacion_id: 5, organizacion: 'Casa Hogar Esperanza', cantidad_solicitada: 8, comentarios: 'En coordinación de entrega con voluntariado.', fecha_solicitud: hace(10) },
      { id: 3, donacion_id: 6, organizacion: 'Centro Comunitario Vasco de Quiroga', cantidad_solicitada: 6, comentarios: 'Entrega confirmada y distribuida.', fecha_solicitud: hace(18) },
      { id: 4, donacion_id: 11, organizacion: 'Albergue Tata Vasco', cantidad_solicitada: 15, comentarios: '', fecha_solicitud: hace(6) },
    ],
  };

  const ORDEN_ESTADOS = ['Disponible', 'Solicitada', 'En proceso', 'Entregada'];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      /* localStorage no disponible: se usa la semilla en memoria */
    }
    return JSON.parse(JSON.stringify(SEED));
  }

  let db = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      /* ignorar */
    }
  }

  function reset() {
    db = JSON.parse(JSON.stringify(SEED));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      /* ignorar */
    }
  }

  function fail(message, status, errors) {
    const error = new Error(message);
    error.status = status;
    error.errors = errors || {};
    return error;
  }

  function ultimaSolicitud(donacionId) {
    return db.solicitudes
      .filter((s) => s.donacion_id === donacionId)
      .sort((a, b) => b.fecha_solicitud.localeCompare(a.fecha_solicitud) || b.id - a.id)[0];
  }

  function resumen() {
    const contar = (estado) => db.donaciones.filter((d) => d.estado_seguimiento === estado).length;
    return {
      total_registros: db.donaciones.length,
      total_prendas: db.donaciones.reduce((acc, d) => acc + d.cantidad, 0),
      disponibles: contar('Disponible'),
      solicitadas: contar('Solicitada'),
      en_proceso: contar('En proceso'),
      entregadas: contar('Entregada'),
    };
  }

  function coincideTalla(talla, filtro) {
    if (!filtro || filtro === 'Todas') return true;
    return talla === filtro || talla.split(',').map((t) => t.trim()).includes(filtro);
  }

  function listarDonaciones(q = {}) {
    let items = db.donaciones.slice();

    if (q.solo_disponibles === '1') {
      items = items.filter((d) => d.estado_seguimiento === 'Disponible' && d.cantidad > 0);
    } else if (q.estado && q.estado !== 'Todos') {
      items = items.filter((d) => d.estado_seguimiento === q.estado);
    }
    if (q.tipo_prenda && q.tipo_prenda !== 'Todas') {
      items = items.filter((d) => d.tipo_prenda === q.tipo_prenda);
    }
    items = items.filter((d) => coincideTalla(d.talla, q.talla));

    items.sort(
      (a, b) => ORDEN_ESTADOS.indexOf(a.estado_seguimiento) - ORDEN_ESTADOS.indexOf(b.estado_seguimiento) || a.id - b.id
    );

    const data = items.map((d) => {
      const s = ultimaSolicitud(d.id);
      return {
        ...d,
        fecha_actualizacion: d.fecha_actualizacion || d.fecha_registro,
        ultima_organizacion: s ? s.organizacion : null,
        ultima_fecha_solicitud: s ? s.fecha_solicitud : null,
      };
    });

    return { ok: true, data, resumen: resumen() };
  }

  function crearDonacion(body) {
    const errors = {};
    const cantidad = Number.parseInt(body.cantidad, 10);
    if (!body.tipo_prenda) errors.tipo_prenda = 'Selecciona el tipo de prenda.';
    if (!body.talla) errors.talla = 'Selecciona la talla.';
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 500) errors.cantidad = 'Ingresa una cantidad válida entre 1 y 500.';
    if (!body.estado_prenda) errors.estado_prenda = 'Selecciona el estado de la prenda.';
    if (Object.keys(errors).length) {
      throw fail('Por favor revisa los campos obligatorios del formulario.', 422, errors);
    }

    const nueva = {
      id: db.nextDonacionId++,
      tipo_prenda: body.tipo_prenda,
      talla: body.talla,
      cantidad,
      estado_prenda: body.estado_prenda,
      descripcion: body.descripcion || null,
      estado_seguimiento: 'Disponible',
      fecha_registro: new Date().toISOString(),
    };
    db.donaciones.push(nueva);
    save();
    return { ok: true, message: 'Donación registrada correctamente.', data: nueva };
  }

  function actualizarEstado(id, body) {
    const donacion = db.donaciones.find((d) => d.id === id);
    if (!donacion) throw fail('Donación no encontrada.', 404);
    if (!ORDEN_ESTADOS.includes(body.estado_seguimiento)) throw fail('Estado de seguimiento no válido.', 422);
    donacion.estado_seguimiento = body.estado_seguimiento;
    donacion.fecha_actualizacion = new Date().toISOString();
    save();
    return { ok: true, message: 'Estado actualizado correctamente.', data: donacion };
  }

  function crearSolicitud(body) {
    const donacion = db.donaciones.find((d) => d.id === Number(body.donacion_id));
    if (!donacion) throw fail('La donación seleccionada no existe.', 404);
    if (donacion.estado_seguimiento !== 'Disponible') throw fail('Esta donación ya no se encuentra disponible para solicitar.', 409);
    if (!body.organizacion) throw fail('Indica el nombre de la organización receptora.', 422, { organizacion: 'Requerido' });

    const cantidad = Number.parseInt(body.cantidad_solicitada, 10);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > donacion.cantidad) {
      throw fail(`La cantidad solicitada debe estar entre 1 y ${donacion.cantidad}.`, 422, { cantidad_solicitada: 'Fuera de rango' });
    }

    let targetId = donacion.id;
    if (cantidad === donacion.cantidad) {
      donacion.estado_seguimiento = 'Solicitada';
    } else {
      donacion.cantidad -= cantidad;
      const lote = { ...donacion, id: db.nextDonacionId++, cantidad, estado_seguimiento: 'Solicitada', fecha_registro: new Date().toISOString() };
      db.donaciones.push(lote);
      targetId = lote.id;
    }

    const solicitud = {
      id: db.nextSolicitudId++,
      donacion_id: targetId,
      organizacion: body.organizacion,
      cantidad_solicitada: cantidad,
      comentarios: body.comentarios || '',
      fecha_solicitud: new Date().toISOString(),
    };
    db.solicitudes.push(solicitud);
    save();
    return { ok: true, message: 'Solicitud registrada correctamente.', data: solicitud };
  }

  /**
   * Emula el enrutador de backend/routes/api.js.
   */
  function handle(route, method, query, body) {
    const segments = route.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);

    if (segments[0] === 'donaciones' && segments.length === 1) {
      if (method === 'GET') return listarDonaciones(query);
      if (method === 'POST') return crearDonacion(body || {});
    }
    if (segments[0] === 'donaciones' && segments.length === 3 && segments[2] === 'estado') {
      return actualizarEstado(Number.parseInt(segments[1], 10), body || {});
    }
    if (segments[0] === 'solicitudes' && segments.length === 1) {
      if (method === 'GET') return { ok: true, data: db.solicitudes.slice() };
      if (method === 'POST') return crearSolicitud(body || {});
    }
    throw fail('Ruta de API no encontrada.', 404);
  }

  return { handle, reset };
})();
