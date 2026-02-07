# Frontend Architecture Documentation

## Overview
This document describes the architecture and design patterns used in the Restaurant Management System frontend.

## Architecture Pattern

### Component-Based Architecture
The application follows React's component-based architecture with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│           Main Application              │
│              (App.jsx)                  │
├─────────────────────────────────────────┤
│         Theme & Router Setup            │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼──────┐       ┌───────▼──────┐
│  Auth Context │       │   Protected  │
│   Provider    │       │    Routes    │
└───────────────┘       └──────────────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
            ┌───────▼────────┐    ┌──────▼──────┐
            │  Public Pages  │    │Private Pages│
            │   - Login      │    │  - Dashboard│
            └────────────────┘    │  - Orders   │
                                  │  - Payments │
                                  │  - Tables   │
                                  │  - Menu     │
                                  └─────────────┘
```

## Layer Structure

### 1. Presentation Layer (Pages)
Located in `src/pages/`
- **Purpose:** Handle user interactions and display data
- **Responsibilities:**
  - Render UI components
  - Handle user events
  - Manage local component state
  - Call service layer for data operations

**Example Pages:**
- `Dashboard.jsx` - Dashboard with statistics
- `Orders.jsx` - Order list and management
- `NewOrder.jsx` - POS-style order creation
- `Payments.jsx` - Payment processing
- `Tables.jsx` - Table management
- `Menu.jsx` - Menu CRUD operations

### 2. Component Layer
Located in `src/components/`
- **Purpose:** Reusable UI components
- **Responsibilities:**
  - Provide reusable UI building blocks
  - Handle component-specific logic
  - Receive props from parent components

**Component Types:**

#### Layout Components
- `Layout.jsx` - Main application layout
- `MinimumScreenSize.jsx` - Screen size validation

#### Dialog Components
- `MenuDialog.jsx` - Menu item form
- `OrderDialog.jsx` - Order form
- `PaymentDialog.jsx` - Payment form
- `TableDialog.jsx` - Table form

#### Utility Components
- `ProtectedRoute.jsx` - Route protection
- `DashboardRouter.jsx` - Dashboard routing

### 3. Service Layer
Located in `src/services/`
- **Purpose:** API communication abstraction
- **Responsibilities:**
  - Make HTTP requests to backend
  - Handle request/response transformation
  - Centralize API endpoints
  - Handle authentication headers

**Service Pattern:**
```javascript
// Example: orderService.js
export const orderService = {
  getOrders: (params) => api.get("/orders", { params }),
  getOrderById: (id) => api.get(`/orders/${id}`),
  createOrder: (data) => api.post("/orders/open", data),
  updateOrderStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};
```

### 4. Context Layer
Located in `src/contexts/`
- **Purpose:** Global state management
- **Responsibilities:**
  - Manage authentication state
  - Provide user information
  - Handle login/logout

**Current Contexts:**
- `AuthContext.jsx` - Authentication state

### 5. Utility Layer
Located in `src/utils/`
- **Purpose:** Helper functions and constants
- **Responsibilities:**
  - Provide reusable utility functions
  - Define application constants
  - Input validation helpers
  - Data formatters

**Utility Modules:**
- `formatters.js` - Currency, date, time formatting
- `validators.js` - Input validation functions
- `helpers.js` - General helper functions
- `constants.js` - Application constants

## Data Flow

### Standard Data Flow Pattern

```
┌─────────────┐
│   User      │
│ Interaction │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Page     │
│ Component   │
└──────┬──────┘
       │ (calls service)
       ▼
┌─────────────┐
│   Service   │
│    Layer    │
└──────┬──────┘
       │ (HTTP request)
       ▼
┌─────────────┐
│     API     │
│   Backend   │
└──────┬──────┘
       │ (response)
       ▼
┌─────────────┐
│   Service   │
│   Returns   │
└──────┬──────┘
       │ (update state)
       ▼
