/**
 * Exécute un contrôleur Express et retourne une promesse avec le résultat.
 * @param {Function} controller - Fonction contrôleur Express
 * @param {import('express').Request} req - Requête Express
 * @returns {Promise<{statusCode: number, data?: *, redirect?: string}>}
 */
function invokeController(controller, req) {
  return new Promise((resolve, reject) => {
    const mockRes = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        resolve({ statusCode: this.statusCode, data });
      },
      redirect(url) {
        resolve({ redirect: url, statusCode: this.statusCode });
      }
    };

    controller(req, mockRes, (err) => {
      if (err) {
        reject(err);
      }
    });
  });
}

module.exports = { invokeController };
