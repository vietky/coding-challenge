import { Request, Response } from 'express';
import { IProductController } from './IProductController';
import { IProductRepository } from '../repositories/IProductRepository';
import { ProductData, ProductFilter, CreateProductRequest, UpdateProductRequest } from '../dto/ProductDto';
import Joi from 'joi';

export class ProductController implements IProductController {
  constructor(private productRepository: IProductRepository) {}

  // Validation schemas
  private createProductSchema = Joi.object({
    name: Joi.string().min(1).max(255).required(),
    description: Joi.string().min(1).required(),
    status: Joi.string().valid('active', 'inactive').optional()
  });

  private updateProductSchema = Joi.object({
    name: Joi.string().min(1).max(255).optional(),
    description: Joi.string().min(1).optional(),
    status: Joi.string().valid('active', 'inactive', 'deleted').optional()
  }).min(1);

  private filterSchema = Joi.object({
    name: Joi.string().optional(),
    status: Joi.string().valid('active', 'inactive', 'deleted').optional(),
    sortBy: Joi.string().valid('name', 'createdAt', 'updatedAt').optional(),
    sortOrder: Joi.string().valid('asc', 'desc').optional(),
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional()
  });

  async createProduct(productData: CreateProductRequest): Promise<ProductData> {
    const { error } = this.createProductSchema.validate(productData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    return await this.productRepository.create(productData);
  }

  async getProducts(filter: ProductFilter): Promise<ProductData[]> {
    const { error } = this.filterSchema.validate(filter);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    return await this.productRepository.findAll(filter);
  }

  async getProductById(id: number): Promise<ProductData | null> {
    if (!id || id <= 0) {
      throw new Error('Invalid product ID');
    }

    return await this.productRepository.findById(id);
  }

  async updateProduct(id: number, productData: UpdateProductRequest): Promise<ProductData | null> {
    if (!id || id <= 0) {
      throw new Error('Invalid product ID');
    }

    const { error } = this.updateProductSchema.validate(productData);
    if (error) {
      throw new Error(`Validation error: ${error.details[0].message}`);
    }

    return await this.productRepository.update(id, productData);
  }

  async deleteProduct(id: number): Promise<boolean> {
    if (!id || id <= 0) {
      throw new Error('Invalid product ID');
    }

    return await this.productRepository.delete(id);
  }

  // Express route handlers
  async handleCreateProduct(req: Request, res: Response): Promise<void> {
    try {
      const product = await this.createProduct(req.body);
      res.status(201).json({
        success: true,
        data: product,
        message: 'Product created successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create product'
      });
    }
  }

  async handleGetProducts(req: Request, res: Response): Promise<void> {
    try {
      const filter: ProductFilter = {
        name: req.query.name as string,
        status: req.query.status as 'active' | 'inactive' | 'deleted',
        sortBy: req.query.sortBy as 'name' | 'createdAt' | 'updatedAt',
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined
      };

      const products = await this.getProducts(filter);
      res.status(200).json({
        success: true,
        data: products,
        message: 'Products retrieved successfully',
        pagination: {
          page: filter.page || 1,
          limit: filter.limit || 10,
          total: products.length
        }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to retrieve products'
      });
    }
  }

  async handleGetProductById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const product = await this.getProductById(id);
      
      if (!product) {
        res.status(404).json({
          success: false,
          message: 'Product not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: product,
        message: 'Product retrieved successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to retrieve product'
      });
    }
  }

  async handleUpdateProduct(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const product = await this.updateProduct(id, req.body);
      
      if (!product) {
        res.status(404).json({
          success: false,
          message: 'Product not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: product,
        message: 'Product updated successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update product'
      });
    }
  }

  async handleDeleteProduct(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const success = await this.deleteProduct(id);
      
      if (!success) {
        res.status(404).json({
          success: false,
          message: 'Product not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Product deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete product'
      });
    }
  }
}