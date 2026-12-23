# AI Supply Chain Optimizer

A full-stack supply chain management application with role-based access control, inventory tracking, supplier management, purchase order workflows, and AI-powered supply chain analysis via Groq LLaMA 3.3.

## Tech Stack

- **Backend:** Java 17+, Spring Boot 3.2.4, Spring Security (JWT), Spring Data JPA, Hibernate, MySQL 8, Flyway, Bean Validation
- **Frontend:** React 19, React Router 7, Axios
- **AI Integration:** Groq Chat Completions API (`llama-3.3-70b-versatile`)
- **Build & Tooling:** Maven Wrapper, npm, Create React App

## Features

### Role-Based Access Control
- **`ROLE_ADMIN`**: Manage inventory, suppliers, users, approve/reject purchase orders, view active config, and run AI analysis tools
- **`ROLE_INVENTORY_MANAGER`**: View and update inventory, view suppliers, and raise purchase orders
- **`ROLE_VIEWER`**: Read-only viewer landing page

### Core Modules
- Stateless JWT authentication with expiration validation and automatic logout on `401` responses
- Inventory CRUD with automatic stock status calculation (`OUT_OF_STOCK`, `LOW_STOCK` <= 10, `IN_STOCK`)
- Supplier management with ratings, active/inactive status, and validation
- Purchase order workflow where approving a pending order atomically increases inventory quantity and recalculates stock status
- User management for administrators (list, create, update role, remove)
- Centralized backend exception handling returning structured JSON error responses (`ApiErrorResponse`)
- AI Insights, Supplier Risk Scorer, and 7-Day Stockout Forecasting (requires `GROQ_API_KEY`)

## Project Structure

```text
ai-supply-chain/
├── backend/
│   └── src/main/
│       ├── java/com/supplychain/
│       │   ├── config/       # SecurityConfig, RestTemplateConfig
│       │   ├── controller/   # REST controllers
│       │   ├── dto/          # Request/response DTOs and validation rules
│       │   ├── entity/       # JPA entities
│       │   ├── exception/    # Custom exceptions and GlobalExceptionHandler
│       │   ├── filter/       # JwtAuthFilter
│       │   ├── repository/   # Spring Data JPA repositories
│       │   ├── service/      # Business logic
│       │   └── util/         # JwtUtil
│       └── resources/
│           ├── application.properties
│           └── db/migration/ # Flyway migrations (V1-V4)
└── frontend/login-frontend/
    └── src/
        ├── components/       # Layouts, Navbar, Sidebar, Modals, Toast
        ├── hooks/            # Data fetching hooks
        ├── pages/            # Admin, Manager, Viewer, and Login pages
        ├── routes/           # AppRoutes, ProtectedRoute
        ├── services/         # Shared Axios client and API modules
        └── utils/            # Currency and date formatters
```

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT token and role |

### Inventory
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/inventory` | Admin, Manager | List all parts |
| `GET` | `/api/inventory/low-stock` | Admin, Manager | List low-stock and out-of-stock parts |
| `GET` | `/api/inventory/{id}` | Admin, Manager | Get part by ID |
| `POST` | `/api/inventory` | Admin, Manager | Add a new part |
| `PUT` | `/api/inventory/{id}` | Admin, Manager | Update an existing part |
| `DELETE` | `/api/inventory/{id}` | Admin | Delete a part and its purchase orders |

### Suppliers
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/suppliers` | Admin, Manager | List all suppliers |
| `GET` | `/api/suppliers/{id}` | Admin, Manager | Get supplier by ID |
| `POST` | `/api/suppliers` | Admin | Add a new supplier |
| `PUT` | `/api/suppliers/{id}` | Admin | Update a supplier |
| `DELETE` | `/api/suppliers/{id}` | Admin | Delete a supplier along with its parts and purchase orders |

