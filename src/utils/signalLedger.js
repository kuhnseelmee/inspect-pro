const ADMIN_ROLES = new Set(['admin', 'super_admin', 'compliance', 'compliance_officer', 'auditor']);
const READ_ONLY_ROLES = new Set(['read_only', 'readonly', 'viewer', 'reader']);
const WRITE_ROLES = new Set(['operator', 'manager', 'coordinator', 'editor']);

const VIEW_SCOPE_MAP = {
  timeline: 'timeline:read',
  evidence: 'evidence:read',
  audits: 'audits:read',
  status: 'status:read',
  tasks: 'tasks:read',
};

const WRITE_SCOPE_MAP = {
  tasks: 'tasks:write',
};

const normalizeRoleString = (role) => {
  if (!role) return '';
  return String(role).trim().toLowerCase().replace(/\s+/g, '_');
};

const extractRole = (roleOrMetadata) => {
  if (!roleOrMetadata) return '';
  if (typeof roleOrMetadata === 'string') return normalizeRoleString(roleOrMetadata);

  const metadata = roleOrMetadata.roleMetadata || roleOrMetadata.metadata || roleOrMetadata;
  return normalizeRoleString(
    metadata?.role ||
      metadata?.access_role ||
      metadata?.role_name ||
      metadata?.permissions_role ||
      roleOrMetadata.role
  );
};

const extractScopes = (roleOrMetadata) => {
  if (!roleOrMetadata) return [];
  if (Array.isArray(roleOrMetadata)) return roleOrMetadata.map(normalizeRoleString);
  if (typeof roleOrMetadata === 'string') return [];

  const metadata = roleOrMetadata.roleMetadata || roleOrMetadata.metadata || roleOrMetadata;
  const scopes = metadata?.scopes || roleOrMetadata.scopes || metadata?.scope || roleOrMetadata.scope;

  if (Array.isArray(scopes)) {
    return scopes.map(normalizeRoleString);
  }

  if (typeof scopes === 'string') {
    return scopes
      .split(',')
      .map((scope) => normalizeRoleString(scope))
      .filter(Boolean);
  }

  return [];
};

export function normalizeSignalLedgerRole(roleOrMetadata) {
  const role = extractRole(roleOrMetadata);

  if (ADMIN_ROLES.has(role)) return 'compliance';
  if (READ_ONLY_ROLES.has(role)) return 'read_only';
  if (WRITE_ROLES.has(role)) return 'operator';
  if (!role) return 'unknown';

  return role;
}

export function getSignalLedgerAccessLevel(roleOrMetadata) {
  const role = normalizeSignalLedgerRole(roleOrMetadata);

  if (role === 'compliance') return 'full';
  if (role === 'read_only') return 'read_only';
  if (role === 'operator') return 'standard';
  return 'limited';
}

export function getSignalLedgerRoleLabel(roleOrMetadata) {
  const role = normalizeSignalLedgerRole(roleOrMetadata);

  switch (role) {
    case 'compliance':
      return 'Compliance / Admin';
    case 'read_only':
      return 'Read Only';
    case 'operator':
      return 'Operator';
    case 'unknown':
      return 'Unknown';
    default:
      return role
        .split('_')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
  }
}

export function canManageSignalLedgerConnection(roleOrMetadata) {
  return getSignalLedgerAccessLevel(roleOrMetadata) === 'full';
}

export function canViewSignalLedgerData(roleOrMetadata) {
  return getSignalLedgerAccessLevel(roleOrMetadata) !== 'unknown';
}

export function canEditSignalLedgerData(roleOrMetadata) {
  return getSignalLedgerAccessLevel(roleOrMetadata) === 'full';
}

export function getSignalLedgerScopes(roleOrMetadata) {
  return extractScopes(roleOrMetadata);
}

export function hasSignalLedgerScope(roleOrMetadata, scope) {
  if (!scope) return false;

  const normalizedScope = normalizeRoleString(scope);
  const role = normalizeSignalLedgerRole(roleOrMetadata);
  if (role === 'compliance') return true;

  const scopes = new Set(getSignalLedgerScopes(roleOrMetadata));
  return scopes.has(normalizedScope);
}

export function canAccessSignalLedgerView(roleOrMetadata, viewName) {
  if (!viewName) return false;

  const role = normalizeSignalLedgerRole(roleOrMetadata);
  if (role === 'compliance') return true;

  const readScope = VIEW_SCOPE_MAP[viewName];
  if (!readScope) return false;

  return hasSignalLedgerScope(roleOrMetadata, readScope);
}

export function canWriteSignalLedgerView(roleOrMetadata, viewName) {
  if (!viewName) return false;

  const role = normalizeSignalLedgerRole(roleOrMetadata);
  if (role === 'compliance') return true;

  const writeScope = WRITE_SCOPE_MAP[viewName];
  if (!writeScope) return false;

  return hasSignalLedgerScope(roleOrMetadata, writeScope);
}

export function getSignalLedgerAllowedViews(roleOrMetadata) {
  return Object.keys(VIEW_SCOPE_MAP).filter((viewName) => canAccessSignalLedgerView(roleOrMetadata, viewName));
}

export function classifySignalLedgerError(error) {
  const code = normalizeRoleString(error?.code || error?.details?.code || error?.details?.error_code);
  const status = error?.status || error?.details?.status || null;
  const message = normalizeRoleString(error?.message || error?.details?.message || error?.details?.detail);

  if (code.includes('wrong_tenant') || code.includes('tenant_mismatch') || message.includes('wrong_tenant')) {
    return 'wrong_tenant';
  }

  if (code.includes('revok') || message.includes('revok')) {
    return 'revoked';
  }

  if (code.includes('invalid') || message.includes('invalid')) {
    return 'invalid_token';
  }

  if (code.includes('expir') || message.includes('expir') || status === 401) {
    return 'expired';
  }

  if (status === 403 || code.includes('forbidden')) {
    return 'forbidden';
  }

  if (status === 401 || code.includes('unauthorized')) {
    return 'unauthorized';
  }

  return 'unknown';
}
