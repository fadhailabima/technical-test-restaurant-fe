# Contributing Guidelines

Thank you for contributing to the Restaurant Management System Frontend! This document provides guidelines and best practices for contributing to this project.

## Table of Contents
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Pull Request Process](#pull-request-process)
- [Code Review](#code-review)

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Git
- Code editor (VS Code recommended)

### Setup Development Environment
```bash
# Clone the repository
git clone <repository-url>
cd restaurant-frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

## Development Workflow

### Branch Strategy
- `master` - Production-ready code
- `develop` - Development branch
- `feature/*` - New features
- `fix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes

### Creating a New Feature
```bash
# Create and switch to feature branch
git checkout -b feature/your-feature-name

# Make your changes
# ...

# Commit your changes
git add .
git commit -m "feat: add your feature description"

# Push to remote
git push origin feature/your-feature-name

# Create pull request on GitHub/GitLab
```

## Coding Standards

### File Naming Conventions
- **Components:** PascalCase (e.g., `MenuDialog.jsx`)
- **Utilities:** camelCase (e.g., `formatters.js`)
- **Styles:** kebab-case (e.g., `main-layout.css`)
- **Constants:** UPPER_SNAKE_CASE (in file)

### Component Structure
```javascript
// Imports
import { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";

// Component
const MyComponent = ({ prop1, prop2 }) => {
  // State declarations
  const [state, setState] = useState(null);
  
  // Effects
  useEffect(() => {
    // Effect logic
  }, [dependencies]);
  
  // Event handlers
  const handleClick = () => {
    // Handler logic
  };
  
  // Helper functions
  const helperFunction = () => {
    // Helper logic
  };
  
  // Render
  return (
    <Box>
      <Typography>{/* Content */}</Typography>
    </Box>
  );
};

export default MyComponent;
```

### Code Style
- Use functional components with hooks
- Use arrow functions for components
- Destructure props
- Use meaningful variable names
- Keep components small and focused (< 300 lines)
- Extract complex logic into custom hooks
- Use constants from `utils/constants.js`

### Import Order
```javascript
// 1. External dependencies
import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { toast } from "react-hot-toast";

// 2. Internal services
import { orderService } from "@/services/orderService";

// 3. Internal components
import MenuDialog from "@/components/MenuDialog";

// 4. Internal utilities
import { formatRupiah } from "@/utils/formatters";

// 5. Assets
import logo from "@/assets/logo.png";
```

### Component Best Practices

#### Do's ✅
- Use semantic HTML
- Handle loading and error states
- Provide user feedback (toast notifications)
- Validate inputs before API calls
- Use Material-UI components
- Follow DRY principle
- Write descriptive variable names

#### Don'ts ❌
- Don't hardcode values (use constants)
- Don't make API calls directly in components (use services)
- Don't ignore error handling
- Don't commit console.logs (use proper logging)
- Don't duplicate code
- Don't use inline styles for static values

### API Integration Guidelines

```javascript
// ✅ Good
const fetchData = async () => {
  setLoading(true);
  try {
    const response = await orderService.getOrders();
    setOrders(response.data?.data || []);
  } catch (error) {
    console.error("Error fetching orders:", error);
    toast.error("Failed to load orders");
  } finally {
    setLoading(false);
  }
};

// ❌ Bad
const fetchData = async () => {
  const response = await axios.get("http://localhost:8000/api/orders");
  setOrders(response.data);
};
```

### Form Handling

```javascript
// ✅ Good - Controlled components with validation
const [formData, setFormData] = useState({ name: "", price: "" });

const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Validation
  if (!formData.name.trim()) {
    toast.error("Name is required");
    return;
  }
  
  if (!isValidPrice(formData.price)) {
    toast.error("Invalid price");
    return;
  }
  
  // API call
  try {
    await menuService.createMenu(formData);
    toast.success("Menu created successfully");
    onClose(true);
  } catch (error) {
    toast.error("Failed to create menu");
  }
};
```

## Commit Message Guidelines

### Format
```
<type>: <subject>

[optional body]

[optional footer]
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Examples
```bash
# Feature
git commit -m "feat: add payment method selection dialog"

# Bug fix
git commit -m "fix: resolve table status not updating after order completion"

# Documentation
git commit -m "docs: update API integration guide in README"

# Refactor
git commit -m "refactor: extract order calculation logic into utility function"

# Style
git commit -m "style: format code according to ESLint rules"

# With body
git commit -m "feat: add order filtering by date range

Add date picker components for start and end date selection.
Implement API call with date range parameters.
Update orders list to display filtered results."
```

### Commit Best Practices
- Write clear, concise messages
- Use present tense ("add" not "added")
- Start with lowercase
- No period at the end
- Keep subject line under 50 characters
- Explain "what" and "why", not "how"
- Reference issue numbers if applicable

## Pull Request Process

### Before Creating PR
1. ✅ Code follows style guidelines
2. ✅ All tests pass (when available)
3. ✅ No console errors or warnings
4. ✅ Code is properly commented
5. ✅ Changes are tested manually
6. ✅ Branch is up to date with target branch

### PR Title Format
```
<type>: <brief description>
```

### PR Description Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- List of changes
- Another change
- etc.

## Testing
- How to test the changes
- Expected behavior

## Screenshots (if applicable)
Add screenshots to demonstrate changes

## Related Issues
Closes #123
```

### PR Checklist
- [ ] Code builds without errors
- [ ] No ESLint warnings
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Manual testing performed
- [ ] Ready for code review

## Code Review

### For Authors
- Respond to feedback promptly
- Be open to suggestions
- Explain your reasoning when needed
- Make requested changes
- Mark resolved comments

### For Reviewers
- Be respectful and constructive
- Focus on code quality, not personal preferences
- Provide specific suggestions
- Acknowledge good work
- Approve when satisfied

### Review Checklist
- [ ] Code follows project standards
- [ ] Logic is clear and correct
- [ ] Error handling is present
- [ ] No security vulnerabilities
- [ ] Performance considerations addressed
- [ ] UI/UX is intuitive
- [ ] Changes are tested

## Testing Guidelines

### Manual Testing
Before submitting PR, test:
- Happy path (normal flow)
- Edge cases
- Error scenarios
- Different user roles
- Mobile responsiveness
- Browser compatibility

### What to Test
- Form submissions
- API integrations
- Navigation
- State management
- Error handling
- Loading states

## Additional Resources

### Useful Links
- [React Documentation](https://react.dev/)
- [Material-UI Documentation](https://mui.com/)
- [Vite Documentation](https://vitejs.dev/)
- [JavaScript Style Guide](https://github.com/airbnb/javascript)

### Getting Help
- Check documentation first
- Search existing issues
- Ask in team chat
- Create detailed issue if bug found

## Questions?

If you have questions about contributing, please reach out to the development team.

---

Thank you for contributing! 🎉
