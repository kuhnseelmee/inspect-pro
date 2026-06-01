import { getAuthAccountType } from '@/utils/authUser';
import {
  buildAuthzContext,
  canAccessRecord,
  getResourceScopeRules,
  getUserRole as getAuthzUserRole,
} from '@/lib/authz';

/**
 * Permission utility for role-based access control
 * Centralizes all permission checks across the application
 */

// Default permission matrix for each role
export const DEFAULT_PERMISSIONS = {
  admin: {
    properties: { view: true, create: true, edit: true, delete: true },
    inspections: { view: true, create: true, edit: true, delete: true, perform: true },
    work_orders: { view: true, create: true, edit: true, delete: true, assign: true, approve: true },
    logs: { view: true, create: true, edit: true, delete: true },
    staff: { view: true, create: true, edit: true, delete: true },
    contractors: { view: true, create: true, edit: true, delete: true, manage_all: true },
    templates: { view: true, create: true, edit: true, delete: true },
    settings: { view: true, edit_automation: true, manage_roles: true },
    entry_notices: { view: true, create: true, edit: true, delete: true, manual_override: true }
  },
  property_manager: {
    properties: { view: true, create: true, edit: true, delete: false },
    inspections: { view: true, create: true, edit: true, delete: false, perform: false },
    work_orders: { view: true, create: true, edit: true, delete: false, assign: true, approve: true },
    logs: { view: true, create: true, edit: true, delete: false },
    staff: { view: true, create: false, edit: false, delete: false },
    contractors: { view: true, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false }
  },
  inspector: {
    properties: { view: true, create: true, edit: true, delete: false },
    inspections: { view: true, create: false, edit: true, delete: false, perform: true },
    work_orders: { view: true, create: false, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: false, edit: false, delete: false },
    staff: { view: false, create: false, edit: false, delete: false },
    contractors: { view: false, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false }
  },
  contractor_admin: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: true, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: false, edit: true, delete: false, assign: true, approve: false },
    logs: { view: true, create: false, edit: false, delete: false },
    staff: { view: true, create: false, edit: false, delete: false },
    contractors: { view: true, create: true, edit: true, delete: false, manage_all: false },
    templates: { view: false, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false }
  },
  contractor: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: false, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: false, edit: true, delete: false, assign: false, approve: false },
    logs: { view: false, create: false, edit: false, delete: false },
    staff: { view: false, create: false, edit: false, delete: false },
    contractors: { view: false, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: false, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false }
  },
  support_coordinator: {
    properties: { view: true, create: false, edit: true, delete: false },
    inspections: { view: true, create: true, edit: true, delete: false, perform: false },
    work_orders: { view: true, create: true, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: true, edit: true, delete: false },
    staff: { view: true, create: false, edit: false, delete: false },
    contractors: { view: true, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: true, edit: false, delete: false, manual_override: false }
  },
  team_leader: {
    properties: { view: true, create: false, edit: true, delete: false },
    inspections: { view: true, create: true, edit: true, delete: false, perform: true },
    work_orders: { view: true, create: true, edit: true, delete: false, assign: true, approve: false },
    logs: { view: true, create: true, edit: true, delete: false },
    staff: { view: true, create: false, edit: true, delete: false },
    contractors: { view: true, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: true, edit: true, delete: false, manual_override: false }
  },
  support_worker: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: true, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: true, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: true, edit: false, delete: false },
    staff: { view: false, create: false, edit: false, delete: false },
    contractors: { view: false, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: false, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: false, edit: false, delete: false, manual_override: false }
  },
  compliance_officer: {
    properties: { view: true, create: false, edit: true, delete: false },
    inspections: { view: true, create: true, edit: true, delete: false, perform: true },
    work_orders: { view: true, create: false, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: true, edit: true, delete: false },
    staff: { view: true, create: false, edit: false, delete: false },
    contractors: { view: true, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: true, edit: true, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: true, edit: true, delete: false, manual_override: true }
  },
  case_manager: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: true, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: true, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: true, edit: true, delete: false },
    staff: { view: true, create: false, edit: false, delete: false },
    contractors: { view: false, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: false, edit: false, delete: false, manual_override: false }
  },
  operations_manager: {
    properties: { view: true, create: true, edit: true, delete: false },
    inspections: { view: true, create: true, edit: true, delete: false, perform: false },
    work_orders: { view: true, create: true, edit: true, delete: false, assign: true, approve: true },
    logs: { view: true, create: true, edit: true, delete: false },
    staff: { view: true, create: true, edit: true, delete: false },
    contractors: { view: true, create: true, edit: true, delete: false, manage_all: true },
    templates: { view: true, create: true, edit: true, delete: false },
    settings: { view: true, edit_automation: true, manage_roles: false },
    entry_notices: { view: true, create: true, edit: true, delete: false, manual_override: false }
  },
  management: {
    properties: { view: true, create: false, edit: true, delete: false },
    inspections: { view: true, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: false, edit: false, delete: false, assign: false, approve: true },
    logs: { view: true, create: false, edit: false, delete: false },
    staff: { view: true, create: false, edit: false, delete: false },
    contractors: { view: true, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: false, edit: false, delete: false, manual_override: false }
  },
  accounts: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: true, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: false, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: false, edit: false, delete: false },
    staff: { view: true, create: false, edit: false, delete: false },
    contractors: { view: true, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: false, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: false, edit: false, delete: false, manual_override: false }
  },
  basic: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: false, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: false, edit: false, delete: false, assign: false, approve: false },
    logs: { view: false, create: false, edit: false, delete: false },
    staff: { view: false, create: false, edit: false, delete: false },
    contractors: { view: false, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: false, create: false, edit: false, delete: false },
    settings: { view: false, edit_automation: false, manage_roles: false },
    entry_notices: { view: false, create: false, edit: false, delete: false, manual_override: false }
  },
  ai_agent: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: true, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: true, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: true, edit: false, delete: false },
    staff: { view: false, create: false, edit: false, delete: false },
    contractors: { view: false, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: true, create: false, edit: false, delete: false },
    settings: { view: false, edit_automation: false, manage_roles: false },
    entry_notices: { view: true, create: true, edit: false, delete: false, manual_override: false }
  },
  standard_user: {
    properties: { view: true, create: false, edit: false, delete: false },
    inspections: { view: true, create: false, edit: false, delete: false, perform: false },
    work_orders: { view: true, create: false, edit: false, delete: false, assign: false, approve: false },
    logs: { view: true, create: false, edit: false, delete: false },
    staff: { view: false, create: false, edit: false, delete: false },
    contractors: { view: false, create: false, edit: false, delete: false, manage_all: false },
    templates: { view: false, create: false, edit: false, delete: false },
    settings: { view: true, edit_automation: false, manage_roles: false },
    entry_notices: { view: false, create: false, edit: false, delete: false, manual_override: false }
  }
};

