const authData = require('../data/auth.json');

/** Correo único por ejecución, para que el registro no choque con usuarios existentes. */
function uniqueEmail(prefix = 'e2e') {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${Date.now()}_${rand}@test.com`;
}

/** Usuario válido con los datos base del JSON y un correo único. */
function buildUser(overrides = {}) {
  return {
    nombre: authData.usuarioBase.nombre,
    correo: uniqueEmail(),
    password: authData.usuarioBase.password,
    ...overrides,
  };
}

/**
 * Resuelve los marcadores de los JSON:
 *  {unico}      -> correo nuevo
 *  {registrado} -> correo de un usuario ya registrado
 */
function resolveEmail(value, registered) {
  if (value === '{unico}') return uniqueEmail();
  if (value === '{registrado}') {
    if (!registered) {
      throw new Error('El dato usa {registrado} pero no se proporcionó un usuario registrado');
    }
    return registered.correo;
  }
  return value;
}

module.exports = { uniqueEmail, buildUser, resolveEmail };
