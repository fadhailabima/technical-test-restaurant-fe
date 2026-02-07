# Restaurant Management System - Frontend

> Modern Restaurant Management System Frontend built with React, Vite, and Material-UI

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Available Scripts](#available-scripts)
- [API Integration](#api-integration)
- [Role-Based Access](#role-based-access)

## 🎯 Overview

This is a comprehensive restaurant management system frontend application that provides an intuitive interface for managing orders, payments, tables, menus, and generating reports. The system supports multiple user roles (Admin, Kasir, Pelayan, Koki) with role-specific dashboards and features.

## ✨ Features

### Core Features
- **Authentication & Authorization** - Role-based access control
- **Dashboard** - Real-time statistics and analytics
- **Order Management** - Modern POS-style order interface
- **Table Management** - Visual floor plan and list views
- **Menu Management** - CRUD operations for menu items
- **Payment Processing** - Multiple payment methods support
- **Reports** - Sales reports and best-selling items

### Key Highlights
- ✅ Modern, responsive UI with Material-UI components
- ✅ Real-time order status updates
- ✅ Multi-role support (Admin, Kasir, Pelayan, Koki)
- ✅ Split-screen POS interface for order creation
- ✅ Bulk payment processing
- ✅ Receipt generation and download
- ✅ Visual table management with status indicators
- ✅ Sales analytics with period filtering

## 🛠 Tech Stack

- **Frontend Framework:** React 18.3.1
- **Build Tool:** Vite 6.0.5
- **UI Library:** Material-UI (MUI) 6.3.1
- **HTTP Client:** Axios 1.7.9
- **Routing:** React Router DOM 7.1.3
- **Notifications:** React Hot Toast 2.4.1
- **State Management:** React Context API
- **Icons:** Material-UI Icons

## 📁 Project Structure

```
restaurant-frontend/
├── public/                 # Static assets
├── src/
│   ├── assets/            # Images, fonts, etc
│   ├── components/        # Reusable React components
│   │   ├── DashboardRouter.jsx
│   │   ├── Layout.jsx
│   │   ├── MenuDialog.jsx
│   │   ├── MinimumScreenSize.jsx
│   │   ├── OrderDialog.jsx
│   │   ├── PaymentDialog.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── TableDialog.jsx
│   ├── contexts/          # React Context providers
│   │   └── AuthContext.jsx
│   ├── pages/            # Page components
│   │   ├── CashierDashboard.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Menu.jsx
│   │   ├── NewOrder.jsx
│   │   ├── Orders.jsx
│   │   ├── Payments.jsx
│   │   └── Tables.jsx
│   ├── services/         # API service layer
│   │   ├── api.js
│   │   ├── menuService.js
│   │   ├── orderService.js
│   │   ├── orderSessionService.js
│   │   ├── paymentService.js
│   │   ├── reportService.js
│   │   └── tableService.js
│   ├── utils/            # Utility functions
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   ├── helpers.js
│   │   ├── validators.js
│   │   └── index.js
│   ├── App.jsx           # Main App component
│   ├── App.css           # Global styles
│   ├── main.jsx          # Application entry point
│   └── index.css         # Base styles
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🚀 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd restaurant-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
Create a `.env` file in the root directory (optional):
```env
VITE_API_BASE_URL=http://localhost:8000/api
```

4. **Start development server**
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## ⚙️ Configuration

### API Configuration

The API base URL is configured in `src/services/api.js`. By default, it uses:
```javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
```

### Theme Configuration

Custom theme settings are in `src/App.jsx`:
```javascript
const theme = createTheme({
  palette: {
    primary: { main: "#667eea" },
    secondary: { main: "#764ba2" },
    // ... more theme settings
  },
});
```

## 📖 Usage

### Login

Access the login page and use the following credentials based on your role:
- **Admin:** Full system access
- **Kasir:** Payment and order management
- **Pelayan:** Order creation and table management
- **Koki:** Kitchen order management

### Creating Orders

1. Navigate to Orders page
2. Click "Buat Pesanan" (Create Order)
3. Select table and enter customer name
4. Browse menu items by category
5. Add items to order
6. Click "Kirim ke Dapur" (Send to Kitchen)

### Processing Payments

1. Navigate to Payments page
2. Select a session with unpaid orders
3. Choose payment method
4. For cash: Enter amount (can be more for change calculation)
5. For non-cash: Amount is auto-filled
6. Submit payment

### Managing Tables

1. Navigate to Tables page
2. Toggle between Floor Plan and List view
3. Visual status indicators (Available, Occupied, Reserved)
4. Click on table to view details or modify

## 📜 Available Scripts

```bash
# Development
npm run dev          # Start dev server

# Build
npm run build        # Build for production

# Preview
npm run preview      # Preview production build

# Lint
npm run lint         # Run ESLint
```

## 🔌 API Integration

### Service Layer

All API calls are abstracted in service files:

**Example: Order Service**
```javascript
import { orderService } from '@/services/orderService';

// Get all orders
const orders = await orderService.getOrders({ status: 'open' });

// Create order
const newOrder = await orderService.createOrder(orderData);

// Update order status
await orderService.updateOrderStatus(orderId, 'preparing');
```

### Available Services

- `menuService` - Menu CRUD operations
- `orderService` - Order management
- `orderSessionService` - Session management
- `paymentService` - Payment processing
- `reportService` - Reports and analytics
- `tableService` - Table management

## 👥 Role-Based Access

### Admin
- Full system access
- User management
- All reports and analytics
- System configuration

### Kasir (Cashier)
- Order viewing
- Payment processing
- Sales reports
- Receipt printing

### Pelayan (Waiter)
- Order creation and editing
- Table management
- Active session monitoring
- Personal order statistics

### Koki (Chef)
- Kitchen order view
- Order status updates
- Active order monitoring

## 🎨 UI Components

### Reusable Components

- **Layout:** Main application layout with sidebar navigation
- **ProtectedRoute:** Route protection based on authentication
- **MenuDialog:** Modal for menu item creation/editing
- **OrderDialog:** Modal for order management
- **PaymentDialog:** Modal for payment processing
- **TableDialog:** Modal for table creation/editing

### Utility Functions

- **Formatters:** Currency, date, time formatting
- **Validators:** Input validation helpers
- **Helpers:** Common utility functions
- **Constants:** Application-wide constants

## 📊 Features in Detail

### Modern POS Interface
- Split-screen layout (60% menu, 40% order)
- Category-based menu browsing
- Real-time search
- Quick item selection
- Visual order summary
- Always-visible submit button

### Payment Processing
- Multiple payment methods (Cash, Card, QRIS, E-wallet)
- Automatic change calculation for cash
- Auto-fill exact amount for non-cash
- Bulk payment for multiple orders
- Receipt generation

### Dashboard Analytics
- Role-specific dashboards
- Real-time statistics
- Period-based filtering (Week, Month, Year)
- Best-selling items
- Active sessions monitoring

### Table Management
- Visual floor plan view
- List view with filters
- Status indicators with colors
- Real-time status updates
- Capacity management

## 🐛 Error Handling

The application implements comprehensive error handling:
- API error interception
- User-friendly error messages
- Toast notifications
- Form validation
- Network error recovery

## 🔒 Security

- JWT-based authentication
- Token storage in localStorage
- Automatic token refresh
- Role-based route protection
- API request authorization headers

## 📝 Code Quality

- ESLint configuration
- Consistent code formatting
- Modular component structure
- Service layer abstraction
- Utility function organization
- Constants management

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Commit with descriptive messages
5. Push and create pull request

## 📄 License

This project is private and proprietary.

## 👨‍💻 Development

For development questions or issues, please contact the development team.

---

**Built with ❤️ using React + Vite**
