import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Product CRUD API',
      version: '1.0.0',
      description: 'A comprehensive ExpressJS TypeScript CRUD API for Product management with MySQL and Sequelize',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      }
    ],
    tags: [
      {
        name: 'Health',
        description: 'Health check endpoints'
      },
      {
        name: 'Products',
        description: 'Product management endpoints'
      }
    ],
    components: {
      schemas: {
        // Common schemas defined here for reuse
      }
    }
  },
  // Auto-scan these files for JSDoc annotations
  apis: [
    path.join(__dirname, '../routes/*.ts'),
    path.join(__dirname, '../dto/*.ts'),
    path.join(__dirname, '../app.ts')
  ]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
