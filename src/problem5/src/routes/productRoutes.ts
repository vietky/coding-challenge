import { Router } from 'express';
import { ProductController } from '../controllers/ProductController';

export function createProductRoutes(productController: ProductController): Router {
  const router = Router();

  // Create a new product
  router.post('/', (req, res) => productController.handleCreateProduct(req, res));

  // Get all products with optional filters
  router.get('/', (req, res) => productController.handleGetProducts(req, res));

  // Get a specific product by ID
  router.get('/:id', (req, res) => productController.handleGetProductById(req, res));

  // Update a product by ID
  router.put('/:id', (req, res) => productController.handleUpdateProduct(req, res));

  // Delete a product by ID (soft delete)
  router.delete('/:id', (req, res) => productController.handleDeleteProduct(req, res));

  return router;
}