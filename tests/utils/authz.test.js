import { describe, it, expect } from 'vitest';
import { buildAuthzContext, canAccessRecord, canAccessRoute, canAccessTenantScope } from '@/lib/authz';
import { canAccess, hasPermission } from '@/components/utils/permissions.jsx';

const baseUser = {
  id: 'user-1',
  user_metadata: {
    role: 'property_manager',
    permissions_role: 'property_manager',
    full_name: 'Test User',
  },
};

describe('authz', () => {
  it('builds a tenant-aware context from user and profile data', () => {
    const context = buildAuthzContext(baseUser, { org_id: 'org-1' });

    expect(context.userId).toBe('user-1');
    expect(context.orgId).toBe('org-1');
    expect(context.role).toBe('property_manager');
    expect(context.permissionsRole).toBe('property_manager');
    expect(context.isAuthenticated).toBe(true);
  });

  it('treats org_admin as an admin-level role', () => {
    const context = buildAuthzContext(
      {
        id: 'user-2',
        user_metadata: {
          role: 'org_admin',
          permissions_role: 'org_admin',
        },
      },
      { org_id: 'org-1' }
    );

    expect(context.isAdmin).toBe(true);
  });

  it('blocks cross-tenant access for org-scoped records', () => {
    const allowed = canAccessRecord(
      baseUser,
      'work_orders',
      'view',
      { id: 'wo-1', org_id: 'org-1', created_by_id: 'user-1' },
      { org_id: 'org-1' }
    );
    const denied = canAccessRecord(
      baseUser,
      'work_orders',
      'view',
      { id: 'wo-2', org_id: 'org-2' },
      { org_id: 'org-1' }
    );

    expect(allowed).toBe(true);
    expect(denied).toBe(false);
  });

  it('allows record-level access when the user is the owner', () => {
    const allowed = canAccessRecord(
      baseUser,
      'documents',
      'edit',
      { id: 'doc-1', org_id: 'org-1', created_by_id: 'user-1' },
      { org_id: 'org-1' }
    );

    expect(allowed).toBe(true);
  });

  it('requires a tenant context for tenant-scoped resources', () => {
    expect(canAccessTenantScope(baseUser, 'documents', 'view', null, { org_id: 'org-1' })).toBe(true);
    expect(canAccessTenantScope(baseUser, 'documents', 'view', null, null)).toBe(false);
  });

  it('uses route access metadata for page-level authorization', () => {
    expect(canAccessRoute(baseUser, { roles: ['property_manager'] }, { org_id: 'org-1' })).toBe(true);
    expect(canAccessRoute(baseUser, { roles: ['admin'] }, { org_id: 'org-1' })).toBe(false);
    expect(canAccessRoute(baseUser, { roles: ['property_manager'] }, null)).toBe(false);
  });

  it('preserves RBAC checks while adding ABAC checks', () => {
    expect(hasPermission(baseUser, 'properties', 'edit')).toBe(true);
    expect(canAccess(
      baseUser,
      'properties',
      'edit',
      { id: 'prop-1', org_id: 'org-1', created_by_id: 'user-1' },
      null,
      { org_id: 'org-1' }
    )).toBe(true);
    expect(canAccess(
      baseUser,
      'properties',
      'edit',
      { id: 'prop-2', org_id: 'org-2' },
      null,
      { org_id: 'org-1' }
    )).toBe(false);
  });
});
