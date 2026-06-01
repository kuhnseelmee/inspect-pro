# Performance Optimization Guide

## Overview

This document outlines the performance optimizations implemented in Inspect Pro and provides guidelines for maintaining optimal performance.

## Bundle Optimization

### Manual Chunk Configuration

The application uses manual chunking to separate vendor libraries for better caching:

```javascript
// vite.config.js
manualChunks: {
  'react-vendor': ['react', 'react-dom', 'react-router-dom'],
  'query-vendor': ['@tanstack/react-query'],
  'ui-vendor': ['lucide-react', '@radix-ui/*'],
  'chart-vendor': ['recharts'],
  'calendar-vendor': ['react-big-calendar', 'date-fns'],
  'form-vendor': ['react-hook-form', '@hookform/resolvers', 'zod'],
  'pdf-vendor': ['jspdf', 'html2canvas'],
}
```

**Benefits:**
- Vendor code cached separately from application code
- Parallel downloads of chunks
- Reduced re-download when only app code changes

### Current Bundle Sizes (gzipped)

- **react-vendor**: 58.76 kB - Core React libraries
- **query-vendor**: 12.63 kB - TanStack Query
- **ui-vendor**: 42.01 kB - UI components (Radix UI, Lucide)
- **chart-vendor**: 116.80 kB - Recharts library
- **calendar-vendor**: 48.67 kB - Calendar components
- **pdf-vendor**: 175.47 kB - PDF generation (loaded on demand)

### Lazy Loading

All route components are lazy-loaded using React.lazy():

```javascript
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Properties = lazy(() => import("@/pages/Properties"));
```

This ensures each page is only loaded when navigated to.

## State Management Optimization

### TanStack Query Configuration

Default query configuration with optimized stale times:

```javascript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

### Optimistic Updates

Use the `queryHelpers` utilities for optimistic updates:

```javascript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createOptimisticUpdate } from '@/utils/queryHelpers';

function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation(
    createOptimisticUpdate({
      queryClient,
      entityKey: 'properties',
      mutationFn: async ({ id, data }) => {
        return await data.entities.Property.update(id, data);
      },
      onSuccess: () => {
        toast.success('Property updated');
      }
    })
  );
}
```

**Benefits:**
- Immediate UI feedback
- Automatic rollback on error
- Consistent patterns across codebase

## Database Query Optimization

### Best Practices

1. **Use Selective Queries**
   ```javascript
   // ❌ Bad - Fetches all columns
   const { data } = await supabase.from('properties').select('*');

   // ✅ Good - Only fetch needed columns
   const { data } = await supabase
     .from('properties')
     .select('id, name, address, status');
   ```

2. **Apply Filters Early**
   ```javascript
   // ✅ Filter on database side
   const { data } = await supabase
     .from('properties')
     .select('id, name, status')
     .eq('status', 'active')
     .limit(100);
   ```

3. **Use Pagination**
   ```javascript
   // ✅ Paginate large datasets
   const { data } = await supabase
     .from('inspections')
     .select('*')
     .range(startIndex, endIndex)
     .order('created_at', { ascending: false });
   ```

4. **Leverage Indexes**
   - Ensure frequently queried columns have indexes
   - Use composite indexes for multi-column queries
   - Monitor query performance with EXPLAIN ANALYZE

5. **Batch Operations**
   ```javascript
   // ✅ Batch insert instead of multiple single inserts
   const { data, error } = await supabase
     .from('participants')
     .upsert(payloads, { onConflict: 'legacy_id' });
   ```

## Error Boundaries

Error boundaries are implemented at the application root level:

```javascript
// App.jsx
<ErrorBoundary>
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <ErrorBoundary showDetails={import.meta.env.DEV}>
        <Pages />
      </ErrorBoundary>
    </AuthProvider>
  </QueryClientProvider>
</ErrorBoundary>
```

**Features:**
- Graceful error handling
- User-friendly error messages
- Retry functionality
- Detailed error logs in development mode

## Performance Monitoring

### Key Metrics to Track

1. **Bundle Sizes**
   - Run `npm run build` to analyze bundle sizes
   - Target: Keep main bundle under 300 kB gzipped

2. **Time to Interactive (TTI)**
   - Target: < 3 seconds on 3G networks

3. **First Contentful Paint (FCP)**
   - Target: < 1.5 seconds

4. **Query Performance**
   - Monitor slow queries (> 1 second)
   - Check query execution plans
   - Review n+1 query patterns

### Tools

- **Vite Build Analyzer**: Check bundle composition
- **React DevTools Profiler**: Identify render bottlenecks
- **Chrome DevTools**: Network and performance analysis
- **Supabase Dashboard**: Query performance monitoring

## Recommendations

### Immediate Actions

1. ✅ Implemented manual chunking for vendor libraries
2. ✅ Configured optimistic updates utilities
3. ✅ Set up error boundaries
4. ✅ Implemented lazy loading for all routes

### Future Optimizations

1. **Component-Level Code Splitting**
   - Lazy load heavy components within pages
   - Example: PDF viewer, chart components

2. **Image Optimization**
   - Implement lazy loading for images
   - Use modern formats (WebP, AVIF)
   - Add responsive images

3. **Service Worker**
   - Cache static assets
   - Offline support for critical features

4. **Database Indexes**
   - Review and optimize indexes based on query patterns
   - Add covering indexes for common queries

5. **CDN Integration**
   - Serve static assets from CDN
   - Reduce latency for global users

## Maintenance

### Regular Tasks

- **Monthly**: Review bundle sizes and identify growth areas
- **Quarterly**: Audit database indexes and query performance
- **Per Release**: Run performance benchmarks
- **Ongoing**: Monitor error rates and slow queries

### Performance Budget

| Metric | Budget | Current |
|--------|--------|---------|
| Main Bundle (gzipped) | < 300 kB | ~84 kB ✅ |
| Total Initial Load | < 500 kB | ~350 kB ✅ |
| Time to Interactive | < 3s | ~2s ✅ |
| Lighthouse Score | > 90 | TBD |

---

**Last Updated**: 2026-01-13
**Phase**: 4 - Architecture Modernization
