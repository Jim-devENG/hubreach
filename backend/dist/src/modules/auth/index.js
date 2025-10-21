import authController from './auth.controller.js';
const authModule = async (app) => {
    await app.register(authController, { prefix: '/auth' });
};
export default authModule;
