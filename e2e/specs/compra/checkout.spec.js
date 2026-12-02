const { test, expect } = require('../../fixtures/compra');
const { api } = require('../../utils/apiClient');
const { capturar } = require('../../utils/evidencia');
const compra = require('../../config/compra');
const data = require('../../data/compra.json');

test.describe('Compra - Finalizar compra desde /carrito', () => {
  test('C1 - Compra exitosa con datos de entrega @positivo', async ({
    page,
    checkoutPage,
    customerSession,
  }) => {
    await api.addToCart(customerSession.token, data.productoCompra.id, 1);

    await checkoutPage.goto();
    await checkoutPage.expectItemVisible(data.productoCompra.nombre);

    await checkoutPage.fillDelivery(data.entrega);
    await checkoutPage.finalize();
    await checkoutPage.expectConfirmDialogVisible();
    await capturar(page, 'C1-dialogo-confirmar-pedido');
    await checkoutPage.confirmOrder();

    await checkoutPage.expectToast(data.mensajes.compraExitosa);
    await checkoutPage.expectCartEmpty(data.mensajes.carritoVacioTitulo);
    await capturar(page, 'C1-compra-exitosa');

    // Persistencia: tras recargar, el carrito sigue vacío y el pedido quedó registrado en el backend
    await checkoutPage.reload();
    await checkoutPage.expectCartEmpty(data.mensajes.carritoVacioTitulo);
    const orders = await api.ordersOf(customerSession.token, customerSession.id);
    expect(orders).toHaveLength(1);
    expect(orders[0].productos[0].nombre).toContain(data.productoCompra.nombre);
    expect(orders[0].telefono).toBe(data.entrega.telefono);
  });

  test('C4 - Finalizar compra sin sesión pide iniciar sesión @negativo', async ({
    page,
    checkoutPage,
    guestCart,
  }) => {
    await checkoutPage.goto();
    await checkoutPage.expectItemVisible(guestCart.nombre);
    // Sin sesión no se muestran los campos de entrega
    await checkoutPage.expectDeliveryFieldsHidden();

    await checkoutPage.finalize();

    await checkoutPage.expectToast(data.mensajes.requiereSesion);
    await expect(page).toHaveURL(new RegExp(`${compra.routes.login}\\?redirect=`));
    await expect(page.getByRole('tab', { name: 'Iniciar Sesión' })).toHaveAttribute('aria-selected', 'true');
    await capturar(page, 'C4-checkout-sin-sesion');
  });

  for (const fila of data.checkoutInvalido) {
    test(`C5 - Checkout inválido: ${fila.caso} @negativo`, async ({
      page,
      checkoutPage,
      customerSession,
    }) => {
      await api.addToCart(customerSession.token, data.productoCheckoutInvalido.id, 1);

      await checkoutPage.goto();
      await checkoutPage.expectItemVisible(data.productoCheckoutInvalido.nombre);
      await checkoutPage.fillDelivery(fila);
      await checkoutPage.finalize();

      await checkoutPage.expectErrorBanner(data.mensajes.faltanDatosEntrega);
      await checkoutPage.expectNoConfirmDialog();
      await capturar(page, `C5-${fila.caso}`);
      // El producto sigue en el carrito y no se creó ningún pedido en el backend
      await checkoutPage.expectItemVisible(data.productoCheckoutInvalido.nombre);
      const orders = await api.ordersOf(customerSession.token, customerSession.id);
      expect(orders).toHaveLength(0);
    });
  }
});
