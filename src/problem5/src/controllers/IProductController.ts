import { ProductData, ProductFilter, CreateProductRequest, UpdateProductRequest } from '../dto/ProductDto';

export interface IProductController {
  createProduct(product: CreateProductRequest): Promise<ProductData>;
  getProducts(filter: ProductFilter): Promise<ProductData[]>;
  getProductById(id: number): Promise<ProductData | null>;
  updateProduct(id: number, product: UpdateProductRequest): Promise<ProductData | null>;
  deleteProduct(id: number): Promise<boolean>;
}