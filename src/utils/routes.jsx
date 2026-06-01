// src/utils/routes.js
import { lazy, Suspense } from 'react';
import { Route } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import RouteAccessGate from '@/components/auth/RouteAccessGate';

// Lazy load page components for code splitting
const ABTestDashboard = lazy(() => import("@/pages/ABTestDashboard"));
const AIAssistant = lazy(() => import("@/pages/AIAssistant"));
const About = lazy(() => import("@/pages/About"));
const AgentKnowledgeGuide = lazy(() => import("@/pages/AgentKnowledgeGuide"));
const AgentKnowledgeManagement = lazy(() => import("@/pages/AgentKnowledgeManagement"));
const BulkUploadMonitoring = lazy(() => import("@/pages/BulkUploadMonitoring"));
const ComplianceAudits = lazy(() => import("@/pages/ComplianceAudits"));
const Contacts = lazy(() => import("@/pages/Contacts"));
const ContractorPortal = lazy(() => import("@/pages/ContractorPortal"));
const ContractorWorkOrder = lazy(() => import("@/pages/ContractorWorkOrder"));
const Contractors = lazy(() => import("@/pages/Contractors"));
const DSPyMonitoring = lazy(() => import("@/pages/DSPyMonitoring"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Documents = lazy(() => import("@/pages/Documents"));
const EmailTemplates = lazy(() => import("@/pages/EmailTemplates"));
const EntityEnrichment = lazy(() => import("@/pages/EntityEnrichment"));
const EntityLinking = lazy(() => import("@/pages/EntityLinking"));
const EntityLinkingRules = lazy(() => import("@/pages/EntityLinkingRules"));
const EntryNotices = lazy(() => import("@/pages/EntryNotices"));
const FormProcessing = lazy(() => import("@/pages/FormProcessing"));
const Home = lazy(() => import("@/pages/Home"));
const InspectionPerform = lazy(() => import("@/pages/InspectionPerform"));
const InspectionReport = lazy(() => import("@/pages/InspectionReport"));
const Inspections = lazy(() => import("@/pages/Inspections"));
const LeaseDetails = lazy(() => import("@/pages/LeaseDetails"));
const LeaseManagement = lazy(() => import("@/pages/LeaseManagement"));
const MaintenanceMonitoring = lazy(() => import("@/pages/MaintenanceMonitoring"));
const MaintenanceSchedules = lazy(() => import("@/pages/MaintenanceSchedules"));
const MaintenanceSettings = lazy(() => import("@/pages/MaintenanceSettings"));
const Participants = lazy(() => import("@/pages/Participants"));
const PromptOptimization = lazy(() => import("@/pages/PromptOptimization"));
const Properties = lazy(() => import("@/pages/Properties"));
const PropertyDashboard = lazy(() => import("@/pages/PropertyDashboard"));
const PropertyDetails = lazy(() => import("@/pages/PropertyDetails"));
const PropertyLogs = lazy(() => import("@/pages/PropertyLogs"));
const PropertyMaintenanceCalendar = lazy(() => import("@/pages/PropertyMaintenanceCalendar"));
const QASessions = lazy(() => import("@/pages/QASessions"));
const RAGProcessingQueue = lazy(() => import("@/pages/RAGProcessingQueue"));
const RoleManagement = lazy(() => import("@/pages/RoleManagement"));
const ScheduleOptimization = lazy(() => import("@/pages/ScheduleOptimization"));
const SemanticSearch = lazy(() => import("@/pages/SemanticSearch"));
const Settings = lazy(() => import("@/pages/Settings"));
const SnowflakeIntegration = lazy(() => import("@/pages/SnowflakeIntegration"));
const StaffManagement = lazy(() => import("@/pages/StaffManagement"));
const TagManagement = lazy(() => import("@/pages/TagManagement"));
const TechnicalReview = lazy(() => import("@/pages/TechnicalReview"));
const TemplateManagementHub = lazy(() => import("@/pages/TemplateManagementHub"));
const Templates = lazy(() => import("@/pages/Templates"));
const TenancyAgreements = lazy(() => import("@/pages/TenancyAgreements"));
const TenantCommunication = lazy(() => import("@/pages/TenantCommunication"));
const WelcomePackReview = lazy(() => import("@/pages/WelcomePackReview"));
const WorkOrderDashboard = lazy(() => import("@/pages/WorkOrderDashboard"));
const WorkOrderDetails = lazy(() => import("@/pages/WorkOrderDetails"));
const WorkOrderSchedule = lazy(() => import("@/pages/WorkOrderSchedule"));
const WorkOrders = lazy(() => import("@/pages/WorkOrders"));
const AdminRoleUpdater = lazy(() => import("@/pages/AdminRoleUpdater"));

// Page names for getCurrentPage lookup
export const PAGE_NAMES = [
  'ABTestDashboard',
  'AIAssistant',
  'About',
  'AgentKnowledgeGuide',
  'AgentKnowledgeManagement',
  'BulkUploadMonitoring',
  'ComplianceAudits',
  'Contacts',
  'ContractorPortal',
  'ContractorWorkOrder',
  'Contractors',
  'DSPyMonitoring',
  'Dashboard',
  'Documents',
  'EmailTemplates',
  'EntityEnrichment',
  'EntityLinking',
  'EntityLinkingRules',
  'EntryNotices',
  'FormProcessing',
  'Home',
  'InspectionPerform',
  'InspectionReport',
  'Inspections',
  'LeaseDetails',
  'LeaseManagement',
  'MaintenanceMonitoring',
  'MaintenanceSchedules',
  'MaintenanceSettings',
  'Participants',
  'PromptOptimization',
  'Properties',
  'PropertyDashboard',
  'PropertyDetails',
  'PropertyLogs',
  'PropertyMaintenanceCalendar',
  'QASessions',
  'RAGProcessingQueue',
  'RoleManagement',
  'ScheduleOptimization',
  'SemanticSearch',
  'Settings',
  'SnowflakeIntegration',
  'StaffManagement',
  'TagManagement',
  'TechnicalReview',
  'TemplateManagementHub',
  'Templates',
  'TenancyAgreements',
  'TenantCommunication',
  'WelcomePackReview',
  'WorkOrderDashboard',
  'WorkOrderDetails',
  'WorkOrderSchedule',
  'WorkOrders',
];

// Route configuration array
export const routeConfig = [
  { path: "/", element: ABTestDashboard },
  { path: "/abtestdashboard", element: ABTestDashboard },
  { path: "/aiassistant", element: AIAssistant },
  { path: "/about", element: About },
  { path: "/agentknowledgeguide", element: AgentKnowledgeGuide },
  { path: "/agentknowledgemanagement", element: AgentKnowledgeManagement },
  { path: "/bulkuploadmonitoring", element: BulkUploadMonitoring, access: { roles: ['admin'] } },
  { path: "/complianceaudits", element: ComplianceAudits },
  { path: "/contacts", element: Contacts },
  { path: "/contractorportal", element: ContractorPortal },
  { path: "/contractorworkorder", element: ContractorWorkOrder },
  { path: "/contractors", element: Contractors },
  { path: "/dspymonitoring", element: DSPyMonitoring },
  { path: "/dashboard", element: Dashboard },
  { path: "/documents", element: Documents },
  { path: "/emailtemplates", element: EmailTemplates },
  { path: "/entityenrichment", element: EntityEnrichment },
  { path: "/entitylinking", element: EntityLinking },
  { path: "/entitylinkingrules", element: EntityLinkingRules },
  { path: "/entrynotices", element: EntryNotices },
  { path: "/formprocessing", element: FormProcessing },
  { path: "/home", element: Home },
  { path: "/inspectionperform", element: InspectionPerform },
  { path: "/inspectionreport", element: InspectionReport },
  { path: "/inspections", element: Inspections },
  { path: "/leasedetails", element: LeaseDetails },
  { path: "/leasemanagement", element: LeaseManagement },
  { path: "/maintenancemonitoring", element: MaintenanceMonitoring },
  { path: "/maintenanceschedules", element: MaintenanceSchedules },
  { path: "/maintenancesettings", element: MaintenanceSettings },
  { path: "/participants", element: Participants },
  { path: "/promptoptimization", element: PromptOptimization },
  { path: "/properties", element: Properties },
  { path: "/propertydashboard", element: PropertyDashboard },
  { path: "/propertydetails", element: PropertyDetails },
  { path: "/propertylogs", element: PropertyLogs },
  { path: "/propertymaintenancecalendar", element: PropertyMaintenanceCalendar },
  { path: "/qasessions", element: QASessions },
  { path: "/ragprocessingqueue", element: RAGProcessingQueue, access: { roles: ['admin'] } },
  { path: "/rolemanagement", element: RoleManagement, access: { roles: ['admin'] } },
  { path: "/scheduleoptimization", element: ScheduleOptimization, access: { roles: ['admin'] } },
  { path: "/semanticsearch", element: SemanticSearch },
  { path: "/settings", element: Settings },
  { path: "/snowflakeintegration", element: SnowflakeIntegration, access: { roles: ['admin'] } },
  { path: "/staffmanagement", element: StaffManagement, access: { roles: ['admin'] } },
  { path: "/tagmanagement", element: TagManagement },
  { path: "/technicalreview", element: TechnicalReview, access: { roles: ['admin'] } },
  { path: "/templatemanagementhub", element: TemplateManagementHub, access: { roles: ['admin'] } },
  { path: "/templates", element: Templates },
  { path: "/tenancyagreements", element: TenancyAgreements },
  { path: "/tenantcommunication", element: TenantCommunication },
  { path: "/welcomepackreview", element: WelcomePackReview },
  { path: "/workorderdashboard", element: WorkOrderDashboard, access: { roles: ['admin', 'inspector'] } },
  { path: "/workorderdetails", element: WorkOrderDetails },
  { path: "/workorderschedule", element: WorkOrderSchedule },
  { path: "/workorders", element: WorkOrders },
  { path: "/admin-role-updater", element: AdminRoleUpdater, access: { roles: ['admin'] } },
];

// Function to generate Route elements with lazy loading
export const generateRoutes = () => {
  return routeConfig.map(({ path, element: Component, access }) => (
    <Route
      key={path}
      path={path}
      element={
        <Suspense fallback={
          <div className="min-h-[400px] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        }>
          <RouteAccessGate access={access}>
            <Component />
          </RouteAccessGate>
        </Suspense>
      }
    />
  ));
};
