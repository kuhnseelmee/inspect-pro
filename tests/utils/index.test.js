// tests/utils/index.test.js
import { describe, it, expect } from 'vitest';
import { createPageUrl } from '@/utils/index.ts';

describe('createPageUrl', () => {
  it('should convert page name to lowercase URL', () => {
    expect(createPageUrl('Dashboard')).toBe('/dashboard');
    expect(createPageUrl('AIAssistant')).toBe('/aiassistant');
    expect(createPageUrl('ContractorPortal')).toBe('/contractorportal');
  });

  it('should replace spaces with hyphens', () => {
    expect(createPageUrl('Property Dashboard')).toBe('/property-dashboard');
    expect(createPageUrl('Work Orders')).toBe('/work-orders');
    expect(createPageUrl('Inspection Report')).toBe('/inspection-report');
  });

  it('should handle mixed case with spaces', () => {
    expect(createPageUrl('Work Order Dashboard')).toBe('/work-order-dashboard');
    expect(createPageUrl('Maintenance Schedules')).toBe('/maintenance-schedules');
  });

  it('should handle empty string', () => {
    expect(createPageUrl('')).toBe('/');
  });

  it('should handle already lowercase names', () => {
    expect(createPageUrl('dashboard')).toBe('/dashboard');
    expect(createPageUrl('properties')).toBe('/properties');
  });

  it('should handle multiple consecutive spaces', () => {
    expect(createPageUrl('Work  Order  Dashboard')).toBe('/work--order--dashboard');
  });
});
