const STORAGE_VERSION = 'v1';
const STORAGE_PREFIX = 'inspect-pro:signalledger';
const DEFAULT_CONNECT_PATH = '/auth/connect';
const DEFAULT_ME_PATH = '/auth/me';
const DEFAULT_REVOKE_PATH = '/auth/revoke';
const DEFAULT_TIMELINE_PATH = '/timeline';
const DEFAULT_EVIDENCE_PATH = '/evidence';
const DEFAULT_AUDITS_PATH = '/audits';
const DEFAULT_STATUS_PATH = '/status';
const DEFAULT_TASKS_PATH = '/tasks';

export class SignalLedgerError extends Error {
  constructor(message, { status = null, code = null, details = null } = {}) {
    super(message);
    this.name = 'SignalLedgerError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const normalizeBaseUrl = (value) => {
  if (!value) return '';
  return String(value).trim().replace(/\/$/, '');
};

let currentSignalLedgerScope = {
  orgId: null,
  userId: null,
};

export const setSignalLedgerScope = ({ orgId = null, userId = null } = {}) => {
  currentSignalLedgerScope = {
    orgId: orgId || null,
    userId: userId || null,
  };
};

const getScope = () => currentSignalLedgerScope;

const getStorageKey = (scope = getScope()) => {
  const orgId = scope.orgId || 'no-org';
  const userId = scope.userId || 'no-user';
  return `${STORAGE_PREFIX}:${STORAGE_VERSION}:${orgId}:${userId}`;
};

const readStorage = (scope = getScope()) => {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(getStorageKey(scope));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeStorage = (connection, scope = getScope()) => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(getStorageKey(scope), JSON.stringify(connection));
  } catch {
    // Ignore storage errors, the in-memory state still works for the session.
  }
};

const clearStorage = (scope = getScope()) => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.removeItem(getStorageKey(scope));
  } catch {
    // Ignore storage errors.
  }
};

const serializeQuery = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null && item !== '') {
          searchParams.append(key, String(item));
        }
      });
      return;
    }

    searchParams.append(key, String(value));
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

const normalizeMetadata = (payload) => {
  if (!payload || typeof payload !== 'object') return {};
  return payload.metadata || payload.role_metadata || payload.auth_metadata || payload.data?.metadata || {};
};

const normalizeScopes = (payload) => {
  const rawScopes = payload?.scopes || payload?.scope || payload?.role_metadata?.scopes || payload?.metadata?.scopes || [];

  if (Array.isArray(rawScopes)) {
    return rawScopes.filter(Boolean).map((scope) => String(scope).trim());
  }

  if (typeof rawScopes === 'string') {
    return rawScopes.split(',').map((scope) => scope.trim()).filter(Boolean);
  }

  return [];
};

const normalizeConnectionResponse = (payload, fallback = {}) => {
  const data = payload?.data && typeof payload.data === 'object' ? payload.data : payload || {};
  const metadata = normalizeMetadata(data);
  const tenant = data.tenant || data.account || data.organization || {};

  return {
    baseUrl: normalizeBaseUrl(fallback.baseUrl || data.base_url || data.baseUrl),
    tenantId: data.tenant_id || data.tenantId || tenant.id || fallback.tenantId || null,
    tenantName: data.tenant_name || data.tenantName || tenant.name || tenant.label || fallback.tenantName || null,
    accountId: data.account_id || data.accountId || tenant.account_id || fallback.accountId || null,
    accountName: data.account_name || data.accountName || tenant.account_name || tenant.name || fallback.accountName || null,
    userId: data.user_id || data.userId || fallback.userId || null,
    orgId: data.org_id || data.orgId || fallback.orgId || null,
    role: data.role || metadata.role || metadata.permissions_role || fallback.role || null,
    roleMetadata: metadata,
    scopes: normalizeScopes(data),
    accessLevel: data.access_level || metadata.access_level || fallback.accessLevel || null,
    connectionId: data.connection_id || data.connectionId || null,
    tokenType: data.token_type || data.tokenType || 'Bearer',
    accessToken: data.access_token || data.accessToken || data.token || fallback.accessToken || null,
    refreshToken: data.refresh_token || data.refreshToken || null,
    expiresAt: data.expires_at || data.expiresAt || null,
    connectedAt: data.connected_at || data.connectedAt || fallback.connectedAt || new Date().toISOString(),
    verifiedAt: data.verified_at || data.verifiedAt || null,
    status: data.status || fallback.status || 'connected',
    scope: fallback.scope || null,
    label: data.label || data.connection_label || fallback.label || null,
    raw: data,
  };
};

