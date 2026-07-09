import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SignalLedgerError,
  connectSignalLedger,
  getSignalLedgerMe,
  listSignalLedgerTimeline,
  refreshSignalLedgerConnection,
  revokeSignalLedgerConnection,
  setSignalLedgerScope,
  signalLedgerConnectionStore,
} from '@/api/signalLedgerClient';

const makeResponse = ({ status = 200, body = null } = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  json: vi.fn(async () => body),
  text: vi.fn(async () => (body === null ? '' : JSON.stringify(body))),
});

describe('signalLedgerClient', () => {
  beforeEach(() => {
    localStorage.clear();
    setSignalLedgerScope({ orgId: 'org-1', userId: 'user-1' });
    vi.restoreAllMocks();
  });

  it('connects and persists a scoped bearer token connection', async () => {
    const responseBody = {
      accessToken: 'abc123',
      tokenType: 'Bearer',
      expiresAt: '2026-01-01T00:00:00.000Z',
      tenantId: 'tenant-1',
      tenantName: 'Tenant One',
      accountId: 'account-1',
      accountName: 'Account One',
      integrationId: 'integration-1',
      role: 'compliance',
      roleMetadata: { scopes: ['timeline:read', 'evidence:read', 'tasks:write'] },
      scopes: ['timeline:read', 'evidence:read', 'tasks:write'],
    };

    const fetchMock = vi.fn(async () => makeResponse({ body: responseBody }));
    vi.stubGlobal('fetch', fetchMock);

    const connection = await connectSignalLedger({
      baseUrl: 'https://signal.example.com',
      tenantId: 'tenant-1',
      connectionToken: 'one-time-token',
      label: 'Inspect Pro',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://signal.example.com/auth/connect');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      tenant_id: 'tenant-1',
      connection_token: 'one-time-token',
      label: 'Inspect Pro',
      client: 'inspect-pro',
    });
    expect(connection.accessToken).toBe('abc123');
    expect(connection.tokenType).toBe('Bearer');
    expect(connection.role).toBe('compliance');
    expect(signalLedgerConnectionStore.load()).toMatchObject({
      accessToken: 'abc123',
      tenantId: 'tenant-1',
      scope: { orgId: 'org-1', userId: 'user-1' },
    });
  });

  it('verifies the connection with /auth/me using the bearer token', async () => {
    signalLedgerConnectionStore.save({
      baseUrl: 'https://signal.example.com',
      accessToken: 'abc123',
      tokenType: 'Bearer',
      tenantId: 'tenant-1',
      scope: {},
    });

    const meBody = {
      accessToken: 'abc123',
      tenantId: 'tenant-1',
      tenantName: 'Tenant One',
      accountId: 'account-1',
      role: 'read_only',
      roleMetadata: { scopes: ['timeline:read'] },
      scopes: ['timeline:read'],
    };

    const fetchMock = vi.fn(async () => makeResponse({ body: meBody }));
    vi.stubGlobal('fetch', fetchMock);

    const verified = await refreshSignalLedgerConnection();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://signal.example.com/auth/me');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc123');
    expect(verified.role).toBe('read_only');
    expect(verified.scopes).toEqual(['timeline:read']);
  });

  it('returns the same verified state when using getSignalLedgerMe', async () => {
    signalLedgerConnectionStore.save({
      baseUrl: 'https://signal.example.com',
      accessToken: 'abc123',
      tokenType: 'Bearer',
      tenantId: 'tenant-1',
      scope: {},
    });

    const meBody = {
      accessToken: 'abc123',
      tenantId: 'tenant-1',
      accountId: 'account-1',
      role: 'operator',
      roleMetadata: { scopes: ['timeline:read', 'tasks:read'] },
      scopes: ['timeline:read', 'tasks:read'],
    };

    vi.stubGlobal('fetch', vi.fn(async () => makeResponse({ body: meBody })));

    const verified = await getSignalLedgerMe();

    expect(verified.role).toBe('operator');
    expect(verified.scopes).toEqual(['timeline:read', 'tasks:read']);
  });

  it('disconnects cleanly via revoke and clears local storage', async () => {
    signalLedgerConnectionStore.save({
      baseUrl: 'https://signal.example.com',
      accessToken: 'abc123',
      tokenType: 'Bearer',
      tenantId: 'tenant-1',
      scope: {},
    });

    const fetchMock = vi.fn(async () => makeResponse({ status: 204, body: null }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await revokeSignalLedgerConnection();

    expect(result).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://signal.example.com/auth/revoke');
    expect(signalLedgerConnectionStore.load()).toBeNull();
  });

  it('marks a connection as tenant_mismatch on wrong-tenant data requests', async () => {
    signalLedgerConnectionStore.save({
      baseUrl: 'https://signal.example.com',
      accessToken: 'abc123',
      tokenType: 'Bearer',
      tenantId: 'tenant-1',
      scope: {},
    });

    const errorBody = { code: 'WRONG_TENANT', detail: 'Tenant mismatch' };
    vi.stubGlobal('fetch', vi.fn(async () => makeResponse({ status: 403, body: errorBody })));

    await expect(listSignalLedgerTimeline({ limit: 1 })).rejects.toMatchObject({
      name: 'SignalLedgerError',
      status: 403,
    });

    expect(signalLedgerConnectionStore.load()).toMatchObject({
      status: 'tenant_mismatch',
      accessToken: null,
      refreshToken: null,
    });
  });

  it('marks a connection as revoked when the token has been revoked', async () => {
    signalLedgerConnectionStore.save({
      baseUrl: 'https://signal.example.com',
      accessToken: 'abc123',
      tokenType: 'Bearer',
      tenantId: 'tenant-1',
      scope: {},
    });

    vi.stubGlobal('fetch', vi.fn(async () => makeResponse({ status: 401, body: { code: 'TOKEN_REVOKED' } })));

    await expect(listSignalLedgerTimeline({ limit: 1 })).rejects.toBeInstanceOf(SignalLedgerError);

    expect(signalLedgerConnectionStore.load()).toMatchObject({
      status: 'revoked',
      accessToken: null,
    });
  });

  it('marks a connection as invalid_token when the bearer token is rejected', async () => {
    signalLedgerConnectionStore.save({
      baseUrl: 'https://signal.example.com',
      accessToken: 'abc123',
      tokenType: 'Bearer',
      tenantId: 'tenant-1',
      scope: {},
    });

    vi.stubGlobal('fetch', vi.fn(async () => makeResponse({ status: 401, body: { code: 'INVALID_TOKEN' } })));

    await expect(listSignalLedgerTimeline({ limit: 1 })).rejects.toBeInstanceOf(SignalLedgerError);

    expect(signalLedgerConnectionStore.load()).toMatchObject({
      status: 'invalid_token',
      accessToken: null,
    });
  });
});