### Purchase Orders
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/purchase-orders` | Admin, Manager | List all purchase orders (newest first) |
| `GET` | `/api/purchase-orders/pending` | Admin, Manager | List pending purchase orders |
| `GET` | `/api/purchase-orders/{id}` | Admin, Manager | Get purchase order by ID |
| `POST` | `/api/purchase-orders` | Admin, Manager | Create a pending purchase order (active supplier required; server calculates total) |
| `PUT` | `/api/purchase-orders/{id}/approve` | Admin | Approve a pending order and increase part stock |
| `PUT` | `/api/purchase-orders/{id}/reject` | Admin | Reject a pending order |
| `DELETE` | `/api/purchase-orders/{id}` | Admin | Delete a purchase order |

### Admin
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/users` | Admin | List users (passwords excluded) |
| `POST` | `/api/admin/users` | Admin | Create a user account |
| `PUT` | `/api/admin/users/{id}/role` | Admin | Update a user's role |
| `DELETE` | `/api/admin/users/{id}` | Admin | Remove a user account |
| `GET` | `/api/admin/config` | Admin | View active AI, threshold, and JWT settings |

### AI Tools
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/ai/ai-insights` | Admin | Structured inventory health insights |
| `GET` | `/api/ai/risk-scorer` | Admin | Supplier and supply chain risk analysis |
| `GET` | `/api/ai/forecasting` | Admin | 7-day stockout risk and reorder forecast |

## Database Schema

- **`users`**: `id`, `email`, `password` (BCrypt), `role`
- **`suppliers`**: `id`, `name`, `email`, `phone`, `address`, `rating`, `status`
- **`parts`**: `id`, `name`, `part_code`, `category`, `quantity`, `unit_price` (`DECIMAL(12,2)`), `stock_status`, `supplier_id`
- **`purchase_orders`**: `id`, `po_number`, `part_id`, `supplier_id`, `quantity`, `total_amount` (`DECIMAL(12,2)`), `status`, `created_at`, `updated_at`

## Local Setup

### Prerequisites
- Java 17 or newer
- MySQL 8
- Node.js 18+ and npm

### 1. Database
Create the database:

```sql
CREATE DATABASE supply_chain_db;
```

Flyway runs automatically on startup and seeds initial users, suppliers, parts, and purchase orders. If you previously ran older migrations on `supply_chain_db`, drop and recreate the database before starting so the updated migrations apply cleanly.

### 2. Backend Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/supply_chain_db` | MySQL JDBC URL |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `JWT_SECRET` | dev fallback | Signing secret (minimum 32 bytes; set a strong secret in production) |
| `JWT_EXPIRATION` | `86400000` | Token lifetime in milliseconds (24h) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated allowed frontend origins |
| `GROQ_API_KEY` | *(empty)* | API key required for AI endpoints |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Groq model ID |
| `SERVER_PORT` | `8080` | Backend HTTP port |
| `SHOW_SQL` | `false` | Log Hibernate SQL statements |
| `SECURITY_LOG_LEVEL` | `INFO` | Spring Security log level |

Run the backend:

```bash
cd backend
# Windows PowerShell example:
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="replace-with-a-random-32-plus-char-secret"
$env:GROQ_API_KEY="your_groq_api_key"
.\mvnw.cmd spring-boot:run
```

### 3. Frontend

Optionally configure `REACT_APP_API_URL` (defaults to `http://localhost:8080`), then run:

```bash
cd frontend/login-frontend
npm install
npm start
```

### Seeded Admin Account
- **Email:** `admin@test.com`
- **Password:** `121166top` (stored as a BCrypt hash in `V1__create_users_table.sql`)

Use the Admin **Users** page to create or manage Inventory Manager and Viewer accounts.

## Validation & Error Handling

All API errors return a consistent JSON structure:

```json
{
  "timestamp": "2026-12-23T14:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Quantity must be at least 1",
  "path": "/api/purchase-orders",
  "fieldErrors": {
    "quantity": "Quantity must be at least 1"
  }
}
```

## Author

**Suhas Wani**
[GitHub](https://github.com/Suhaswani01)
