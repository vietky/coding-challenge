# Product CRUD API Makefile

# Variables
DOCKER_COMPOSE = docker-compose
DOCKER = docker
APP_NAME = product-api
DB_NAME = product-mysql

# Default target
.DEFAULT_GOAL := help

# Help target
.PHONY: help
help: ## Show this help message
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

# Build Docker images
.PHONY: build
build: ## Build Docker images
	@echo "Building Docker images..."
	$(DOCKER_COMPOSE) build
	@echo "Docker images built successfully!"

# Run the application in development mode with code mounting
.PHONY: start-dev
start-dev: ## Run on local machine and mount current code to container
	@echo "Starting development environment..."
	$(DOCKER_COMPOSE) up -d mysql-db
	@echo "Waiting for MySQL to be ready..."
	@sleep 10
	$(DOCKER_COMPOSE) up app-dev
	@echo "Development environment started!"

# Stop all containers
.PHONY: stop
stop: ## Stop the containers
	@echo "Stopping all containers..."
	$(DOCKER_COMPOSE) down
	@echo "All containers stopped!"

# Run the application in production mode
.PHONY: run
run: ## Run the application on production
	@echo "Starting production environment..."
	$(DOCKER_COMPOSE) up -d mysql-db
	@echo "Waiting for MySQL to be ready..."
	@sleep 10
	$(DOCKER_COMPOSE) up -d app
	@echo "Production environment started!"
	@echo "Application is running at http://localhost:3000"

# Install dependencies locally
.PHONY: install
install: ## Install npm dependencies
	@echo "Installing dependencies..."
	npm install
	@echo "Dependencies installed!"

# Run locally without Docker
.PHONY: dev-local
dev-local: ## Run development server locally (requires local MySQL)
	@echo "Starting local development server..."
	npm run dev

# Build TypeScript locally
.PHONY: build-local
build-local: ## Build TypeScript application locally
	@echo "Building TypeScript application..."
	npm run build
	@echo "Build completed!"

# Start production locally
.PHONY: start-local
start-local: build-local ## Start production server locally
	@echo "Starting production server locally..."
	npm start

# Run tests
.PHONY: test
test: ## Run tests
	@echo "Running tests..."
	npm test

# Lint code
.PHONY: lint
lint: ## Run linter
	@echo "Running linter..."
	npm run lint

# Fix linting issues
.PHONY: lint-fix
lint-fix: ## Fix linting issues
	@echo "Fixing linting issues..."
	npm run lint:fix

# Clean up
.PHONY: clean
clean: ## Clean up Docker containers, images, and volumes
	@echo "Cleaning up..."
	$(DOCKER_COMPOSE) down -v --rmi all --remove-orphans
	$(DOCKER) system prune -f
	@echo "Cleanup completed!"

# Database operations
.PHONY: db-init
db-init: ## Initialize database with schema and sample data
	@echo "Initializing database..."
	$(DOCKER_COMPOSE) exec mysql-db mysql -u root -ppassword product_db < scripts/schema.sql
	@echo "Database initialized!"

.PHONY: db-shell
db-shell: ## Connect to MySQL shell
	@echo "Connecting to MySQL shell..."
	$(DOCKER_COMPOSE) exec mysql-db mysql -u root -ppassword product_db

# Logs
.PHONY: logs
logs: ## Show application logs
	$(DOCKER_COMPOSE) logs -f app

.PHONY: logs-dev
logs-dev: ## Show development application logs
	$(DOCKER_COMPOSE) logs -f app-dev

.PHONY: logs-db
logs-db: ## Show database logs
	$(DOCKER_COMPOSE) logs -f mysql-db

# Status
.PHONY: status
status: ## Show container status
	$(DOCKER_COMPOSE) ps

# Restart services
.PHONY: restart
restart: stop run ## Restart all services

.PHONY: restart-dev
restart-dev: stop start-dev ## Restart development services

# Quick setup for new users
.PHONY: setup
setup: build run ## Quick setup: build images and start production environment
	@echo "Setup completed! Application is running at http://localhost:3000"
	@echo "API documentation: http://localhost:3000/"
	@echo "Health check: http://localhost:3000/health"