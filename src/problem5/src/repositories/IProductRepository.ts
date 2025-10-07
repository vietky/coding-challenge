import { ProductData, ProductFilter, CreateProductRequest, UpdateProductRequest } from '../dto/ProductDto';

export interface IProductRepository {
  create(product: CreateProductRequest): Promise<ProductData>;
  findAll(filter: ProductFilter): Promise<ProductData[]>;
  findById(id: number): Promise<ProductData | null>;
  update(id: number, product: UpdateProductRequest): Promise<ProductData | null>;
  delete(id: number): Promise<boolean>;
}