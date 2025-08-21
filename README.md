# Simple POS API

A comprehensive Point of Sale (POS) REST API built with Express.js, TypeScript, Prisma, and SQLite.

## Features

- **User Authentication & Authorization** - JWT-based auth with role-based access control
- **Product Management** - CRUD operations for products with categories
- **Order Management** - Complete order processing with inventory tracking
- **Inventory Control** - Automatic stock management
- **Role-based Access** - Admin and Cashier roles with different permissions
- **Database Transactions** - Ensure data consistency for critical operations
- **Input Validation** - Comprehensive request validation using Zod
- **Error Handling** - Centralized error handling with meaningful messages
- **Pagination** - Built-in pagination for all list endpoints

## Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd simple-pos
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file with your configuration.

3. **Database Setup**
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:3000`

## API Documentation

For detailed API documentation with all endpoints, request/response examples, and frontend integration guides, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

## Project Structure

```
src/
├── index.ts              # Application entry point
├── seed.ts              # Database seeding script
├── lib/                 # Utility libraries
│   ├── auth.ts          # Authentication utilities
│   └── prisma.ts        # Prisma client configuration
├── middleware/          # Express middleware
│   ├── auth.ts          # Authentication & authorization
│   └── errorHandler.ts  # Global error handling
├── routes/              # API route handlers
│   ├── auth.ts          # Authentication routes
│   ├── users.ts         # User management routes
│   ├── categories.ts    # Category management routes
│   ├── products.ts      # Product management routes
│   └── orders.ts        # Order management routes
└── schemas/             # Validation schemas
    └── validation.ts    # Zod validation schemas
```

## Database Schema

The application uses SQLite with Prisma ORM and includes the following models:

- **User** - User accounts with role-based access
- **Category** - Product categories
- **Product** - Products with inventory tracking
- **Order** - Customer orders
- **OrderItem** - Individual items within orders

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio (database GUI)
- `npm run db:seed` - Seed database with sample data

## Environment Variables

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DATABASE_URL="file:./dev.db"
```

## Default Users (After Seeding)

- **Admin User**
  - Email: `admin@pos.com`
  - Password: `admin123`
  - Role: `ADMIN`

- **Cashier User**
  - Email: `cashier@pos.com`
  - Password: `cashier123`
  - Role: `CASHIER`

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **Prisma** - Modern database ORM
- **SQLite** - Lightweight database
- **JWT** - Authentication tokens
- **Zod** - Schema validation
- **bcrypt** - Password hashing

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
