import sequelize from '../config/database';
import Product from '../models/Product';

async function initializeDatabase(): Promise<void> {
  try {
    // Test the connection
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // Sync all models
    await sequelize.sync({ force: false });
    console.log('Database tables have been created successfully.');

    // Create some sample data (optional)
    const existingProducts = await Product.findAll();
    if (existingProducts.length === 0) {
      await Product.bulkCreate([
        {
          name: 'Sample Product 1',
          description: 'This is a sample product for testing',
          status: 'active'
        },
        {
          name: 'Sample Product 2',
          description: 'Another sample product for testing',
          status: 'active'
        },
        {
          name: 'Inactive Product',
          description: 'This product is inactive',
          status: 'inactive'
        }
      ]);
      console.log('Sample data has been created successfully.');
    }

    console.log('Database initialization completed.');
  } catch (error) {
    console.error('Unable to initialize database:', error);
    throw error;
  }
}

export default initializeDatabase;