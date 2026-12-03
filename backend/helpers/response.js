/**
 * Utilidades para respuestas JSON, errores HTTP y limpieza de datos de entrada.
 */
const { debug } = require('../config/config');

class HttpError extends Error {
  constructor(message, status = 400, errors = undefined) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

function jsonError(res, message, status = 400, errors = undefined) {
  const body = { ok: false, message };
  if (errors && Object.keys(errors).length > 0) body.errors = errors;
  return res.status(status).json(body);
}

/** Recorta espacios y limita la longitud (contando caracteres Unicode). */
function cleanText(value, maxLength = 255) {
  const text = String(value ?? '').trim();
  const chars = Array.from(text);
  return chars.length > maxLength ? chars.slice(0, maxLength).join('') : text;
}

/** Entero válido o null (acepta números y cadenas numéricas como "5"). */
function toInt(value) {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\s*[+-]?\d+\s*$/.test(value)) return parseInt(value, 10);
  return null;
}

/** Detalle técnico solo cuando RS_DEBUG=1, para no exponer información interna. */
function debugDetail(err) {
  return debug ? { detail: err.message } : undefined;
}

module.exports = { HttpError, jsonError, cleanText, toInt, debugDetail };
