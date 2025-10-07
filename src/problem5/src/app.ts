import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import sequelize from './config/database';
import { ProductRepository } from './repositories/ProductRepository';
import { ProductController } from './controllers/ProductController';
import { createProductRoutes } from './routes/productRoutes';
import initializeDatabase from './utils/initializeDatabase';

// Load environment variables
dotenv.config();

class App {
  public app: Application;
  private productController: ProductController;

  constructor() {
    this.app = express();
    this.initializeMiddleware();
    this.initializeDependencies();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddleware(): void {
    // Security middleware
    this.app.use(helmet());
    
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

  private initializeDependencies(): void {
    // Initialize repository and controller with dependency injection
    const productRepository = new ProductRepository();
    this.productController = new ProductController(productRepository);
  }

  private initializeRoutes(): void {
    // Health check endpoint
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
        endpoints: {
          health: 'GET /health',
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
        console.log(`API Documentation: http://localhost:${port}/`);
      });
    } catch (error) {
      console.error('Failed to start the application:', error);
      process.exit(1);
    }
  }
}

export default App;