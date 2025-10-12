# Product CRUD API

### AVAILABLE COMMANDS

- for local development:
  - `make start-dev`
  - update your codes and run `npm run dev` while you're in you're in sh shell inside product-api-dev container

- for production environment:
  - `make setup
  - `curl http://localhost:3000/health` to test if server is running
  - open `http://localhost:3000/api-docs` for swagger api-docs
- cleaning up :
  - `make stop`

- test:
  - `make test` or `npm run test` while you're in you're in sh shell inside product-api-dev container
  - test result:
  ![image](./crud_api_tests.png)
