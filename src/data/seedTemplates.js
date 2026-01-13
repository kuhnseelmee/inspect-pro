// Seed templates for form_templates table
// Exported from scripts/FormTemplate_export.csv

export const SEED_TEMPLATES = [
  {
    template_name: "NDIS Plan Summary",
    description: "Extract plan dates, manager, coordinator, budget, and support categories from NDIS plan documents",
    category: "ndis_funding",
    extraction_schema: {
      fields: [
        { field_name: "participant_name", field_type: "string", description: "Participant name", required: true, validation: null },
        { field_name: "ndis_number", field_type: "string", description: "NDIS number", required: true, validation: null },
        { field_name: "plan_start_date", field_type: "date", description: "Plan start date", required: true, validation: null },
        { field_name: "plan_end_date", field_type: "date", description: "Plan end date", required: true, validation: null },
        { field_name: "plan_manager", field_type: "string", description: "Plan manager name", required: false, validation: null },
        { field_name: "support_coordinator", field_type: "string", description: "Support coordinator name", required: false, validation: null },
        { field_name: "total_budget", field_type: "number", description: "Total plan budget", required: true, validation: null },
        { field_name: "core_supports_budget", field_type: "number", description: "Core supports budget", required: false, validation: null },
        { field_name: "capacity_building_budget", field_type: "number", description: "Capacity building budget", required: false, validation: null },
        { field_name: "capital_supports_budget", field_type: "number", description: "Capital supports budget", required: false, validation: null }
      ]
    },
    extraction_prompt: "",
    is_active: true,
    version: "v1",
    is_sample: false
  },
  {
    template_name: "Maintenance Request Form",
    description: "Extract property address, tenant contact, issue description, and urgency",
    category: "property_maintenance",
    extraction_schema: {
      fields: [
        { field_name: "property_address", field_type: "string", description: "Property address", required: true, validation: null },
        { field_name: "tenant_name", field_type: "string", description: "Tenant name", required: true, validation: null },
        { field_name: "tenant_contact", field_type: "string", description: "Contact phone or email", required: true, validation: null },
        { field_name: "issue_description", field_type: "string", description: "Description of maintenance issue", required: true, validation: null },
        { field_name: "urgency_level", field_type: "string", description: "Urgency (routine, urgent, emergency)", required: true, validation: null },
        { field_name: "reported_date", field_type: "date", description: "Date issue was reported", required: true, validation: null }
      ]
    },
    extraction_prompt: "",
    is_active: true,
    version: "v1",
    is_sample: false
  },
  {
    template_name: "Medical Information Consent Form",
    description: "Confirm consent status, emergency contacts, GP details, and relevant medical conditions",
    category: "ndis_medical",
    extraction_schema: {
      fields: [
        { field_name: "participant_name", field_type: "string", description: "Participant name", required: true, validation: null },
        { field_name: "consent_given", field_type: "boolean", description: "Consent given", required: true, validation: null },
        { field_name: "emergency_contact_name", field_type: "string", description: "Emergency contact name", required: true, validation: null },
        { field_name: "emergency_contact_phone", field_type: "string", description: "Emergency contact phone", required: true, validation: null },
        { field_name: "gp_name", field_type: "string", description: "GP name", required: false, validation: null },
        { field_name: "gp_phone", field_type: "string", description: "GP phone", required: false, validation: null },
        { field_name: "medical_conditions", field_type: "array", description: "List of medical conditions", required: false, validation: null },
        { field_name: "allergies", field_type: "array", description: "Known allergies", required: false, validation: null }
      ]
    },
    extraction_prompt: "",
    is_active: true,
    version: "v1",
    is_sample: false
  },
  {
    template_name: "Progress Report",
    description: "Extract reporting period, participant progress, challenges, and recommendations",
    category: "ndis_service",
    extraction_schema: {
      fields: [
        { field_name: "participant_name", field_type: "string", description: "Participant name", required: true, validation: null },
        { field_name: "reporting_period_start", field_type: "date", description: "Period start date", required: true, validation: null },
        { field_name: "reporting_period_end", field_type: "date", description: "Period end date", required: true, validation: null },
        { field_name: "goals_achieved", field_type: "array", description: "List of goals achieved", required: false, validation: null },
        { field_name: "challenges_faced", field_type: "string", description: "Challenges encountered", required: false, validation: null },
        { field_name: "recommendations", field_type: "string", description: "Recommendations for future", required: false, validation: null },
        { field_name: "service_hours_delivered", field_type: "number", description: "Total service hours", required: false, validation: null }
      ]
    },
    extraction_prompt: "",
    is_active: true,
    version: "v1",
    is_sample: false
  },
  {
    template_name: "Building Safety Checklist",
    description: "Extract dates of checks, items checked, and pass/fail status for safety items",
    category: "property_compliance",
    extraction_schema: {
      fields: [
        { field_name: "property_address", field_type: "string", description: "Property address", required: true, validation: null },
        { field_name: "inspection_date", field_type: "date", description: "Date of inspection", required: true, validation: null },
        { field_name: "inspector_name", field_type: "string", description: "Inspector name", required: true, validation: null },
        { field_name: "smoke_alarms_checked", field_type: "boolean", description: "Smoke alarms checked", required: true, validation: null },
        { field_name: "fire_extinguisher_checked", field_type: "boolean", description: "Fire extinguisher checked", required: false, validation: null },
        { field_name: "emergency_lighting_checked", field_type: "boolean", description: "Emergency lighting checked", required: false, validation: null },
        { field_name: "overall_status", field_type: "string", description: "Pass or Fail", required: true, validation: null },
        { field_name: "notes", field_type: "string", description: "Additional notes", required: false, validation: null }
      ]
    },
    extraction_prompt: "",
    is_active: true,
    version: "v1",
    is_sample: false
  },
  {
    template_name: "RTA Entry Notice (Form 9)",
    description: "Extracts key information from the Queensland Residential Tenancies Authority Entry Notice Form 9, including property address, entry date/time, and reason for entry",
    category: "property_management",
    extraction_schema: {
      fields: [
        { field_name: "property_address", field_type: "string", description: "Property address where entry is requested", required: true, validation: null },
        { field_name: "entry_date", field_type: "date", description: "Date of intended entry", required: true, validation: null },
        { field_name: "entry_time_start", field_type: "string", description: "Start time of entry", required: true, validation: null },
        { field_name: "entry_time_end", field_type: "string", description: "End time of entry", required: false, validation: null },
        { field_name: "entry_reason", field_type: "string", description: "Reason for entry (routine inspection, repairs, showing, etc.)", required: true, validation: null },
        { field_name: "lessor_agent_name", field_type: "string", description: "Name of lessor or agent", required: true, validation: null },
        { field_name: "notice_date", field_type: "date", description: "Date notice was given", required: true, validation: null }
      ]
    },
    extraction_prompt: "",
    is_active: true,
    version: "v1",
    is_sample: false
  },
  {
    template_name: "Lease Agreement",
    description: "Identify property address, lease dates, rental amount, bond, and tenant/landlord details",
    category: "property_lease",
    extraction_schema: {
      fields: [
        { field_name: "property_address", field_type: "string", description: "Full property address", required: true, validation: null },
        { field_name: "tenant_name", field_type: "string", description: "Tenant full name", required: true, validation: null },
        { field_name: "landlord_name", field_type: "string", description: "Landlord or agent name", required: true, validation: null },
        { field_name: "lease_start_date", field_type: "date", description: "Lease commencement date", required: true, validation: null },
        { field_name: "lease_end_date", field_type: "date", description: "Lease end date", required: false, validation: null },
        { field_name: "weekly_rent", field_type: "number", description: "Weekly rental amount", required: true, validation: null },
        { field_name: "bond_amount", field_type: "number", description: "Bond/security deposit amount", required: true, validation: null },
        { field_name: "payment_frequency", field_type: "string", description: "Rent payment frequency", required: false, validation: null }
      ]
    },
    extraction_prompt: "",
    is_active: true,
    version: "v1",
    is_sample: false
  },
  {
    template_name: "Service Agreement",
    description: "Identify participant, service provider, service dates, agreed services, and funding details",
    category: "ndis_service",
    extraction_schema: {
      fields: [
        { field_name: "participant_name", field_type: "string", description: "Participant full name", required: true, validation: null },
        { field_name: "participant_ndis_number", field_type: "string", description: "NDIS participant number", required: true, validation: null },
        { field_name: "service_provider", field_type: "string", description: "Service provider name", required: true, validation: null },
        { field_name: "service_start_date", field_type: "date", description: "Service agreement start date", required: true, validation: null },
        { field_name: "service_end_date", field_type: "date", description: "Service agreement end date", required: false, validation: null },
        { field_name: "agreed_services", field_type: "array", description: "List of services agreed upon", required: true, validation: null },
        { field_name: "funding_type", field_type: "string", description: "Funding management type (self-managed, plan-managed, NDIA-managed)", required: false, validation: null },
        { field_name: "total_budget", field_type: "number", description: "Total budget amount", required: false, validation: null }
      ]
    },
    extraction_prompt: "Extract all key information from this NDIS service agreement including participant details, provider, dates, services, and funding arrangements.",
    is_active: true,
    version: "v1",
    is_sample: false
  }
];