const normalizeRequestError = async (response) => {
  let details = {};

  try {
    details = await response.json();
  } catch {
    details = {};
  }

  const message =
    details?.detail ||
    details?.message ||
    details?.error ||
    `SignalLedger request failed (${response.status})`;

  return new SignalLedgerError(message, {
    status: response.status,
    code: details?.code || details?.error_code || null,
    details,
  });
};

const requestJson = async (baseUrl, path, { token, method = 'GET', body, query, headers = {} } = {}) => {
  const url = `${normalizeBaseUrl(baseUrl)}${path}${serializeQuery(query)}`;
  const response = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw await normalizeRequestError(response);
  }

  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const normalizeListResponse = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.results)) return payload.results;
  if (Array.isArray(payload.records)) return payload.records;
  return [];
};

const buildConnectionPayload = ({ tenantId, accountId, connectionToken, connectionCode, clientName, label }) => ({
  tenant_id: tenantId || undefined,
  account_id: accountId || undefined,
  connection_token: connectionToken || undefined,
  connection_code: connectionCode || undefined,
  client: clientName || 'inspect-pro',
  label: label || 'Inspect Pro',
});

const createScopedConnection = (connection, scope) => ({
  ...connection,
  scope,
});

const loadConnection = (scope = getScope()) => readStorage(scope);

const saveConnection = (connection, scope = getScope()) => {
  const scopedConnection = createScopedConnection(connection, scope);
  writeStorage(scopedConnection, scope);
  return scopedConnection;
};

const clearConnection = (scope = getScope()) => {
  clearStorage(scope);
};

const ensureConnection = (scope = getScope()) => {
  const connection = loadConnection(scope);

  if (!connection?.baseUrl) {
    throw new SignalLedgerError('SignalLedger is not configured for this user.');
  }

  if (!connection.accessToken) {
    throw new SignalLedgerError('SignalLedger connection is disconnected.');
  }

  return connection;
};

const maybeMarkConnectionIssue = (error, scope = getScope()) => {
  const connection = loadConnection(scope);
  if (!connection) return null;

  const kind = String(error?.code || error?.details?.code || error?.details?.error_code || '')
    .toLowerCase();
  const message = String(error?.message || error?.details?.message || error?.details?.detail || '')
    .toLowerCase();

  let status = connection.status || 'error';
  if (kind.includes('wrong_tenant') || kind.includes('tenant_mismatch') || message.includes('wrong tenant')) {
    status = 'tenant_mismatch';
  } else if (kind.includes('revok') || message.includes('revok')) {
    status = 'revoked';
  } else if (kind.includes('invalid') || message.includes('invalid')) {
    status = 'invalid_token';
  } else if (kind.includes('expir') || message.includes('expir') || error?.status === 401) {
    status = 'expired';
  } else if (error?.status === 403) {
    status = 'forbidden';
  }

  const nextConnection = {
    ...connection,
    accessToken: (status === 'tenant_mismatch' || status === 'revoked' || status === 'expired' || status === 'unauthorized' || status === 'invalid_token') ? null : connection.accessToken,
    refreshToken: status === 'tenant_mismatch' || status === 'revoked' || status === 'expired' || status === 'unauthorized' || status === 'invalid_token' ? null : connection.refreshToken,
    status,
    verifiedAt: new Date().toISOString(),
  };
  writeStorage(nextConnection, scope);
  return nextConnection;
};

export const signalLedgerConnectionStore = {
  load: loadConnection,
  save: saveConnection,
  clear: clearConnection,
};

export const connectSignalLedger = async ({
  baseUrl,
  tenantId,
  accountId,
  connectionToken,
  connectionCode,
  clientName = 'inspect-pro',
  label = 'Inspect Pro',
  connectPath = DEFAULT_CONNECT_PATH,
  scope = getScope(),
} = {}) => {
  if (!baseUrl) {
    throw new SignalLedgerError('SignalLedger URL is required.');
  }

  if (!tenantId && !accountId) {
    throw new SignalLedgerError('A tenant or account identifier is required.');
  }

  if (!connectionToken && !connectionCode) {
    throw new SignalLedgerError('A SignalLedger connection token or code is required.');
  }

  const response = await requestJson(normalizeBaseUrl(baseUrl), connectPath, {
    method: 'POST',
    body: buildConnectionPayload({
      baseUrl,
      tenantId,
      accountId,
      connectionToken,
      connectionCode,
      clientName,
      label,
    }),
  });

  const connection = saveConnection(
    normalizeConnectionResponse(response, {
      baseUrl,
      tenantId,
      accountId,
      label,
      scope,
      status: 'connected',
    }),
    scope
  );

  return connection;
};

