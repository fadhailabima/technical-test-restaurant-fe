# Restaurant Management System - Frontend

A modern, full-featured restaurant management system frontend built with React, Vite, and Material-UI. This application provides a comprehensive solution for managing restaurant operations including orders, payments, table management, and real-time analytics.

---

## 🎯 Project Overview

This frontend application is developed as part of a technical assessment, demonstrating proficiency in modern web development practices, clean architecture, and user-centric design. The system supports multiple user roles (Admin, Kasir, Pelayan, Koki) with role-specific functionalities and dashboards.

### Key Achievements
- ✅ **Clean Architecture** - Well-organized codebase with clear separation of concerns
- ✅ **Modern Tech Stack** - React 18.3, Vite 6.0, Material-UI 6.3
- ✅ **Production Ready** - Comprehensive error handling, validation, and user feedback
- ✅ **Responsive Design** - Fully responsive UI optimized for various screen sizes
- ✅ **API Integration** - Robust service layer with proper error handling
- ✅ **Code Quality** - ESLint, modular components, reusable utilities

---

## 🛠 Technology Stack

| Category | Technology | Version |
|----------|-----------|---------|
| **Framework** | React | 18.3.1 |
| **Build Tool** | Vite | 6.0.5 |
| **UI Library** | Material-UI | 6.3.1 |
| **HTTP Client** | Axios | 1.7.9 |
| **Routing** | React Router DOM | 7.1.3 |
| **Notifications** | React Hot Toast | 2.4.1 |
| **State Management** | React Context API | Built-in |

---

## ✨ Core Features

### 1. Authentication & Authorization
- JWT-based authentication system
- Role-based access control (RBAC)
- Protected routes with automatic redirect
- Session management with token refresh

### 2. Dashboard & Analytics
- **Role-specific dashboards** tailored for each user type
- **Real-time statistics** including orders, revenue, and table status
- **Period-based filtering** (Week, Month, Year)
- **Best-selling items report** with visual indicators
- **Staff dashboard** for waiters with personal statistics

### 3. Order Management
- **Modern POS Interface** with split-screen layout (60% menu, 40% order)
- **Category-based browsing** with real-time search
- **Order lifecycle tracking** (Open → Preparing → Ready → Served)
- **Edit mode with restrictions** to prevent data integrity issues
- **Session-based grouping** for better organization
- **Bulk operations** for efficiency

### 4. Payment Processing
- **Multiple payment methods** (Cash, Card, QRIS, GoPay, OVO, DANA)
- **Intelligent amount handling** - editable for cash, auto-filled for digital
- **Automatic change calculation** for cash payments
- **Bulk payment** for multiple orders in one session
- **Receipt generation** with PDF download capability
- **Payment history** with comprehensive filters

### 5. Table Management
- **Visual floor plan view** with color-coded status indicators
- **List view** with detailed information
- **Status tracking** (Available, Occupied, Reserved)
- **Real-time updates** reflecting current table states
- **Capacity management** and quick status changes

### 6. Menu Management
- **Complete CRUD operations** for menu items
- **Category management** (Makanan, Minuman, Dessert, Snack)
- **Price and availability control**
- **Search and filtering** capabilities
- **Image support** for menu items

---

## 📁 Project Architecture

### Directory Structure
```
restaurant-frontend/
├── src/
│   ├── components/          # Reusable UI components (8 files)
│   │   ├── Layout.jsx       # Main app layout
│   │   ├── ProtectedRoute.jsx
│   │   └── *Dialog.jsx      # Modal components
│   ├── pages/               # Page components (8 pages)
│   │   ├── Dashboard.jsx
│   │   ├── Orders.jsx
│   │   ├── NewOrder.jsx     # POS interface
│   │   ├── Payments.jsx
│   │   ├── Tables.jsx
│   │   └── Menu.jsx
│   ├── services/            # API service layer (7 services)
│   │   ├── api.js           # Axios configuration
│   │   ├── orderService.js
│   │   ├── paymentService.js
│   │   └── ...
│   ├── contexts/            # React Context providers
│   │   └── AuthContext.jsx
│   └── utils/               # Utility functions (5 modules)
│       ├── constants.js     # App-wide constants
│       ├── formatters.js    # Data formatting
│       ├── validators.js    # Input validation
│       ├── helpers.js       # General utilities
│       └── index.js
├── public/                  # Static assets
├── .env.example             # Environment template
├── package.json
└── README.md
```

