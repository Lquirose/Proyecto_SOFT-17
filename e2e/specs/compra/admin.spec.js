const { test } = require('../../fixtures/compra');
const { capturar } = require('../../utils/evidencia');
const data = require('../../data/compra.json');

test.describe('Administración - Productos en /admin', () => {
  test('C3 - El administrador crea un producto y aparece en la tabla @positivo', async ({
    page,
    adminPage,
    adminSession,
    productCleanup,
  }) => {
    const nuevo = {
      nombre: `${data.nuevoProducto.prefijoNombre} ${Date.now()}`,
      categoria: data.nuevoProducto.categoria,
      precio: data.nuevoProducto.precio,
      stock: data.nuevoProducto.stock,
      descripcion: data.nuevoProducto.descripcion,
    };
    productCleanup.push(nuevo.nombre);

    await adminPage.goto();
    await adminPage.expectLoaded();

    await adminPage.openNewProductForm();
    await adminPage.fillProductForm(nuevo);
    await capturar(page, 'C3-formulario-nuevo-producto');
    await adminPage.saveProduct();

    await adminPage.expectFormClosed();
    await adminPage.expectProductRow(nuevo);
    await capturar(page, 'C3-producto-en-tabla');

    // Persistencia: tras recargar el producto sigue en la tabla
    await adminPage.reload();
    await adminPage.expectLoaded();
    await adminPage.expectProductRow(nuevo);
  });
});
