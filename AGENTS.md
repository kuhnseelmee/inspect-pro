# AGENTS.md - Inspect Pro Property Management Application

This document provides guidelines for AI coding agents working in this codebase.

## Project Overview

Inspect Pro is a production-ready property management and inspection application built with React, Vite, and Tailwind CSS. The codebase contains 256+ source files organized by feature domains (properties, inspections, maintenance, compliance, etc.) with mobile-first responsive design.

## Build, Lint, and Test Commands

### Development
```bash
npm run dev          # Start Vite dev server (default port 5173)
```

### Build & Preview
```bash
npm run build        # Build for production (outputs to dist/)
npm run preview      # Preview production build locally
```

### Linting
```bash
npm run lint         # Run ESLint on all .js/.jsx files
```

### Testing
**⚠️ No testing infrastructure currently exists in this project.**
- No test runner (Jest/Vitest) configured
- No test files present
- When adding tests, consider Vitest for Vite compatibility

## Technology Stack

- **React 18.2.0** - UI framework (JSX, not TypeScript)
- **Vite 6.1.0** - Build tool and dev server
- **Tailwind CSS 3.4.17** - Utility-first styling with CSS custom properties
- **Shadcn UI** (New York style) - Component library based on Radix UI
- **React Router DOM 7.2.0** - Client-side routing
- **@supabase/supabase-js** - Authentication and backend services
- **TanStack Query 5.x** - Server state management
- **React Hook Form 7.54.2 + Zod 3.24.2** - Form handling and validation
- **Lucide React 0.475.0** - Icon library
- **Sonner 2.0.1** - Toast notifications
- **date-fns 3.6.0** - Date manipulation
- **Recharts 2.15.1** - Data visualization

## Code Style Guidelines

### File Organization
- **Feature-based structure**: Components organized by domain in `src/components/{domain}/`
- **Shared UI components**: Reusable Shadcn components in `src/components/ui/`
- **Pages**: Route components in `src/pages/`
- **Utilities**: Helpers in `src/lib/` and `src/utils/`
- **Auth**: Authentication context in `src/contexts/AuthContext.jsx`
- **API clients**: Supabase in `src/lib/supabase.js`, data client in `src/api/dataClient.js`

### Import Conventions
**Always use path aliases with `@/` prefix:**
```javascript
// ✅ Correct
import { data as dataClient } from '@/api/dataClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import MobileDialog from '@/components/mobile/MobileDialog';

// ❌ Incorrect
import { data as dataClient } from '../../api/dataClient';
import Button from '../ui/button';
```

**Import order (standard pattern observed in codebase):**
1. React and React hooks
2. External libraries (TanStack Query, React Router, etc.)
3. Auth hook (`useAuth`)
4. UI components (`@/components/ui/*`)
5. Domain components (`@/components/{domain}/*`)
6. Utilities and helpers
7. Icons (Lucide React)
8. API client

### Component Structure
**Use default exports for all components:**
```javascript
import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function ComponentName() {
  // 1. Hooks (useState, useQuery, useAuth, etc.)
  const { user, loading } = useAuth();
  const [state, setState] = useState();
  const { data, isLoading } = useQuery({ queryKey: [...], queryFn: ... });
  
  // 2. Effects
  useEffect(() => {
    // side effects
  }, []);
  
  // 3. Event handlers
  const handleClick = () => {
    // logic
  };
  
  // 4. Early returns for loading/error states
  if (isLoading) return <Loader2 className="animate-spin" />;
  
  // 5. JSX return
  return (
    <Card>
      <CardContent>
        {/* Component content */}
      </CardContent>
    </Card>
  );
}
```

### Naming Conventions
- **Files**: PascalCase for components (`Dashboard.jsx`, `PropertyCard.jsx`)
- **Components**: PascalCase function declarations
- **Variables/Functions**: camelCase (`propertyData`, `handleSubmit`)
- **Constants**: UPPER_SNAKE_CASE (`DEFAULT_PERMISSIONS`, `API_BASE_URL`)
- **CSS Classes**: Tailwind utilities, use `cn()` for conditionals

### Styling with Tailwind
**Always use the `cn()` utility for className merging:**
```javascript
import { cn } from "@/lib/utils";

// ✅ Correct
<Button className={cn("custom-class", isActive && "active-class")}>

// Use class-variance-authority for component variants
const variants = cva("base-classes", {
  variants: { variant: { default: "...", destructive: "..." } }
});
```

**Color system uses CSS custom properties:**
- Reference theme colors: `bg-primary`, `text-foreground`, `border-border`
- Dark mode: Enabled via `class` strategy (`.dark` class on root)
- Avoid hard-coded hex/rgb colors; use semantic theme tokens

### State Management
- **Local state**: `useState`, `useReducer`
- **Server state**: TanStack Query (`useQuery`, `useMutation`)
- **Forms**: React Hook Form + Zod validation
- **Global client state**: React Context (when needed)

