/**
 * Lógica de la pantalla Registrar donación (/donar).
 */
document.addEventListener('DOMContentLoaded', () => {
  const UI = window.RedSolidariaUI;
  const { showAlert, clearAlert, toast } = UI;
  const { crearDonacion } = window.RedSolidariaAPI;

  UI.initPage('donar');
  UI.initSteppers();

  const $ = (id) => document.getElementById(id);
  const form = $('formDonacion');
  const formCard = $('formCard');
  const successCard = $('successCard');
  const alertContainer = $('alertContainer');
  const btnGuardar = $('btnGuardar');
  const previewCard = $('previewCard');
  const descCount = $('descCount');
  const estadoGroup = $('estadoGroup');
  const estadoError = $('estadoError');
  const cantidadError = $('cantidadError');
  const stepper = form.querySelector('[data-stepper]');
  const DRAFT_KEY = 'rs-borrador-donacion';

  /* ---------------- Lectura y vista previa ---------------- */

  function leerFormulario() {
    return {
      tipo_prenda: form.tipo_prenda.value.trim(),
      talla: form.talla.value.trim(),
      cantidad: Number.parseInt(form.cantidad.value, 10),
      estado_prenda: (form.querySelector('input[name="estado_prenda"]:checked') || {}).value || '',
      descripcion: form.descripcion.value.trim(),
    };
  }

  function actualizarVistaPrevia() {
    const d = leerFormulario();
    descCount.textContent = String(form.descripcion.value.length);
    previewCard.innerHTML = UI.renderDonationCard(
      {
        id: 0,
        tipo_prenda: d.tipo_prenda || 'Tipo de prenda',
        talla: d.talla || '—',
        cantidad: Number.isInteger(d.cantidad) ? d.cantidad : 0,
        estado_prenda: d.estado_prenda || 'Estado',
        descripcion: d.descripcion,
        fecha_registro: new Date().toISOString(),
      },
      { actions: false }
    );
  }

  /* ---------------- Borrador automático (localStorage) ---------------- */

  function guardarBorrador() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(leerFormulario()));
    } catch (e) {
      /* ignorar */
    }
  }

  function restaurarBorrador() {
    let draft;
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    } catch (e) {
      draft = null;
    }
    if (!draft || (!draft.tipo_prenda && !draft.talla && !draft.descripcion)) return;
    form.tipo_prenda.value = draft.tipo_prenda || '';
    form.talla.value = draft.talla || '';
    if (Number.isInteger(draft.cantidad)) form.cantidad.value = String(draft.cantidad);
    form.descripcion.value = draft.descripcion || '';
    const radio = form.querySelector(`input[name="estado_prenda"][value="${CSS.escape(draft.estado_prenda || '')}"]`);
    if (radio) radio.checked = true;
    toast('Recuperamos tu borrador anterior.', 'info');
  }

  function borrarBorrador() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (e) {
      /* ignorar */
    }
  }

  /* ---------------- Fotos (solo vista previa local) ---------------- */

  const dropzone = $('dropzone');
  const inputFotos = $('fotos');
  const thumbs = $('thumbs');

  function mostrarFotos(files) {
    const imagenes = [...files].filter((f) => f.type.startsWith('image/')).slice(0, 3);
    thumbs.innerHTML = '';
    imagenes.forEach((file) => {
      const img = document.createElement('img');
      img.alt = file.name;
      img.src = URL.createObjectURL(file);
      img.onload = () => URL.revokeObjectURL(img.src);
      thumbs.appendChild(img);
    });
  }

  inputFotos.addEventListener('change', () => mostrarFotos(inputFotos.files));
  ['dragenter', 'dragover'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
    })
  );
  dropzone.addEventListener('drop', (e) => mostrarFotos(e.dataTransfer.files));

  /* ---------------- Validación ---------------- */

  function marcarErrores(errors) {
    form.tipo_prenda.classList.toggle('is-invalid', Boolean(errors.tipo_prenda));
    form.talla.classList.toggle('is-invalid', Boolean(errors.talla));
    stepper.classList.toggle('is-invalid', Boolean(errors.cantidad));
    cantidadError.classList.toggle('d-block', Boolean(errors.cantidad));
    estadoGroup.classList.toggle('is-invalid', Boolean(errors.estado_prenda));
    estadoError.classList.toggle('d-block', Boolean(errors.estado_prenda));
  }

  function validar(d) {
    const errors = {};
    if (!d.tipo_prenda) errors.tipo_prenda = true;
    if (!d.talla) errors.talla = true;
    if (!Number.isInteger(d.cantidad) || d.cantidad < 1 || d.cantidad > 500) errors.cantidad = true;
    if (!d.estado_prenda) errors.estado_prenda = true;
    return errors;
  }

  /* ---------------- Eventos ---------------- */

  form.addEventListener('input', () => {
    actualizarVistaPrevia();
    guardarBorrador();
  });
  form.addEventListener('change', () => {
    actualizarVistaPrevia();
    // Quitar el error de un campo en cuanto se corrige
    if (form.querySelector('.is-invalid')) marcarErrores(validar(leerFormulario()));
  });

  form.addEventListener('reset', () => {
    setTimeout(() => {
      form.cantidad.value = '1';
      thumbs.innerHTML = '';
      marcarErrores({});
      clearAlert(alertContainer);
      borrarBorrador();
      actualizarVistaPrevia();
    }, 0);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAlert(alertContainer);

    const payload = leerFormulario();
    const errors = validar(payload);
    marcarErrores(errors);

    if (Object.keys(errors).length) {
      showAlert(alertContainer, 'Por favor completa todos los campos obligatorios marcados con *.', 'danger');
      alertContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!$('confirmo').checked) {
      showAlert(alertContainer, 'Confirma que las prendas están limpias y en condiciones de volver a usarse.', 'warning');
      return;
    }

    try {
      const response = await UI.withLoading(btnGuardar, 'Guardando…', () => crearDonacion(payload));
      const id = response && response.data ? response.data.id : 0;
      $('successFolio').textContent = `RS-${String(id).padStart(6, '0')}`;

      borrarBorrador();
      form.reset();
      formCard.classList.add('d-none');
      successCard.classList.remove('d-none');
      successCard.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast('¡Donación registrada correctamente!', 'success');
    } catch (error) {
      if (error.errors) marcarErrores(error.errors);
      showAlert(alertContainer, error.message, 'danger');
    }
  });

  $('btnOtra').addEventListener('click', () => {
    successCard.classList.add('d-none');
    formCard.classList.remove('d-none');
    form.tipo_prenda.focus();
  });

  restaurarBorrador();
  actualizarVistaPrevia();
});
