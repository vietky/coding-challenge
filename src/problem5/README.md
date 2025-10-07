# Product CRUD API

A robust backend server built with ExpressJS and TypeScript that provides a complete CRUD interface for product management. This application follows SOLID principles and includes comprehensive Docker support for easy deployment.

## 🚀 Features

- **Complete CRUD Operations**: Create, Read, Update, Delete products
- **Advanced Filtering**: Search products by name, status, with sorting and pagination
- **Type Safety**: Full TypeScript implementation with strict typing
- **SOLID Principles**: Clean architecture with dependency injection
- **Database Integration**: MySQL with Sequelize ORM
- **Docker Support**: Full containerization with multi-stage builds
- **API Documentation**: Built-in endpoint documentation
- **Health Checks**: Application and database health monitoring
- **Error Handling**: Comprehensive error handling and validation

## 📋 Table of Contents

- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [API Endpoints](#api-endpoints)
- [Configuration](#configuration)
- [Development](#development)
- [Production Deployment](#production-deployment)
- [Database Schema](#database-schema)
- [Environment Variables](#environment-variables)
- [Makefile Commands](#makefile-commands)
- [Testing](#testing)

## 🏗️ Architecture

The application follows a clean architecture pattern with the following layers:

```
src/
├── controllers/        # API request handlers
├── repositories/       # Data access layer
├── models/            # Database models (Sequelize)
├── dto/               # Data Transfer Objects
├── routes/            # Express route definitions
├── config/            # Configuration files
└── utils/             # Utility functions
```

### Key Components

- **IProductController**: Interface defining API operations
- **IProductRepository**: Interface defining data operations
- **Product Model**: Sequelize model with validation
- **DTOs**: Type-safe data transfer objects
- **Dependency Injection**: Loose coupling between layers

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Make (optional, for convenience commands)

### Using Make Commands (Recommended)

```bash
# Quick setup - builds and starts the application
make setup

# For development with hot reload
make start-dev

# Stop all services
make stop
```

### Manual Docker Setup

```bash
# Build Docker images
docker-compose build

# Start production environment
docker-compose up -d mysql-db
sleep 10  # Wait for MySQL to initialize
docker-compose up -d app

# Start development environment
docker-compose up app-dev
```

### Local Development (without Docker)

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start local development (requires local MySQL)
npm run dev
```

## 📡 API Endpoints

Base URL: `http://localhost:3000`

### Product Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API documentation |
| GET | `/health` | Health check |
| POST | `/api/products` | Create a product |
| GET | `/api/products` | List products with filters |
| GET | `/api/products/:id` | Get product by ID |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product (soft delete) |

### API Examples

#### Create Product
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop Pro",
    "description": "High-performance laptop for professionals",
    "status": "active"
  }'
```

#### List Products with Filters
```bash
curl "http://localhost:3000/api/products?status=active&sortBy=createdAt&sortOrder=desc&page=1&limit=10"
```

#### Get Product by ID
```bash
curl http://localhost:3000/api/products/1
```

#### Update Product
```bash
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Laptop Pro",
    "status": "inactive"
  }'
```

#### Delete Product
```bash
curl -X DELETE http://localhost:3000/api/products/1
```

## ⚙️ Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Application Configuration
NODE_ENV=development
PORT=3000

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=product_db
DB_USER=root
DB_PASSWORD=password

# For Docker
DB_HOST_DOCKER=mysql-db
```

## 🛠️ Development

### Local Development Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Database**
   ```bash
   # Using Docker for MySQL
   docker-compose up -d mysql-db
   
   # Or install MySQL locally and create database
   mysql -u root -p -e "CREATE DATABASE product_db;"
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

### Development with Docker

```bash
# Start development environment with hot reload
make start-dev

# View logs
make logs-dev

# Stop development environment
make stop
```

## 🚀 Production Deployment

### Using Docker (Recommended)

```bash
# Build and run production environment
make run

# Or manually
docker-compose build
docker-compose up -d mysql-db
docker-compose up -d app
```

### Manual Production Setup

```bash
# Build application
npm run build

# Set production environment
export NODE_ENV=production

# Start application
npm start
```

## 🗄️ Database Schema

### Products Table

| Column | Type | Constraints |
|--------|------|-------------|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| name | VARCHAR(255) | NOT NULL |
| description | TEXT | NOT NULL |
| status | ENUM | 'active', 'inactive', 'deleted' |
| createdAt | DATETIME | NOT NULL |
| updatedAt | DATETIME | NOT NULL |

### Indexes
- `idx_status` on `status`
- `idx_name` on `name`
- `idx_created_at` on `createdAt`

## 📋 Makefile Commands

| Command | Description |
|---------|-------------|
| `make build` | Build Docker images |
| `make start-dev` | Run development environment with code mounting |
| `make stop` | Stop all containers |
| `make run` | Run production environment |
| `make setup` | Quick setup (build + run) |
| `make clean` | Clean up Docker resources |
| `make logs` | Show application logs |
| `make status` | Show container status |
| `make db-shell` | Connect to MySQL shell |
| `make help` | Show all available commands |

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run linter
npm run lint

# Fix linting issues
npm run lint:fix
```

## 📊 Health Monitoring

- **Application Health**: `GET /health`
- **Docker Health Checks**: Built-in container health monitoring
- **Database Health**: Connection status monitoring

## 🔧 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Check what's using port 3000
   lsof -i :3000
   
   # Kill the process or change PORT in .env
   ```

2. **Database connection issues**
   ```bash
   # Check if MySQL is running
   make status
   
   # View database logs
   make logs-db
   
   # Restart database
   docker-compose restart mysql-db
   ```

3. **Permission issues on macOS/Linux**
   ```bash
   # Fix Docker permissions
   sudo chown -R $USER:$USER .
   ```

## 📝 API Response Format

All API responses follow a consistent format:

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully",
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the [API documentation](http://localhost:3000/) when running
- View application logs: `make logs`
- Check health status: `make status`