### Architecture Highlights

#### **Service Layer Pattern**
All API communications are abstracted through dedicated service modules, ensuring:
- Single source of truth for API endpoints
- Easy mocking for testing
- Consistent error handling
- Maintainable and scalable codebase

```javascript
// Example: Clean API integration
import { orderService } from '@/services/orderService';

const fetchOrders = async () => {
  try {
    const response = await orderService.getOrders({ status: 'open' });
    setOrders(response.data?.data || []);
  } catch (error) {
    toast.error('Failed to load orders');
  }
};
```

#### **Utility Layer**
Centralized utilities for consistent data handling:
- **Formatters**: Currency (`formatRupiah`), Date/Time (`formatDateTime`)
- **Validators**: Email, Phone, Price validation
- **Helpers**: Debounce, Sorting, Grouping
- **Constants**: Status values, Labels, Colors

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Backend API running on port 8000 (default)

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd restaurant-frontend

# 2. Install dependencies
npm install

# 3. Configure environment (optional)
cp .env.example .env
# Edit .env to set VITE_API_BASE_URL if needed

# 4. Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Available Scripts

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build optimized production bundle
npm run preview  # Preview production build locally
npm run lint     # Run ESLint for code quality checks
```

---

## 🔌 API Integration

### Configuration
API base URL is configurable via environment variable:
```javascript
// src/services/api.js
const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
```

### Axios Interceptors
Automatic token injection and error handling:
```javascript
// Request Interceptor - Add JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor - Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Auto logout and redirect
      localStorage.clear();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