export const refreshSignalLedgerConnection = async ({ scope = getScope(), mePath = DEFAULT_ME_PATH } = {}) => {
  const connection = ensureConnection(scope);
  const response = await requestJson(connection.baseUrl, mePath, {
    token: connection.accessToken,
  });

  const nextConnection = saveConnection(
    normalizeConnectionResponse(response, {
      ...connection,
      scope,
      status: 'connected',
      verifiedAt: new Date().toISOString(),
    }),
    scope
  );

  return nextConnection;
};

export const revokeSignalLedgerConnection = async ({ scope = getScope(), revokePath = DEFAULT_REVOKE_PATH } = {}) => {
  const connection = loadConnection(scope);

  if (!connection) return null;

  if (connection.baseUrl && connection.accessToken) {
    try {
      await requestJson(connection.baseUrl, revokePath, {
        method: 'POST',
        token: connection.accessToken,
      });
    } catch (error) {
      if (!(error instanceof SignalLedgerError) || (error.status !== 401 && error.status !== 403 && error.status !== 404)) {
        throw error;
      }
    }
  }

  clearConnection(scope);
  return null;
};

const requestWithConnection = async (path, { method = 'GET', body, query, headers, scope = getScope(), allowUnauthed = false } = {}) => {
  const connection = allowUnauthed ? loadConnection(scope) : ensureConnection(scope);

  if (!connection?.baseUrl) {
    throw new SignalLedgerError('SignalLedger is not configured.');
  }

  try {
    return await requestJson(connection.baseUrl, path, {
      method,
      body,
      query,
      headers,
      token: connection.accessToken,
    });
  } catch (error) {
    if (error instanceof SignalLedgerError && (error.status === 401 || error.status === 403)) {
      maybeMarkConnectionIssue(error, scope);
    }
    throw error;
  }
};

export const listSignalLedgerTimeline = async (params = {}, options = {}) => {
  const payload = await requestWithConnection(DEFAULT_TIMELINE_PATH, { query: params, ...options });
  return normalizeListResponse(payload);
};

export const listSignalLedgerEvidence = async (params = {}, options = {}) => {
  const payload = await requestWithConnection(DEFAULT_EVIDENCE_PATH, { query: params, ...options });
  return normalizeListResponse(payload);
};

export const listSignalLedgerAudits = async (params = {}, options = {}) => {
  const payload = await requestWithConnection(DEFAULT_AUDITS_PATH, { query: params, ...options });
  return normalizeListResponse(payload);
};

export const listSignalLedgerStatus = async (params = {}, options = {}) => {
  const payload = await requestWithConnection(DEFAULT_STATUS_PATH, { query: params, ...options });
  return normalizeListResponse(payload);
};

export const listSignalLedgerTasks = async (params = {}, options = {}) => {
  const payload = await requestWithConnection(DEFAULT_TASKS_PATH, { query: params, ...options });
  return normalizeListResponse(payload);
};

export const getSignalLedgerMe = async (options = {}) => {
  const connection = await requestWithConnection(DEFAULT_ME_PATH, {
    allowUnauthed: false,
    ...options,
  });

  const scopedConnection = saveConnection(
    normalizeConnectionResponse(connection, {
      ...loadConnection(options.scope || getScope()),
      scope: options.scope || getScope(),
      status: 'connected',
      verifiedAt: new Date().toISOString(),
    }),
    options.scope || getScope()
  );

  return scopedConnection;
};

export const createSignalLedgerIntegration = () => ({
  getConnection: () => loadConnection(getScope()),
  connect: (params = {}) => connectSignalLedger({ ...params, scope: getScope() }),
  me: (params = {}) => getSignalLedgerMe({ ...params, scope: getScope() }),
  refresh: (params = {}) => refreshSignalLedgerConnection({ ...params, scope: getScope() }),
  disconnect: (params = {}) => revokeSignalLedgerConnection({ ...params, scope: getScope() }),
  timeline: {
    list: (params = {}) => listSignalLedgerTimeline(params, { scope: getScope() }),
  },
  evidence: {
    list: (params = {}) => listSignalLedgerEvidence(params, { scope: getScope() }),
  },
  audits: {
    list: (params = {}) => listSignalLedgerAudits(params, { scope: getScope() }),
  },
  status: {
    list: (params = {}) => listSignalLedgerStatus(params, { scope: getScope() }),
  },
  tasks: {
    list: (params = {}) => listSignalLedgerTasks(params, { scope: getScope() }),
  },
});

export const signalLedgerRequest = requestJson;
export const signalLedgerNormalizeConnection = normalizeConnectionResponse;
export const signalLedgerNormalizeErrorKind = maybeMarkConnectionIssue;
