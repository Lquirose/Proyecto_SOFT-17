// Configuración propia de la parte C (compra y administración). No modifica config/environment.js.
const compra = require('../data/compra.json');

module.exports = {
  // Clave con la que el frontend guarda la sesión (frontend/src/api/client.js)
  sessionKey: 'dcApiSessionV1',
  // Clave del carrito de invitado (frontend/src/stores/cart.js)
  guestCartKey: 'dcGuestCartV2',
  routes: { cart: '/carrito', account: '/mi-cuenta', login: '/login', admin: '/admin' },
  // Administrador creado por `npm run seed` (se puede sobrescribir por variables de entorno)
  admin: {
    correo: process.env.E2E_ADMIN_EMAIL || compra.admin.correo,
    password: process.env.E2E_ADMIN_PASSWORD || compra.admin.password,
  },
};
