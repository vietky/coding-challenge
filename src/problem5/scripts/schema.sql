-- Database schema for Product CRUD API
-- This file serves as a reference for the database structure

CREATE DATABASE IF NOT EXISTS product_db;
USE product_db;

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('active', 'inactive', 'deleted') NOT NULL DEFAULT 'active',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for better performance
    INDEX idx_status (status),
    INDEX idx_name (name),
    INDEX idx_created_at (createdAt)
);

-- Insert sample data
INSERT INTO products (name, description, status) VALUES
('Sample Product 1', 'This is a sample product for testing', 'active'),
('Sample Product 2', 'Another sample product for testing', 'active'),
('Inactive Product', 'This product is inactive', 'inactive');