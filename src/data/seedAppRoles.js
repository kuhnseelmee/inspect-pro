/**
 * Seed data for application roles
 * Extracted from AppRole_export (1).csv
 * Contains predefined system and custom roles with permissions and UI metadata
 */

export const SEED_APP_ROLES = [
  {
    name: "Administrator",
    key: "admin",
    description: "Full system access with all permissions",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#EF4444",
    icon: "Shield"
  },
  {
    name: "Property Manager",
    key: "property_manager",
    description: "Manages properties, leases, work orders, and facility operations",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#3B82F6",
    icon: "Building"
  },
  {
    name: "Support Coordinator",
    key: "support_coordinator",
    description: "Coordinates participant support services, manages care plans and service agreements",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#10B981",
    icon: "Users"
  },
  {
    name: "Team Leader",
    key: "team_leader",
    description: "Leads care teams, reviews shift insights, manages staff and participants",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#8B5CF6",
    icon: "Award"
  },
  {
    name: "Support Worker",
    key: "support_worker",
    description: "Provides direct participant support, documents shift notes",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#F59E0B",
    icon: "Heart"
  },
  {
    name: "Contractor",
    key: "contractor",
    description: "External contractor with limited access to assigned work orders",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#6B7280",
    icon: "Wrench"
  },
  {
    name: "Compliance Officer",
    key: "compliance_officer",
    description: "Manages compliance, audits, credentials, and standards",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#EC4899",
    icon: "ShieldCheck"
  },
  {
    name: "Case Manager",
    key: "case_manager",
    description: "Manages participant cases and service coordination",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#14B8A6",
    icon: "Briefcase"
  },
  {
    name: "Operations Manager",
    key: "operations_manager",
    description: "Leads day-to-day delivery of disability supports",
    inherits_roles: [],
    is_system_role: false,
    status: "active",
    color: "#3B82F6",
    icon: "Admin"
  },
  {
    name: "Management",
    key: "management",
    description: "Directors, CEO's, Senior Management, Upper Management Role",
    inherits_roles: [],
    is_system_role: false,
    status: "active",
    color: "#3B82F6",
    icon: "Management"
  },
  {
    name: "Basic User",
    key: "basic_users",
    description: "Default role for new users with basic access to the system",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#6B7280",
    icon: "User"
  },
  {
    name: "Accounts",
    key: "accounts",
    description: "Manages financial operations, rent collection, payment processing, ledger entries, arrears, and Xero integration. Full access to financial features.",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#059669",
    icon: "DollarSign"
  },
  {
    name: "AI Agent",
    key: "agent",
    description: "System role for AI agents. Can access conversations, create memories, manage agent tasks and collaborations, and read entity data for context. Used for service accounts representing AI assistants.",
    inherits_roles: [],
    is_system_role: true,
    status: "active",
    color: "#7C3AED",
    icon: "Bot"
  },
  {
    name: "Medical Officer",
    key: "medical_officer",
    description: "Responsible for the storage of medical related data and dispensing of Participant medications.",
    inherits_roles: [],
    is_system_role: false,
    status: "active",
    color: "#3B82F6",
    icon: "Medical"
  }
];
