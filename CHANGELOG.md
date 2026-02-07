# Changelog

All notable changes to the Restaurant Management System Frontend will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-07

### Added - Core Features
- **Authentication System**
  - Login page with role-based access
  - JWT token management
  - Auto-logout on session expiration
  - Protected routes for authenticated users

- **Dashboard**
  - Role-specific dashboards (Admin, Kasir, Pelayan, Koki)
  - Real-time statistics and analytics
  - Best-selling items report
  - Period-based filtering (Week, Month, Year)
  - Staff dashboard with personal statistics for Pelayan

- **Order Management**
  - Modern POS-style order interface (NewOrder page)
  - Split-screen layout (60% menu, 40% order summary)
  - Order list with session grouping
  - Order status tracking (Open, Preparing, Ready, Served)
  - Edit mode with restrictions (no delete, no decrease quantity)
  - Category-based menu browsing
  - Real-time search functionality
  - Order items management (add, increase, decrease, remove)

- **Table Management**
  - Visual floor plan view with colored status cards
  - List view with detailed information
  - Status legend with counts
  - Table status indicators (Available, Occupied, Reserved)
  - CRUD operations (Create, Read, Update, Delete)

- **Menu Management**
  - Complete menu CRUD operations
  - Category management (Makanan, Minuman, Dessert, Snack)
  - Price management
  - Availability toggle
  - Menu item search and filtering

- **Payment Processing**
  - Multiple payment methods support (Cash, Card, QRIS, E-wallets)
  - Bulk payment for multiple orders in a session
  - Automatic change calculation for cash payments
  - Auto-fill exact amount for non-cash payments
  - Receipt generation and download
  - Payment history with filters

### Added - Technical Infrastructure
- **Service Layer**
  - Centralized API communication
  - Axios interceptors for auth and error handling
  - Service modules: menu, order, orderSession, payment, report, table
  - Environment variable support
  - API timeout configuration (30 seconds)

- **Utility Functions**
  - Formatters: Currency, date, time formatting
  - Validators: Input validation helpers
  - Helpers: Debounce, sorting, grouping, etc.
  - Constants: Application-wide constants

- **Component Library**
  - Reusable dialog components (Menu, Order, Payment, Table)
  - Layout components with responsive design
  - Protected route component
  - Dashboard router
  - Minimum screen size validator

- **Context Management**
  - AuthContext for authentication state
  - User information management
  - Login/logout functionality

### Added - UI/UX Improvements
- Material-UI theme with custom color palette
  - Primary: #667eea (Purple)
  - Secondary: #764ba2 (Deep Purple)
  - Gradient backgrounds for cards
  - Consistent color scheme across app

- Responsive design for all screen sizes
- Toast notifications for user feedback
- Loading states for async operations
- Empty states for no data scenarios
- Error states with user-friendly messages
- Visual status indicators with colors
- Hover effects and transitions
- Always-visible action buttons (no scrolling required)

### Added - Documentation
- **README.md** - Comprehensive setup and usage guide
- **ARCHITECTURE.md** - Technical architecture documentation
- **CONTRIBUTING.md** - Development guidelines and standards
- **CODE_QUALITY.md** - Code quality and best practices
- **.env.example** - Environment variables template
- **CHANGELOG.md** - Version history and changes

### Technical Details
- **Framework:** React 18.3.1 with Vite 6.0.5
- **UI Library:** Material-UI 6.3.1
- **HTTP Client:** Axios 1.7.9
- **Routing:** React Router DOM 7.1.3
- **Notifications:** React Hot Toast 2.4.1
- **State Management:** React Context API + useState/useEffect

### Code Quality Improvements
- Organized directory structure (components, pages, services, utils)
- Separation of concerns (presentation, business logic, API)
- Error handling at all levels
- Input validation before API calls
- Consistent coding style
- Reusable utility functions
- Centralized constants
- Clear commit history with conventional commits

### Bug Fixes
- Fixed table dropdown not showing in edit order mode
- Fixed session ID display (removed from UI)
- Fixed payment amount field for non-cash methods (disabled)
- Fixed staff dashboard API integration
- Fixed edit order logic (restrictions for delete and decrease)
- Fixed layout issues (button always visible)

### Security
- JWT-based authentication
- Token storage in localStorage
- Automatic token injection in API calls
- 401 error handling with auto-logout
- Input sanitization
- XSS protection via React

### Performance
- Code splitting for routes
- Memoization for expensive calculations
- Debouncing for search inputs
- Efficient re-rendering with proper dependencies
- API timeout to prevent hanging requests

## Commit History

```
b4594f3 docs: add code quality and best practices documentation
8a3ce8d docs: add contributing guidelines for team development
45c324f feat: add environment variable support and API timeout configuration
608bd98 docs: add architecture documentation
104a087 docs: add comprehensive README documentation
ee474aa feat: add utility functions for formatting, validation, and helpers
```

## Future Enhancements

### Planned Features
- Real-time updates with WebSocket
- Offline support with Service Workers
- Print functionality for kitchen orders
- Multi-language support (i18n)
- Dark mode theme
- Advanced reporting with charts
- Export reports to PDF/Excel
- Customer loyalty program
- Inventory management
- Table reservation system

### Technical Improvements
- Add TypeScript for type safety
- Implement comprehensive testing (Unit, Integration, E2E)
- Add error boundary components
- Implement React Query for data fetching and caching
- Add performance monitoring
- Implement logging service
- Add analytics tracking

### Code Quality
- Add PropTypes or TypeScript
- Increase test coverage
- Add pre-commit hooks (Husky)
- Add code formatting (Prettier)
- Implement CI/CD pipeline
- Add automated testing in pipeline

## Breaking Changes

None - This is the initial release (v1.0.0)

## Migration Guide

Not applicable - Initial release

---

## Version History Format

### [Version] - Date

#### Added
- New features and additions

#### Changed
- Changes to existing features

#### Deprecated
- Features that will be removed

#### Removed
- Removed features

#### Fixed
- Bug fixes

#### Security
- Security-related changes