### Authentication with Supabase
**Always use the `useAuth` hook for authentication:**
```javascript
import { useAuth } from '@/contexts/AuthContext';

const { user, session, loading, signIn, signOut, signUp, updateProfile } = useAuth();

// Check if user is authenticated
if (loading) return <Loader2 className="animate-spin" />;
if (!user) return <Navigate to="/login" />;

// Access user data
console.log(user.email);
console.log(user.user_metadata.full_name);
console.log(user.user_metadata.role);

// Sign in
await signIn(email, password);

// Sign out
await signOut();

// Update user profile metadata
await updateProfile({ phone: '123-456-7890', organization: 'Acme Inc' });
```

**User data structure (Supabase):**
- `user.id` - Supabase user ID
- `user.email` - User email
- `user.user_metadata` - Custom user data (full_name, role, permissions_role, phone, organization, etc.)
- `user.created_at` - Account creation timestamp

**Environment variables required:**
```
SUPABASE_URL=your-project-url
SUPABASE_ANON_KEY=your-anon-key
```

**Protected routes:**
- All routes except `/login` are protected with `ProtectedRoute` component
- Unauthenticated users are automatically redirected to `/login`
- After successful login, users are redirected to their original destination

### API Integration
**Use the centralized data client (Supabase-backed):**
```javascript
import { data as dataClient } from '@/api/dataClient';

// Entity operations
const properties = await dataClient.entities.Property.list();
const property = await dataClient.entities.Property.get(id);
await dataClient.entities.Property.create(data);
await dataClient.entities.Property.update(id, data);

// Function invocations
const result = await dataClient.functions.invoke('functionName', { params });
```

**Note:** Use the `useAuth` hook for authentication (Supabase only).

### Error Handling & User Feedback
**Use Sonner toast for all user notifications:**
```javascript
import { toast } from 'sonner';

toast.success('Operation completed successfully');
toast.error('Failed to load data');
toast.loading('Processing...');
```

**Always show loading states:**
```javascript
if (isLoading) {
  return <Loader2 className="w-6 h-6 animate-spin" />;
}
```

### Type Safety
- **Language**: JavaScript (JSX), minimal TypeScript usage
- **Validation**: Use Zod schemas for form validation and data parsing
- **PropTypes**: Not used in this codebase
- **JSDoc**: Optional, not widely adopted

### Permissions & Authorization
**Use utility functions for permission checks:**
```javascript
import { hasPermission, isAdmin, isContractor } from '@/components/utils/permissions';

if (hasPermission(user, 'properties', 'create')) {
  // Show create button
}

if (isAdmin(user)) {
  // Admin-only features
}
```

### Mobile Optimization
**Use mobile-specific components when available:**
- `MobileDialog` instead of standard Dialog on mobile
- `MobileDatePicker`, `MobileInput`, `MobileTextArea`
- `useMobileDetect()` hook for responsive behavior
- Bottom navigation for mobile views

### Routing
**Use centralized route utility:**
```javascript
import { createPageUrl } from '@/utils';

// ✅ Correct
const url = createPageUrl('Dashboard'); // returns '/dashboard'
<Link to={createPageUrl('Properties')}>

// ❌ Avoid hardcoded paths
<Link to="/properties">
```

## ESLint Configuration
- **Config**: ESLint 9+ flat config format (`eslint.config.js`)
- **Rules**: JS recommended + React recommended + JSX runtime + React Hooks
- **Target**: ES2020, browser environment
- **Ignored**: `dist/` directory

## Common Patterns

### Data Fetching with React Query
```javascript
const { data, isLoading, error } = useQuery({
  queryKey: ['resource', id],
  queryFn: async () => {
    return await dataClient.entities.Resource.get(id);
  },
  refetchInterval: 30000, // Optional auto-refresh
});
```

### Mutations with Optimistic Updates
```javascript
const queryClient = useQueryClient();
const mutation = useMutation({
  mutationFn: (data) => dataClient.entities.Resource.create(data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['resources'] });
    toast.success('Created successfully');
  },
  onError: (error) => {
    toast.error('Failed to create: ' + error.message);
  },
});
```

## Best Practices
1. **Always use path aliases** (`@/` imports, never relative paths)
2. **Default exports** for all components
3. **Conditional classes** with `cn()` utility
4. **Loading states** for all async operations
5. **Toast notifications** for user feedback
6. **Permission checks** before showing restricted features
7. **Mobile responsiveness** using mobile-specific components
8. **Centralized API client** (never create axios/fetch instances directly)
9. **Form validation** with React Hook Form + Zod
10. **Semantic color tokens** (avoid hardcoded colors)

## Anti-Patterns to Avoid
- ❌ Relative imports (`../../components/Button`)
- ❌ Named exports for page/feature components
- ❌ Direct className strings without `cn()`
- ❌ Hardcoded API endpoints (use `dataClient` or Supabase client)
- ❌ Alert/confirm dialogs (use Shadcn AlertDialog)
- ❌ Inline styles (use Tailwind classes)
- ❌ PropTypes (use Zod for validation)

## When Making Changes
1. **Run linter** before committing: `npm run lint`
2. **Test in dev mode** with hot reload: `npm run dev`
3. **Check mobile views** using browser DevTools or actual device
4. **Verify permissions** for role-based features
5. **Test dark mode** if changing UI components
6. **Build locally** to catch build-time errors: `npm run build`
