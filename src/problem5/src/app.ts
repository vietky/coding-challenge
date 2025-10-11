import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import sequelize from './config/database';
import { ProductRepository } from './repositories/ProductRepository';
import { ProductController } from './controllers/ProductController';
import { createProductRoutes } from './routes/productRoutes';
import initializeDatabase from './utils/initializeDatabase';
import swaggerSpec from './config/swagger';

// Load environment variables
dotenv.config();

class App {
  public app: Application;
  private productController: ProductController;

  constructor() {
    this.app = express();
    // Initialize dependencies
    const productRepository = new ProductRepository();
    this.productController = new ProductController(productRepository);
    
    this.initializeMiddleware();
    
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddleware(): void {
    // Security middleware (configured to allow Swagger UI)
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    }));
    
    // CORS middleware
    this.app.use(cors({
      origin: process.env.NODE_ENV === 'production' ? false : true,
      credentials: true
    }));
    
    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    
    // Request logging middleware
    this.app.use((req: Request, res: Response, next: NextFunction) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  private initializeRoutes(): void {
    // Swagger Documentation
    this.app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Product CRUD API Documentation'
    }));

    // Swagger JSON endpoint
    this.app.get('/api-docs.json', (req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });

    /**
     * @swagger
     * /health:
     *   get:
     *     tags: [Health]
     *     summary: Health check
     *     description: Check if the API server is running and healthy
     *     responses:
     *       200:
     *         description: Server is healthy
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 status:
     *                   type: string
     *                   example: OK
     *                 timestamp:
     *                   type: string
     *                   format: date-time
     *                   example: 2025-10-11T10:30:00.000Z
     *                 uptime:
     *                   type: number
     *                   example: 12345.67
     */
    this.app.get('/health', (req: Request, res: Response) => {
      res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });

    // API routes
    this.app.use('/api/products', createProductRoutes(this.productController));

    // Root endpoint
    this.app.get('/', (req: Request, res: Response) => {
      res.status(200).json({
        message: 'Product CRUD API',
        version: '1.0.0',
        documentation: 'http://localhost:3000/api-docs',
        endpoints: {
          health: 'GET /health',
          swagger: 'GET /api-docs',
          swaggerJson: 'GET /api-docs.json',
          products: {
            create: 'POST /api/products',
            list: 'GET /api/products',
            getById: 'GET /api/products/:id',
            update: 'PUT /api/products/:id',
            delete: 'DELETE /api/products/:id'
          }
        }
      });
    });

    // 404 handler
    this.app.use('*', (req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        message: 'Endpoint not found'
      });
    });
  }

  private initializeErrorHandling(): void {
    // Global error handler
    this.app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
      console.error('Global error handler:', error);
      
      res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    });
  }

  public async start(): Promise<void> {
    const port = process.env.PORT || 3000;
    
    try {
      // Test database connection
      await sequelize.authenticate();
      console.log('Database connection established successfully.');
      
      // Initialize database (create tables, etc.)
      await initializeDatabase();
      
      // Start the server
      this.app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
        console.log(`Health check: http://localhost:${port}/health`);
        console.log(`Swagger UI: http://localhost:${port}/api-docs`);
        console.log(`API Info: http://localhost:${port}/`);
      });
    } catch (error) {
      console.error('Failed to start the application:', error);
      process.exit(1);
    }
  }
}

export default App;