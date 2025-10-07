export interface ProductData {
  id: number;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  status: 'active' | 'inactive' | 'deleted';
}

export interface ProductFilter {
  name?: string;
  status?: 'active' | 'inactive' | 'deleted';
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  status?: 'active' | 'inactive';
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  status?: 'active' | 'inactive' | 'deleted';
}