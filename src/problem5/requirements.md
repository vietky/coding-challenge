Develop a backend server with ExpressJS. You are required to build a set of CRUD interface that allow a user to interact with the service. You are required to use TypeScript for this task.

1. Interface functionalities:
    1. Create a resource.
    2. List resources with basic filters.
    3. Get details of a resource.
    4. Update resource details.
    5. Delete a resource.
2. You should connect your backend service with a simple database for data persistence.
3. Provide [`README.md`](http://README.md) for the configuration and the way to run application.
4. resource:
    1. id: integer (auto increment)
    2. name: string
    3. description: string
    4. createdAt: Date
    5. updatedAt: Date
    6. status: enum (active, inactive, deleted)
including database schema initialization script
5. follow SOLID principles to define interfaces/models in typescript in:
    - controllers (api handler)
        - IProductController
            - createProduct(product: ProductData): Promise<ProductData>
            - getProducts(filter: ProductFilter): Promise<ProductData[]>
            - getProductById(id: number): Promise<ProductData | null>
            - updateProduct(id: number, product: ProductData): Promise<ProductData | null>
            - deleteProduct(id: number): Promise<boolean>

    - repositories (database)
        - IProductRepository
            - create(product: ProductData): Promise<ProductData>
            - findAll(filter: ProductFilter): Promise<ProductData[]>
            - findById(id: number): Promise<ProductData | null>
            - update(id: number, product: ProductData): Promise<ProductData | null>
            - delete(id: number): Promise<boolean>
    - sequelize models:
        - Product
            - id: number
            - name: string
            - description: string
            - createdAt: Date
            - updatedAt: Date
            - status: 'active' | 'inactive' | 'deleted'
    - data transfer objects (DTOs):
        - ProductData
            - id: number
            - name: string
            - description: string
            - createdAt: Date
            - updatedAt: Date
            - status: 'active' | 'inactive' | 'deleted'
        - ProductFilter
            - name?: string
            - status?: 'active' | 'inactive' | 'deleted'
            - sortBy?: 'name' | 'createdAt' | 'updatedAt'
            - sortOrder?: 'asc' | 'desc'
            - page?: number
            - limit?: number
6. technologies:
    - expressjs
    - typescript
    - orm: sequelize
    - mysql
    - docker
    - docker-compose
7. Makefile include following commands:
    - build: build docker images
    - start-dev: run on local machine and mount current code to container
    - stop: stop the containers
    - run: run the application on production
