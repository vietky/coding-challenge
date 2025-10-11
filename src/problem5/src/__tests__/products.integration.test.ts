import request from 'supertest';
import App from '../app';
import sequelize from '../config/database';
import { Application } from 'express';

describe('Product API Integration Tests', () => {
  let app: Application;
  let createdProductId: number;

  beforeAll(async () => {
    // Initialize the app
    const appInstance = new App();
    app = appInstance.app;

    // Wait for database connection
    await sequelize.authenticate();
    await sequelize.sync({ force: true }); // Reset database for testing
  });

  afterAll(async () => {
    // Clean up database connection
    await sequelize.close();
  });

  describe('POST /api/products', () => {
    it('should create a new product with valid data', async () => {
      const productData = {
        name: 'Test Product',
        description: 'This is a test product description',
        status: 'active'
      };

      const response = await request(app)
        .post('/api/products')
        .send(productData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe(productData.name);
      expect(response.body.data.description).toBe(productData.description);
      expect(response.body.data.status).toBe(productData.status);
      expect(response.body.message).toBe('Product created successfully');

      // Store the ID for later tests
      createdProductId = response.body.data.id;
    });

    it('should create a product without status (default to active)', async () => {
      const productData = {
        name: 'Product Without Status',
        description: 'Testing default status'
      };

      const response = await request(app)
        .post('/api/products')
        .send(productData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBeDefined();
    });

    it('should fail to create product with missing name', async () => {
      const productData = {
        description: 'Product without name'
      };

      const response = await request(app)
        .post('/api/products')
        .send(productData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation error');
    });

    it('should fail to create product with missing description', async () => {
      const productData = {
        name: 'Product Without Description'
      };

      const response = await request(app)
        .post('/api/products')
        .send(productData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation error');
    });

    it('should fail to create product with invalid status', async () => {
      const productData = {
        name: 'Invalid Status Product',
        description: 'Testing invalid status',
        status: 'invalid_status'
      };

      const response = await request(app)
        .post('/api/products')
        .send(productData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation error');
    });

    it('should fail to create product with empty name', async () => {
      const productData = {
        name: '',
        description: 'Product with empty name'
      };

      const response = await request(app)
        .post('/api/products')
        .send(productData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/products', () => {
    beforeAll(async () => {
      // Create multiple test products
      const products = [
        { name: 'Product A', description: 'Description A', status: 'active' },
        { name: 'Product B', description: 'Description B', status: 'inactive' },
        { name: 'Product C', description: 'Description C', status: 'active' },
        { name: 'Search Test Product', description: 'Special product', status: 'active' }
      ];

      for (const product of products) {
        await request(app).post('/api/products').send(product);
      }
    });

    it('should retrieve all products', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.message).toBe('Products retrieved successfully');
      expect(response.body.pagination).toBeDefined();
    });

    it('should filter products by name', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ name: 'Search Test' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      response.body.data.forEach((product: any) => {
        expect(product.name).toContain('Search Test');
      });
    });

    it('should filter products by status (active)', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ status: 'active' })
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach((product: any) => {
        expect(product.status).toBe('active');
      });
    });

    it('should filter products by status (inactive)', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ status: 'inactive' })
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach((product: any) => {
        expect(product.status).toBe('inactive');
      });
    });

    it('should sort products by name in ascending order', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ sortBy: 'name', sortOrder: 'asc' })
        .expect(200);

      expect(response.body.success).toBe(true);
      const names = response.body.data.map((p: any) => p.name);
      const sortedNames = [...names].sort();
      expect(names).toEqual(sortedNames);
    });

    it('should sort products by name in descending order', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ sortBy: 'name', sortOrder: 'desc' })
        .expect(200);

      expect(response.body.success).toBe(true);
      const names = response.body.data.map((p: any) => p.name);
      const sortedNames = [...names].sort().reverse();
      expect(names).toEqual(sortedNames);
    });

    it('should paginate products with page and limit', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ page: 1, limit: 2 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
    });

    it('should handle multiple filters together', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ 
          status: 'active',
          sortBy: 'name',
          sortOrder: 'asc',
          limit: 5
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach((product: any) => {
        expect(product.status).toBe('active');
      });
    });

    it('should fail with invalid status filter', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ status: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation error');
    });

    it('should fail with invalid sortBy parameter', async () => {
      const response = await request(app)
        .get('/api/products')
        .query({ sortBy: 'invalid_field' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should retrieve a product by valid ID', async () => {
      const response = await request(app)
        .get(`/api/products/${createdProductId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(createdProductId);
      expect(response.body.data).toHaveProperty('name');
      expect(response.body.data).toHaveProperty('description');
      expect(response.body.data).toHaveProperty('status');
      expect(response.body.message).toBe('Product retrieved successfully');
    });

    it('should return 404 for non-existent product ID', async () => {
      const response = await request(app)
        .get('/api/products/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Product not found');
    });

    it('should handle invalid product ID format', async () => {
      const response = await request(app)
        .get('/api/products/invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should handle negative product ID', async () => {
      const response = await request(app)
        .get('/api/products/-1')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid product ID');
    });

    it('should handle zero product ID', async () => {
      const response = await request(app)
        .get('/api/products/0')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid product ID');
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update product name', async () => {
      const updateData = {
        name: 'Updated Product Name'
      };

      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.message).toBe('Product updated successfully');
    });

    it('should update product description', async () => {
      const updateData = {
        description: 'Updated description'
      };

      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe(updateData.description);
    });

    it('should update product status', async () => {
      const updateData = {
        status: 'inactive'
      };

      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe(updateData.status);
    });

    it('should update multiple fields at once', async () => {
      const updateData = {
        name: 'Fully Updated Product',
        description: 'Fully updated description',
        status: 'active'
      };

      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.description).toBe(updateData.description);
      expect(response.body.data.status).toBe(updateData.status);
    });

    it('should return 404 for non-existent product', async () => {
      const updateData = {
        name: 'Updated Name'
      };

      const response = await request(app)
        .put('/api/products/99999')
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Product not found');
    });

    it('should fail with empty update data', async () => {
      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Validation error');
    });

    it('should fail with invalid status value', async () => {
      const updateData = {
        status: 'invalid_status'
      };

      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with empty name', async () => {
      const updateData = {
        name: ''
      };

      const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with invalid product ID', async () => {
      const updateData = {
        name: 'Updated Name'
      };

      const response = await request(app)
        .put('/api/products/invalid')
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/products/:id', () => {
    let productToDelete: number;

    beforeEach(async () => {
      // Create a product to delete
      const response = await request(app)
        .post('/api/products')
        .send({
          name: 'Product to Delete',
          description: 'This will be deleted'
        });
      productToDelete = response.body.data.id;
    });

    it('should soft delete a product', async () => {
      const response = await request(app)
        .delete(`/api/products/${productToDelete}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Product deleted successfully');

      // Verify the product is marked as deleted
      const checkResponse = await request(app)
        .get(`/api/products/${productToDelete}`)
        .expect(200);

      expect(checkResponse.body.data.status).toBe('deleted');
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .delete('/api/products/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Product not found');
    });

    it('should handle invalid product ID', async () => {
      const response = await request(app)
        .delete('/api/products/invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should handle negative product ID', async () => {
      const response = await request(app)
        .delete('/api/products/-1')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid product ID');
    });

    it('should be idempotent - deleting already deleted product', async () => {
      // First deletion
      await request(app)
        .delete(`/api/products/${productToDelete}`)
        .expect(200);

      // Second deletion - should still work (soft delete)
      const response = await request(app)
        .delete(`/api/products/${productToDelete}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle very long product names (within limit)', async () => {
      const longName = 'A'.repeat(255);
      const response = await request(app)
        .post('/api/products')
        .send({
          name: longName,
          description: 'Testing max length name'
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(longName);
    });

    it('should reject product names exceeding max length', async () => {
      const tooLongName = 'A'.repeat(256);
      const response = await request(app)
        .post('/api/products')
        .send({
          name: tooLongName,
          description: 'Testing name too long'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should handle special characters in product name', async () => {
      const specialName = 'Product @#$% & Special chars!';
      const response = await request(app)
        .post('/api/products')
        .send({
          name: specialName,
          description: 'Testing special characters'
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(specialName);
    });

    it('should handle unicode characters in product name', async () => {
      const unicodeName = '产品测试 🎉';
      const response = await request(app)
        .post('/api/products')
        .send({
          name: unicodeName,
          description: 'Testing unicode'
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(unicodeName);
    });

    it('should handle concurrent product creation', async () => {
      const requests = Array.from({ length: 5 }, (_, i) => 
        request(app)
          .post('/api/products')
          .send({
            name: `Concurrent Product ${i}`,
            description: `Concurrent test ${i}`
          })
      );

      const responses = await Promise.all(requests);
      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
      });
    });
  });

  describe('Health and Root Endpoints', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });

    it('should return API documentation at root', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body.message).toBe('Product CRUD API');
      expect(response.body.version).toBe('1.0.0');
      expect(response.body.endpoints).toBeDefined();
    });

    it('should return 404 for non-existent endpoint', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Endpoint not found');
    });
  });
});

