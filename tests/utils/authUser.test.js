// tests/utils/authUser.test.js
import { describe, it, expect } from 'vitest';
import {
  getAuthMetadata,
  getAuthUserFullName,
  getAuthUserRole,
  getAuthAccountType
} from '@/utils/authUser';

describe('getAuthMetadata', () => {
  it('should return user_metadata when present', () => {
    const user = { user_metadata: { role: 'admin' } };
    expect(getAuthMetadata(user)).toEqual({ role: 'admin' });
  });

  it('should return empty object when user_metadata is missing', () => {
    const user = {};
    expect(getAuthMetadata(user)).toEqual({});
  });

  it('should return empty object when user is null/undefined', () => {
    expect(getAuthMetadata(null)).toEqual({});
    expect(getAuthMetadata(undefined)).toEqual({});
  });
});

describe('getAuthUserFullName', () => {
  it('should return full_name from user_metadata', () => {
    const user = {
      user_metadata: { full_name: 'John Doe' },
      email: 'john@example.com'
    };
    expect(getAuthUserFullName(user)).toBe('John Doe');
  });

  it('should fallback to user.full_name', () => {
    const user = {
      full_name: 'Jane Smith',
      email: 'jane@example.com'
    };
    expect(getAuthUserFullName(user)).toBe('Jane Smith');
  });

  it('should fallback to email', () => {
    const user = { email: 'test@example.com' };
    expect(getAuthUserFullName(user)).toBe('test@example.com');
  });

  it('should return empty string when all fields are missing', () => {
    const user = {};
    expect(getAuthUserFullName(user)).toBe('');
  });
});

describe('getAuthUserRole', () => {
  it('should return "basic" when user is null/undefined', () => {
    expect(getAuthUserRole(null)).toBe('basic');
    expect(getAuthUserRole(undefined)).toBe('basic');
  });

  it('should return "admin" when role is admin in metadata', () => {
    const user = { user_metadata: { role: 'admin' } };
    expect(getAuthUserRole(user)).toBe('admin');
  });

  it('should return "admin" when role is admin on user object', () => {
    const user = { role: 'admin' };
    expect(getAuthUserRole(user)).toBe('admin');
  });

  it('should return permissions_role when present', () => {
    const user = {
      user_metadata: { permissions_role: 'inspector' },
      role: 'basic'
    };
    expect(getAuthUserRole(user)).toBe('inspector');
  });

  it('should return role when no admin or permissions_role', () => {
    const user = { user_metadata: { role: 'manager' } };
    expect(getAuthUserRole(user)).toBe('manager');
  });

  it('should return "inspector" for inspector account_type', () => {
    const user = { user_metadata: { account_type: 'inspector' } };
    expect(getAuthUserRole(user)).toBe('inspector');
  });

  it('should return "contractor" for contractor account_type', () => {
    const user = { user_metadata: { account_type: 'contractor' } };
    expect(getAuthUserRole(user)).toBe('contractor');
  });

  it('should return "basic" as default fallback', () => {
    const user = { user_metadata: {} };
    expect(getAuthUserRole(user)).toBe('basic');
  });
});

describe('getAuthAccountType', () => {
  it('should return account_type from user_metadata', () => {
    const user = { user_metadata: { account_type: 'inspector' } };
    expect(getAuthAccountType(user)).toBe('inspector');
  });

  it('should fallback to user.account_type', () => {
    const user = { account_type: 'contractor' };
    expect(getAuthAccountType(user)).toBe('contractor');
  });

  it('should return "standard" as default', () => {
    const user = {};
    expect(getAuthAccountType(user)).toBe('standard');
  });
});
