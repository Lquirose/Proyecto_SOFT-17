const env = require('../config/environment');
const { step } = require('./logger');

/** Llamada JSON a la API del backend. Lanza un error con contexto si responde con status >= 400. */
async function call(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${env.apiURL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`API ${method} ${path} respondió ${response.status}: ${data?.error || text}`);
  }
  return data;
}

/**
 * Precondiciones por API: preparan el estado (usuario, carrito, pedido) sin pasar por
 * las pantallas de otros módulos, para que cada prueba sea independiente.
 */
const api = {
  async registerCustomer(user) {
    return step(`[API] Registrar cliente ${user.correo}`, async () => {
      const { user: created, token } = await call('/auth/register', {
        method: 'POST',
        body: { nombre: user.nombre, correo: user.correo, password: user.password },
      });
      return { user: created, token };
    });
  },

  async login(correo, password) {
    return step(`[API] Iniciar sesión como ${correo}`, async () => {
      try {
        const { user, token } = await call('/auth/login', { method: 'POST', body: { correo, password } });
        return { user, token };
      } catch (error) {
        throw new Error(
          `${error.message}. ¿Se ejecutó "npm run seed" sobre la base de pruebas (${env.mongoURI})?`,
        );
      }
    });
  },

  async addToCart(token, productId, cantidad = 1) {
    return step(`[API] Agregar producto ${productId} al carrito (x${cantidad})`, () =>
      call('/cart/items', { method: 'POST', token, body: { productId, cantidad } }),
    );
  },

  async createOrder(token, entrega) {
    return step('[API] Crear pedido', async () => (await call('/orders', { method: 'POST', token, body: entrega })).data);
  },

  async ordersOf(token, userId) {
    return (await call(`/orders/user/${userId}`, { token })).data;
  },

  async findProductsByName(name) {
    return (await call(`/products?search=${encodeURIComponent(name)}`)).data;
  },

  async deleteProduct(token, mongoId) {
    return step(`[API] Eliminar producto ${mongoId}`, () => call(`/products/${mongoId}`, { method: 'DELETE', token }));
  },
};

module.exports = { api };