```

### Service Modules
Each domain has its dedicated service:
- `menuService` - Menu CRUD operations
- `orderService` - Order management
- `orderSessionService` - Session handling
- `paymentService` - Payment processing
- `reportService` - Analytics and reports
- `tableService` - Table management

---

## 👥 Role-Based Features

### Admin
- Complete system access
- User management capabilities
- Comprehensive reports and analytics
- System configuration

### Kasir (Cashier)
- Order viewing and monitoring
- Payment processing with multiple methods
- Sales reports and analytics
- Receipt generation

### Pelayan (Waiter)
- Order creation with POS interface
- Table assignment and management
- Active session monitoring
- Personal performance statistics

### Koki (Chef)
- Kitchen order display
- Order status updates
- Real-time order notifications
- Priority-based order list

---

## 🎨 UI/UX Highlights

### Design Principles
- **Intuitive Navigation** - Clear menu structure and breadcrumbs
- **Visual Feedback** - Loading states, toast notifications, color-coded statuses
- **Responsive Design** - Optimized for desktop, tablet, and mobile
- **Accessibility** - Semantic HTML, keyboard navigation support
- **Performance** - Code splitting, lazy loading, optimized re-renders

### Color Palette
```javascript
Primary:   #667eea  // Purple gradient
Secondary: #764ba2  // Deep purple
Success:   #10b981  // Green
Error:     #f43f5e  // Red
Warning:   #f59e0b  // Orange
Info:      #3b82f6  // Blue
```

### Key UI Features
- **Split-screen POS interface** for efficient order entry
- **Visual table floor plan** with status indicators
- **Expandable order sessions** for detailed view
- **Modal dialogs** for CRUD operations
- **Period filters** for analytics
- **Search and filtering** across all lists

---

## 🔒 Security & Quality

### Security Measures
- ✅ JWT authentication with secure token storage
- ✅ Role-based access control (RBAC)
- ✅ Input validation on client side
- ✅ XSS protection via React's built-in escaping
- ✅ API timeout configuration (30 seconds)
- ✅ Automatic session expiration handling

### Code Quality Practices
- ✅ **Modular Architecture** - Clear separation of concerns
- ✅ **DRY Principle** - Reusable components and utilities
- ✅ **Error Handling** - Comprehensive try-catch blocks
- ✅ **Input Validation** - Client-side validation before API calls
- ✅ **ESLint** - Code quality and consistency
- ✅ **Consistent Naming** - Clear, descriptive variable names
- ✅ **Comments & Documentation** - Well-documented code

### Error Handling Pattern
```javascript
const handleSubmit = async (formData) => {
  // 1. Client-side validation
  if (!isValidPrice(formData.price)) {
    toast.error("Invalid price format");
    return;
  }

  // 2. API call with error handling
  setLoading(true);
  try {
    await menuService.createMenu(formData);
    toast.success("Menu created successfully");
    onClose(true);
  } catch (error) {
    console.error("Error:", error);
    toast.error(error.response?.data?.message || "Operation failed");
  } finally {
    setLoading(false);
  }
};
```

---

## 📊 Performance Optimization

### Implemented Optimizations
- **Code Splitting** - Route-based lazy loading
- **Memoization** - React.memo for expensive components
- **Debouncing** - Search inputs debounced (300ms)
- **Efficient Re-renders** - Proper dependency arrays in useEffect
- **API Timeout** - 30-second timeout prevents hanging requests

### Bundle Size
Production build is optimized with Vite's built-in optimizations:
- Tree shaking for unused code elimination
- Minification and compression
- Asset optimization

---

## 🧪 Testing Approach

### Manual Testing Checklist
- ✅ Authentication flow (login, logout, session expiration)
- ✅ CRUD operations for all entities
- ✅ Order creation and lifecycle
- ✅ Payment processing with different methods
- ✅ Table status updates
- ✅ Role-based access restrictions
- ✅ Error scenarios and edge cases
- ✅ Responsive design on various screen sizes

### Future Testing Strategy
- Unit tests for utility functions
- Component tests with React Testing Library
- Integration tests for critical user flows
- E2E tests with Playwright or Cypress

---

## 📈 Future Enhancements

### Potential Improvements
- **Real-time Updates** - WebSocket integration for live order updates
- **Offline Support** - Service Workers for offline functionality
- **Advanced Analytics** - Charts and graphs with recharts/chart.js
- **Multi-language** - i18n support for internationalization
- **Dark Mode** - Theme toggle for user preference
- **Print Integration** - Direct printing for kitchen orders
- **Mobile App** - React Native version for mobile devices
- **TypeScript Migration** - Type safety for large-scale development

---

## 📝 Development Notes

### Best Practices Followed
1. **Component Design** - Small, focused, single-responsibility components
2. **State Management** - Local state with useState, global state with Context
3. **API Integration** - Service layer abstraction, no direct axios calls in components
4. **Error Handling** - Try-catch blocks, user-friendly messages, proper logging
5. **Validation** - Client-side validation before API calls
6. **Code Organization** - Logical file structure, clear naming conventions
7. **Git Workflow** - Conventional commit messages, feature branches

### Commit History Format
```
feat: add new feature
fix: bug fix
docs: documentation updates
style: code formatting
refactor: code restructuring
chore: maintenance tasks
```

---

## 🤝 Technical Assessment Context

This project was developed to demonstrate:
- **Full-stack integration** capabilities with RESTful APIs
- **Modern frontend development** using latest React patterns
- **UI/UX design** skills with Material-UI
- **Code quality** and maintainability practices
- **Problem-solving** approach to complex requirements
- **Attention to detail** in user experience
- **Production-ready** code with proper error handling

### Key Technical Decisions
- **Vite over CRA** - Faster build times, better DX
- **Material-UI** - Comprehensive component library, production-ready
- **Context API** - Sufficient for auth state, avoiding Redux overhead
- **Service Layer** - Clean architecture, testable, maintainable
- **Utility Functions** - DRY principle, consistent formatting

---

## 📞 Contact & Support

For technical questions or clarifications about this project:
- Review the codebase structure and comments
- Check the API service files for endpoint documentation
- Examine component files for implementation details

---

**Developed by:** Bima Dharmawan  
**Date:** February 2026  
**Purpose:** Technical Assessment - Restaurant Management System  

---

**Built with React + Vite + Material-UI**
