// tests/utils/routes.test.js
import { describe, it, expect } from 'vitest';
import { PAGE_NAMES, routeConfig, generateRoutes } from '@/utils/routes.jsx';

describe('PAGE_NAMES', () => {
  it('should export an array of page names', () => {
    expect(Array.isArray(PAGE_NAMES)).toBe(true);
    expect(PAGE_NAMES.length).toBeGreaterThan(0);
  });

  it('should contain expected page names', () => {
    expect(PAGE_NAMES).toContain('Dashboard');
    expect(PAGE_NAMES).toContain('Properties');
    expect(PAGE_NAMES).toContain('Inspections');
    expect(PAGE_NAMES).toContain('WorkOrders');
  });

  it('should have all page names in PascalCase', () => {
    PAGE_NAMES.forEach(name => {
      expect(name[0]).toMatch(/[A-Z]/);
      expect(name).not.toContain(' ');
      expect(name).not.toContain('-');
    });
  });
});

describe('routeConfig', () => {
  it('should export an array of route configurations', () => {
    expect(Array.isArray(routeConfig)).toBe(true);
    expect(routeConfig.length).toBeGreaterThan(0);
  });

  it('should have valid route structure', () => {
    routeConfig.forEach(route => {
      expect(route).toHaveProperty('path');
      expect(route).toHaveProperty('element');
      expect(typeof route.path).toBe('string');
      expect(route.path).toMatch(/^\//);
    });
  });

  it('should have all paths in lowercase', () => {
    routeConfig.forEach(route => {
      if (route.path !== '/' && !route.path.includes(':')) {
        expect(route.path).toBe(route.path.toLowerCase());
      }
    });
  });

  it('should not have duplicate paths', () => {
    const paths = routeConfig.map(r => r.path);
    const uniquePaths = new Set(paths);
    expect(paths.length).toBe(uniquePaths.size);
  });

  it('should include root path', () => {
    const rootRoute = routeConfig.find(r => r.path === '/');
    expect(rootRoute).toBeDefined();
  });
});

describe('generateRoutes', () => {
  it('should return an array of Route elements', () => {
    const routes = generateRoutes();
    expect(Array.isArray(routes)).toBe(true);
    expect(routes.length).toBe(routeConfig.length);
  });

  it('should generate React elements', () => {
    const routes = generateRoutes();
    routes.forEach(route => {
      expect(route).toHaveProperty('type');
      expect(route).toHaveProperty('props');
      expect(route.props).toHaveProperty('path');
      expect(route.props).toHaveProperty('element');
    });
  });
});