/**
 * Get user's permission role, with fallbacks
 */
export function getUserRole(user) {
  return getAuthzUserRole(user);
}

/**
 * Check if user has permission for a specific action on a resource
 * @param {Object} user - Supabase auth user or linked user record
 * @param {string} resource - Resource type (e.g., 'properties', 'inspections')
 * @param {string} action - Action type (e.g., 'view', 'create', 'edit', 'delete')
 * @param {Object} customPermissions - Optional: override permissions from RolePermission entity
 * @returns {boolean}
 */
export function hasPermission(user, resource, action, customPermissions = null) {
  if (!user) return false;

  const userRole = getUserRole(user);

  // Use custom permissions if provided, otherwise use defaults
  const permissions = customPermissions || DEFAULT_PERMISSIONS[userRole];

  if (!permissions || !permissions[resource]) return false;

  return permissions[resource][action] === true;
}

/**
 * Check whether the user can access a resource instance with ABAC-aware scope rules.
 * This keeps the existing RBAC helper intact and layers tenant ownership logic on top.
 */
export function canAccess(user, resource, action, record = null, customPermissions = null, profile = null) {
  if (!hasPermission(user, resource, action, customPermissions)) {
    return false;
  }

  return canAccessRecord(user, resource, action, record, profile);
}

/**
 * Check whether the user can access a tenant-scoped resource, even without a record instance.
 */
export function canAccessTenantResource(user, resource, action, profile = null) {
  const context = buildAuthzContext(user, profile);
  if (!context.isAuthenticated) return false;
  if (context.isAdmin) return true;

  const rules = getResourceScopeRules(resource);
  return rules.orgRequired ? Boolean(context.orgId) : true;
}

