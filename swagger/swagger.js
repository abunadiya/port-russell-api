const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Port de Plaisance Russell API',
      version: '1.0.0',
      description: 'Documentation de l\'API de gestion du Port de Plaisance Russell'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Serveur de développement'
      }
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token'
        },
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            username: { type: 'string' },
            email: { type: 'string', format: 'email' }
          }
        },
        UserInput: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            username: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6 }
          }
        },
        Catway: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            catwayNumber: { type: 'integer' },
            catwayType: { type: 'string', enum: ['long', 'short'] },
            catwayState: { type: 'string' }
          }
        },
        CatwayInput: {
          type: 'object',
          required: ['catwayNumber', 'catwayType', 'catwayState'],
          properties: {
            catwayNumber: { type: 'integer' },
            catwayType: { type: 'string', enum: ['long', 'short'] },
            catwayState: { type: 'string' }
          }
        },
        Reservation: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            catwayNumber: { type: 'integer' },
            clientName: { type: 'string' },
            boatName: { type: 'string' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' }
          }
        },
        ReservationInput: {
          type: 'object',
          required: ['clientName', 'boatName', 'startDate', 'endDate'],
          properties: {
            clientName: { type: 'string' },
            boatName: { type: 'string' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' }
          }
        },
        ReservationUpdate: {
          type: 'object',
          required: ['_id'],
          properties: {
            _id: { type: 'string' },
            clientName: { type: 'string' },
            boatName: { type: 'string' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' }
          }
        }
      }
    }
  },
  apis: ['./routes/api/*.js', './controllers/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

/**
 * Configure Swagger UI sur l'application Express.
 * @param {import('express').Application} app - Application Express
 */
function setupSwagger(app) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

module.exports = { setupSwagger, swaggerSpec };
