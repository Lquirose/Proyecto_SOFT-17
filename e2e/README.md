# Pruebas E2E (Playwright)

Framework de pruebas End-to-End de la UI de Distrito Cosmético, con Page Object Model y datos externos (data-driven).

## Estructura

```text
playwright.config.js     # configuración: reportes, capturas, trazas y arranque de API + frontend
e2e/
|-- config/environment.js  # URLs, rutas y BD de pruebas (sobrescribibles por variables de entorno)
|-- data/                  # datos de prueba en JSON (data-driven)
|-- pages/                 # Page Objects: una clase por página (localizadores + acciones)
|-- fixtures/              # page objects y precondiciones reutilizables (usuario registrado, sesión iniciada)
|-- utils/                 # logger por pasos y generador de datos
`-- specs/                 # pruebas, agrupadas por módulo
```

- **Pages**: cada clase define sus localizadores en el constructor y expone acciones (`login`, `register`, `logout`) y verificaciones reutilizables (`expectOnLoginTab`, `expectShowsUser`). Las pruebas nunca usan selectores directamente.
- **Data-driven**: los casos negativos recorren las filas de `data/*.json`. Para agregar un caso se añade una fila, sin tocar código. Los marcadores `{unico}` y `{registrado}` se reemplazan en tiempo de ejecución por un correo nuevo o el de un usuario recién registrado.
- **Esperas**: principalmente assertions de Playwright (`expect(...).toBeVisible()`, `toHaveURL`, ...), que reintentan hasta un tiempo máximo. Solo hay dos pausas breves (300 y 450 ms) en el catálogo y el header, por el debounce de la aplicación.
- **Logs y reportes**: cada acción se registra como paso (consola y reporte HTML). Si una prueba falla se guardan captura, video y traza en `e2e/reports/`.

## Ejecución

Requiere MongoDB en `127.0.0.1:27017`. Las pruebas usan la base `distrito-cosmetico-e2e` para no mezclar datos con la de desarrollo.

```bash
npm ci
npm --prefix distrito-cosmetico-frontend ci
npx playwright install chromium

npm run test:e2e          # toda la suite (levanta API y frontend si no están corriendo)
npm run test:e2e:auth     # solo autenticación
npm run test:e2e:headed   # viendo el navegador
npm run test:e2e:report   # abre el reporte HTML
```

Si ya se tiene `npm run dev` corriendo, Playwright reutiliza esos servidores (y la base de datos configurada en `.env`).

## Casos automatizados

### Autenticación (`specs/auth`)

| ID | Caso | Tipo | Valida |
| --- | --- | --- | --- |
| A1 | Registro exitoso | Positivo | Mensaje de éxito y cambio a la pestaña "Iniciar Sesión". |
| A2 | Login exitoso | Positivo | Redirección a inicio; la sesión persiste al recargar y `/mi-cuenta` muestra nombre y correo del usuario. |
| A3 | Cierre de sesión | Positivo | Vuelve a `/login` y `/mi-cuenta` deja de ser accesible. |
| A4 | Registro con datos inválidos (4 filas) | Negativo | Campo marcado inválido, mensaje del campo visible, no se envía la petición al backend. |
| A5 | Login con credenciales incorrectas (2 filas) | Negativo | Mensaje "Correo o contraseña incorrectos" y permanece en `/login`. |
