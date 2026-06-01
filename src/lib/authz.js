import { getAuthAccountType, getAuthUserRole, getAuthMetadata } from '@/utils/authUser';

export const TENANT_SCOPED_TABLES = new Set([
  'participants',
  'staff',
  'properties',
  'contacts',
  'work_orders',
  'inspections',
  'contracts',
  'performance_reviews',
  'notifications',
  'entry_notices',
  'auto_link_configs',
  'custom_entity_types',
  'document_templates',
  'content_blocks',
  'generated_documents',
  'tag_categories',
  'document_ai_configs',
  'maintenance_reminder_configs',
  'documents',
  'form_submissions',
  'leases',
  'tenancy_agreements',
  'inspection_templates',
  'work_order_drafts',
  'knowledge_sources',
  'agent_rag_bindings',
  'tasks',
  'qa_sessions',
]);

export const DEFAULT_RESOURCE_SCOPE_RULES = {
  participants: {
    orgRequired: true,
    ownerFields: ['created_by_id'],
    memberFields: ['assigned_staff_ids'],
    peerFields: ['staff_id'],
  },
  staff: {
    orgRequired: true,
    ownerFields: ['user_id', 'created_by_id'],
    memberFields: ['assigned_staff_ids'],
  },
  properties: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'manager_id', 'owner_id'],
  },
  work_orders: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'requested_by_id', 'assigned_to_id', 'recipient_id'],
    memberFields: ['assigned_staff_ids', 'watcher_ids'],
  },
  inspections: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'inspector_id'],
    memberFields: ['assigned_staff_ids'],
  },
  contracts: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'uploaded_by_id', 'signed_by_id'],
  },
  documents: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'uploaded_by_id', 'owner_id', 'recipient_id'],
    publicFields: ['access_level', 'visibility'],
  },
  notifications: {
    orgRequired: true,
    ownerFields: ['recipient_id', 'created_by_id'],
  },
  entry_notices: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'issued_by_id'],
  },
  leases: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'manager_id'],
    memberFields: ['tenant_ids'],
  },
  tenancy_agreements: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'manager_id'],
    memberFields: ['tenant_ids'],
  },
  inspection_templates: {
    orgRequired: true,
    ownerFields: ['created_by_id'],
  },
  work_order_drafts: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'updated_by_id'],
    memberFields: ['assigned_staff_ids'],
  },
  qa_sessions: {
    orgRequired: true,
    ownerFields: ['created_by_id', 'user_id'],
  },
};

export function getUserRole(user) {
  return getAuthUserRole(user);
}

export function getUserPermissionsRole(user) {
  const metadata = getAuthMetadata(user);
  return metadata.permissions_role || user?.permissions_role || getUserRole(user);
}

export function getUserTenantId(user, profile = null) {
  return profile?.org_id || getAuthMetadata(user)?.org_id || user?.org_id || null;
}

export function buildAuthzContext(user, profile = null) {
  const metadata = getAuthMetadata(user);
  const role = getUserRole(user);
  const permissionsRole = getUserPermissionsRole(user);
  const accountType = getAuthAccountType(user);
  const orgId = getUserTenantId(user, profile);

  return {
    userId: user?.id ?? null,
    orgId,
    role,
    permissionsRole,
    accountType,
    metadata,
    isAuthenticated: Boolean(user),
    isAdmin: ['admin', 'org_admin', 'super_admin'].includes(role),
  };
}

export function getResourceScopeRules(resource) {
  return DEFAULT_RESOURCE_SCOPE_RULES[resource] || {
    orgRequired: TENANT_SCOPED_TABLES.has(resource),
    ownerFields: ['created_by_id', 'created_by', 'owner_id', 'user_id'],
    memberFields: ['assigned_staff_ids', 'assigned_user_ids'],
    publicFields: ['access_level', 'visibility'],
  };
}

function includesId(candidate, value) {
  if (!candidate || value == null) return false;
  if (Array.isArray(candidate)) return candidate.map(String).includes(String(value));
  return String(candidate) === String(value);
}

function hasPublicAccess(record) {
  const accessLevel = String(record?.access_level || record?.visibility || '').toLowerCase();
  return accessLevel === 'public' || accessLevel === 'authenticated';
}

export function canAccessRecord(user, resource, action, record = null, profile = null) {
  if (!user) return false;

  const context = buildAuthzContext(user, profile);
  const rules = getResourceScopeRules(resource);

  if (context.isAdmin) return true;

  if (rules.orgRequired) {
    const recordOrgId = record?.org_id || record?.tenant_id || null;
    if (recordOrgId && context.orgId && String(recordOrgId) !== String(context.orgId)) {
      return false;
    }
    if (!context.orgId) {
      return false;
    }
  }

  if (action === 'view' && record && hasPublicAccess(record)) {
    return true;
  }

  const userId = context.userId;
  const metadata = context.metadata || {};

  const ownerFields = rules.ownerFields || [];
  if (record && ownerFields.some((field) => includesId(record[field], userId))) {
    return true;
  }

  const memberFields = rules.memberFields || [];
  const staffIdCandidates = [
    userId,
    metadata.staff_id,
    metadata.linked_staff_id,
    metadata.staff_member_id,
  ].filter(Boolean);

  if (record && memberFields.some((field) => {
    const candidate = record[field];
    return staffIdCandidates.some((value) => includesId(candidate, value));
  })) {
    return true;
  }

  return false;
}

export function canAccessTenantScope(user, resource, action, record = null, profile = null) {
  const context = buildAuthzContext(user, profile);
  if (!context.isAuthenticated) return false;
  if (context.isAdmin) return true;

  const rules = getResourceScopeRules(resource);
  if (rules.orgRequired && !context.orgId) {
    return false;
  }

  if (record) {
    return canAccessRecord(user, resource, action, record, profile);
  }

  return true;
}

export function canAccessRoute(user, access = {}, profile = null) {
  const context = buildAuthzContext(user, profile);
  if (!context.isAuthenticated) return false;
  if (context.isAdmin) return true;

  const {
    roles = [],
    accountTypes = [],
    requireOrg = true,
  } = access || {};

  if (requireOrg && !context.orgId) {
    return false;
  }

  if (roles.length > 0 && !roles.includes(context.role) && !roles.includes(context.permissionsRole)) {
    return false;
  }

  if (accountTypes.length > 0 && !accountTypes.includes(context.accountType)) {
    return false;
  }

  return true;
}
