import { Op } from 'sequelize';
import { IProductRepository } from './IProductRepository';
import { ProductData, ProductFilter, CreateProductRequest, UpdateProductRequest } from '../dto/ProductDto';
import Product from '../models/Product';

export class ProductRepository implements IProductRepository {
  async create(productData: CreateProductRequest): Promise<ProductData> {
    const product = await Product.create({
      name: productData.name,
      description: productData.description,
      status: productData.status || 'active'
    });

    return this.mapToProductData(product);
  }

  async findAll(filter: ProductFilter): Promise<ProductData[]> {
    const whereClause: any = {};
    const orderClause: any = [];

    // Apply filters
    if (filter.name) {
      whereClause.name = { [Op.like]: `%${filter.name}%` };
    }

    if (filter.status) {
      whereClause.status = filter.status;
    } else {
      // By default, exclude deleted products
      whereClause.status = { [Op.ne]: 'deleted' };
    }

    // Apply sorting
    if (filter.sortBy) {
      const direction = filter.sortOrder === 'desc' ? 'DESC' : 'ASC';
      orderClause.push([filter.sortBy, direction]);
    } else {
      // Default sort by createdAt DESC
      orderClause.push(['createdAt', 'DESC']);
    }

    // Apply pagination
    const limit = filter.limit && filter.limit > 0 ? Math.min(filter.limit, 100) : 10; // Max 100 items per page
    const offset = filter.page && filter.page > 0 ? (filter.page - 1) * limit : 0;

    const products = await Product.findAll({
      where: whereClause,
      order: orderClause,
      limit,
      offset
    });

    return products.map(product => this.mapToProductData(product));
  }

  async findById(id: number): Promise<ProductData | null> {
    const product = await Product.findByPk(id);
    
    if (!product) {
      return null;
    }

    return this.mapToProductData(product);
  }

  async update(id: number, updateData: UpdateProductRequest): Promise<ProductData | null> {
    const product = await Product.findByPk(id);
    
    if (!product) {
      return null;
    }

    // Update only provided fields
    if (updateData.name !== undefined) {
      product.name = updateData.name;
    }
    if (updateData.description !== undefined) {
      product.description = updateData.description;
    }
    if (updateData.status !== undefined) {
      product.status = updateData.status;
    }

    await product.save();
    return this.mapToProductData(product);
  }

  async delete(id: number): Promise<boolean> {
    const product = await Product.findByPk(id);
    
    if (!product) {
      return false;
    }

    // Soft delete by setting status to 'deleted'
    product.status = 'deleted';
    await product.save();
    
    return true;
  }

  private mapToProductData(product: Product): ProductData {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
      status: product.status
    };
  }
}