┌─────────────┐
│    Page     │
│  Re-renders │
└─────────────┘
```

### Example Flow: Creating an Order

1. **User Action:** User fills form in NewOrder page
2. **Page Component:** Validates input and calls service
3. **Service Layer:** `orderService.createOrder(data)`
4. **API Call:** POST request to `/api/orders/open`
5. **Response:** Backend returns created order
6. **State Update:** Page updates local state
7. **Navigation:** Redirects to Orders page
8. **Notification:** Shows success toast

## State Management Strategy

### Local State (useState)
Used for:
- Form inputs
- UI toggles (dialogs, tabs, filters)
- Loading states
- Local data caching

### Context State (React Context)
Used for:
- Authentication status
- Current user information
- Global theme settings

### Server State
Managed through:
- Service layer API calls
- No client-side caching (always fetch fresh)
- Loading states per component

## Routing Structure

```
/ (Root)
├── /login (Public)
│
└── / (Protected)
    ├── /dashboard
    ├── /orders
    │   ├── /orders/new
    │   └── /orders/edit/:orderId
    ├── /payments
    ├── /tables
    └── /menu
```

## Error Handling Strategy

### API Error Handling
```javascript
// In api.js interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
    }
    return Promise.reject(error);
  }
);
```

### Component Error Handling
```javascript
try {
  const response = await orderService.createOrder(data);
  toast.success("Order created successfully");
} catch (error) {
  console.error("Error:", error);
  toast.error(error.response?.data?.message || "Failed to create order");
}
```

## Styling Strategy

### Theme-Based Styling
- Material-UI theme provider
- Centralized color palette
- Consistent spacing scale
- Component-level style overrides

### Style Organization
1. **Global Styles:** `index.css`, `App.css`
2. **Theme Configuration:** `App.jsx` createTheme
3. **Component Styles:** Material-UI sx prop
4. **Inline Styles:** For dynamic values

## Performance Optimizations

### Current Optimizations
1. **Code Splitting:** React.lazy for route-based splitting
2. **Memoization:** Selective use of useMemo for expensive calculations
3. **Debouncing:** Search inputs debounced
4. **Lazy Loading:** Images and heavy components

### Future Optimization Opportunities
1. Virtual scrolling for long lists
2. React Query for server state caching
3. Service Worker for offline support
4. Image optimization and lazy loading

## Security Considerations

### Authentication
- JWT token stored in localStorage
- Token included in all API requests
- Automatic token refresh
- Protected routes with redirect

### Input Validation
- Client-side validation before API calls
- Sanitization of user inputs
- XSS prevention through React's escaping

### API Security
- CORS configuration
- Authorization headers
- HTTPS in production
- Rate limiting (backend)

## Testing Strategy

### Unit Testing (Planned)
- Component testing with React Testing Library
- Service layer mocking
- Utility function tests

### Integration Testing (Planned)
- Page-level testing
- User flow testing
- API integration tests

### E2E Testing (Planned)
- Critical user paths
- Payment flow
- Order creation flow

## Development Best Practices

### Code Organization
1. One component per file
2. Named exports for utilities
3. Default exports for components
4. Consistent file naming (PascalCase for components)

### Component Design
1. Small, focused components
2. Props validation with PropTypes (planned)
3. Meaningful component names
4. Clear separation of concerns

### API Integration
1. Always use service layer
2. Never hardcode URLs in components
3. Handle loading and error states
4. Provide user feedback

### Git Workflow
1. Feature branches
2. Descriptive commit messages
3. Regular commits
4. Code review before merge

## Deployment Considerations

### Build Process
```bash
npm run build  # Creates optimized production build
```

### Environment Variables
- `VITE_API_BASE_URL` - Backend API URL
- Set in `.env` or deployment platform

### Production Checklist
- [ ] Environment variables configured
- [ ] API endpoint updated
- [ ] Error tracking enabled
- [ ] Performance monitoring
- [ ] SSL certificate installed
- [ ] CDN configured for static assets

## Monitoring & Logging

### Error Logging
- Console errors in development
- Error tracking service in production (planned)
- API error logging

### Performance Monitoring
- Lighthouse scores
- Core Web Vitals
- API response times

## Future Enhancements

### Planned Features
1. Real-time updates with WebSocket
2. Offline support with Service Workers
3. Print functionality for receipts
4. Multi-language support (i18n)
5. Dark mode theme

### Technical Debt
1. Add PropTypes or TypeScript
2. Implement comprehensive testing
3. Add error boundary components
4. Optimize bundle size
5. Implement caching strategy

## Conclusion

This architecture provides a solid foundation for a scalable, maintainable restaurant management system. The clear separation of concerns, modular structure, and consistent patterns make it easy to extend and maintain.
