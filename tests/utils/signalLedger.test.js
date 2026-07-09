import { describe, expect, it } from 'vitest';
import {
  canAccessSignalLedgerView,
  canManageSignalLedgerConnection,
  canWriteSignalLedgerView,
  classifySignalLedgerError,
  getSignalLedgerAllowedViews,
  getSignalLedgerRoleLabel,
  getSignalLedgerScopes,
  normalizeSignalLedgerRole,
} from '@/utils/signalLedger';

describe('signalLedger helpers', () => {
  it('normalizes common roles to stable access classes', () => {
    expect(normalizeSignalLedgerRole('admin')).toBe('compliance');
    expect(normalizeSignalLedgerRole('viewer')).toBe('read_only');
    expect(normalizeSignalLedgerRole('operator')).toBe('operator');
  });

  it('extracts scopes from connection metadata', () => {
    const connection = {
      roleMetadata: {
        scopes: ['timeline:read', 'evidence:read', 'tasks:write'],
      },
    };

    expect(getSignalLedgerScopes(connection)).toEqual(['timeline:read', 'evidence:read', 'tasks:write']);
  });

  it('derives allowed views from scopes', () => {
    const connection = {
      role: 'read_only',
      roleMetadata: {
        scopes: ['timeline:read', 'evidence:read', 'audits:read', 'status:read', 'tasks:read'],
      },
    };

    expect(getSignalLedgerAllowedViews(connection)).toEqual([
      'timeline',
      'evidence',
      'audits',
      'status',
      'tasks',
    ]);
    expect(canAccessSignalLedgerView(connection, 'timeline')).toBe(true);
    expect(canWriteSignalLedgerView(connection, 'tasks')).toBe(false);
  });

  it('allows task writes only when the write scope is present', () => {
    const connection = {
      role: 'operator',
      roleMetadata: {
        scopes: ['timeline:read', 'tasks:read', 'tasks:write'],
      },
    };

    expect(canManageSignalLedgerConnection(connection)).toBe(false);
    expect(canAccessSignalLedgerView(connection, 'tasks')).toBe(true);
    expect(canWriteSignalLedgerView(connection, 'tasks')).toBe(true);
  });

  it('returns human-friendly role labels', () => {
    expect(getSignalLedgerRoleLabel('compliance')).toBe('Compliance / Admin');
    expect(getSignalLedgerRoleLabel('read_only')).toBe('Read Only');
  });

  it('classifies auth and tenancy failures explicitly', () => {
    expect(classifySignalLedgerError({ status: 401, code: 'TOKEN_EXPIRED' })).toBe('expired');
    expect(classifySignalLedgerError({ status: 401, code: 'INVALID_TOKEN' })).toBe('invalid_token');
    expect(classifySignalLedgerError({ status: 401, code: 'TOKEN_REVOKED' })).toBe('revoked');
    expect(classifySignalLedgerError({ status: 403, code: 'WRONG_TENANT' })).toBe('wrong_tenant');
    expect(classifySignalLedgerError({ status: 403, code: 'FORBIDDEN' })).toBe('forbidden');
  });
});

