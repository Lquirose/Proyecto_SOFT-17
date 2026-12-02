const { test } = require('../../fixtures/compra');
const { capturar } = require('../../utils/evidencia');
const { api } = require('../../utils/apiClient');
const data = require('../../data/compra.json');

test.describe('Compra - Historial de pedidos en /mi-cuenta', () => {
  test('C2 - El pedido aparece en "Mis Pedidos" @positivo', async ({
    page,
    ordersPage,
    customerSession,
  }) => {
    // Precondición por API: un pedido ya realizado por el cliente
    await api.addToCart(customerSession.token, data.productoPedido.id, 1);
    await api.createOrder(customerSession.token, data.entrega);

    await ordersPage.goto();
    await ordersPage.expectOrderListed({
      productName: data.productoPedido.nombre,
      cantidad: 1,
      estado: data.productoPedido.estadoInicial,
    });

    await capturar(page, 'C2-pedido-en-mis-pedidos');

    // Persistencia: tras recargar el pedido sigue en el historial
    await ordersPage.reload();
    await ordersPage.expectOrderListed({
      productName: data.productoPedido.nombre,
      cantidad: 1,
      estado: data.productoPedido.estadoInicial,
    });
  });
});
