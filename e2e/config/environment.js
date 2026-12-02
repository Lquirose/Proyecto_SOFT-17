// Configuración centralizada de las pruebas E2E. Todo se puede sobrescribir por variables de entorno.
module.exports = {
  baseURL: process.env.E2E_BASE_URL || 'http://localhost:5173',
  apiURL: process.env.E2E_API_URL || 'http://localhost:3000/api',
  // BD separada para no ensuciar la de desarrollo con los usuarios que crean las pruebas
  mongoURI: process.env.E2E_MONGODB_URI || 'mongodb://127.0.0.1:27017/distrito-cosmetico-e2e',
  routes: {
    home: '/',
    login: '/login',
    account: '/mi-cuenta',
  },
};
