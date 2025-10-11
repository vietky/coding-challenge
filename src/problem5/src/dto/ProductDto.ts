/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       required:
 *         - id
 *         - name
 *         - description
 *         - status
 *         - createdAt
 *         - updatedAt
 *       properties:
 *         id:
 *           type: integer
 *           description: Product ID (auto-generated)
 *           example: 1
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *           description: Product name
 *           example: Laptop
 *         description:
 *           type: string
 *           minLength: 1
 *           description: Product description
 *           example: High-performance laptop for professionals
 *         status:
 *           type: string
 *           enum: [active, inactive, deleted]
 *           description: Product status
 *           example: active
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Creation timestamp
 *           example: 2025-10-11T10:30:00.000Z
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 *           example: 2025-10-11T10:30:00.000Z
 *     CreateProductRequest:
 *       type: object
 *       required:
 *         - name
 *         - description
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *           description: Product name
 *           example: Laptop
 *         description:
 *           type: string
 *           minLength: 1
 *           description: Product description
 *           example: High-performance laptop for professionals
 *         status:
 *           type: string
 *           enum: [active, inactive]
 *           description: Product status (optional, defaults to active)
 *           example: active
 *     UpdateProductRequest:
 *       type: object
 *       minProperties: 1
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *           description: Product name
 *           example: Updated Laptop
 *         description:
 *           type: string
 *           minLength: 1
 *           description: Product description
 *           example: Updated description
 *         status:
 *           type: string
 *           enum: [active, inactive, deleted]
 *           description: Product status
 *           example: inactive
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           $ref: '#/components/schemas/Product'
 *         message:
 *           type: string
 *           example: Operation completed successfully
 *     ProductListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Product'
 *         message:
 *           type: string
 *           example: Products retrieved successfully
 *         pagination:
 *           type: object
 *           properties:
 *             page:
 *               type: integer
 *               example: 1
 *             limit:
 *               type: integer
 *               example: 10
 *             total:
 *               type: integer
 *               example: 50
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Error message describing what went wrong
 *     ValidationError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: 'Validation error: "name" is required'
 */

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