/**
 * Check if user can perform any action on a resource
 */
export function canAccessResource(user, resource, customPermissions = null) {
  const actions = ['view', 'create', 'edit', 'delete'];
  return actions.some(action => hasPermission(user, resource, action, customPermissions));
}

/**
 * Get role display name
 */
export function getRoleDisplayName(role) {
  const names = {
    admin: 'Administrator',
    property_manager: 'Property Manager',
    support_coordinator: 'Support Coordinator',
    team_leader: 'Team Leader',
    support_worker: 'Support Worker',
    compliance_officer: 'Compliance Officer',
    case_manager: 'Case Manager',
    operations_manager: 'Operations Manager',
    management: 'Management',
    accounts: 'Accounts',
    inspector: 'Inspector',
    contractor_admin: 'Contractor Admin',
    contractor: 'Contractor',
    basic: 'Basic User',
    ai_agent: 'AI Agent'
  };
  return names[role] || role;
}

/**
 * Get role description
 */
export function getRoleDescription(role) {
  const descriptions = {
    admin: 'Full system access with all permissions',
    property_manager: 'Manage properties, work orders, and maintenance activities',
    support_coordinator: 'Coordinate support services and manage participant needs',
    team_leader: 'Lead support teams and oversee day-to-day operations',
    support_worker: 'Frontline support staff delivering services to participants',
    compliance_officer: 'Monitor and ensure regulatory compliance across all properties',
    case_manager: 'Manage individual participant cases and support plans',
    operations_manager: 'Oversee operational efficiency and resource allocation',
    management: 'Senior management with broad oversight capabilities',
    accounts: 'Financial and accounting access for cost tracking',
    inspector: 'Perform inspections and view property information',
    contractor_admin: 'Manage contractors and assigned work orders',
    contractor: 'View and complete assigned work orders',
    basic: 'Basic view-only access to limited information',
    ai_agent: 'AI agent with specialized access for automated tasks'
  };
  return descriptions[role] || '';
}

/**
 * Get role color for UI display
 */
export function getRoleColor(role) {
  const colors = {
    admin: 'bg-purple-500/20 text-purple-500',
    property_manager: 'bg-blue-500/20 text-blue-500',
    support_coordinator: 'bg-teal-500/20 text-teal-500',
    team_leader: 'bg-indigo-500/20 text-indigo-500',
    support_worker: 'bg-amber-500/20 text-amber-500',
    compliance_officer: 'bg-pink-500/20 text-pink-500',
    case_manager: 'bg-cyan-500/20 text-cyan-500',
    operations_manager: 'bg-violet-500/20 text-violet-500',
    management: 'bg-slate-500/20 text-slate-500',
    accounts: 'bg-green-500/20 text-green-500',
    inspector: 'bg-emerald-500/20 text-emerald-500',
    contractor_admin: 'bg-amber-500/20 text-amber-500',
    contractor: 'bg-orange-500/20 text-orange-500',
    basic: 'bg-gray-500/20 text-gray-500',
    ai_agent: 'bg-fuchsia-500/20 text-fuchsia-500'
  };
  return colors[role] || 'bg-gray-500/20 text-gray-500';
}

/**
 * Check if user is a contractor (legacy support)
 */
export function isContractor(user) {
  if (!user) return false;
  const role = getUserRole(user);
  return role === 'contractor' || role === 'contractor_admin' || getAuthAccountType(user) === 'contractor';
}

/**
 * Check if user can schedule inspections (legacy support)
 */
export function canScheduleInspections(user) {
  return hasPermission(user, 'inspections', 'create');
}

/**
 * Check if user can manage templates (legacy support)
 */
export function canManageTemplates(user) {
  return hasPermission(user, 'templates', 'create') || hasPermission(user, 'templates', 'edit');
}

export function isAdmin(user) {
  if (!user) return false;
  return getUserRole(user) === 'admin';
}

/**
 * Check if user is an inspector
 */
export function isInspector(user) {
  if (!user) return false;
  return getUserRole(user) === 'inspector';
}

/**
 * Check if user can manage staff (legacy support)
 */
export function canManageStaff(user) {
  return hasPermission(user, 'staff', 'create') || hasPermission(user, 'staff', 'edit');
}
