import Layout from "./Layout.jsx";
import Login from "./Login.jsx";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

import ABTestDashboard from "./ABTestDashboard";

import AIAssistant from "./AIAssistant";

import About from "./About";

import AgentKnowledgeGuide from "./AgentKnowledgeGuide";

import AgentKnowledgeManagement from "./AgentKnowledgeManagement";

import BulkUploadMonitoring from "./BulkUploadMonitoring";

import ComplianceAudits from "./ComplianceAudits";

import Contacts from "./Contacts";

import ContractorPortal from "./ContractorPortal";

import ContractorWorkOrder from "./ContractorWorkOrder";

import Contractors from "./Contractors";

import DSPyMonitoring from "./DSPyMonitoring";

import Dashboard from "./Dashboard";

import Documents from "./Documents";

import EmailTemplates from "./EmailTemplates";

import EntityEnrichment from "./EntityEnrichment";

import EntityLinking from "./EntityLinking";

import EntityLinkingRules from "./EntityLinkingRules";

import EntryNotices from "./EntryNotices";

import FormProcessing from "./FormProcessing";

import Home from "./Home";

import InspectionPerform from "./InspectionPerform";

import InspectionReport from "./InspectionReport";

import Inspections from "./Inspections";

import LeaseDetails from "./LeaseDetails";

import LeaseManagement from "./LeaseManagement";

import MaintenanceMonitoring from "./MaintenanceMonitoring";

import MaintenanceSchedules from "./MaintenanceSchedules";

import MaintenanceSettings from "./MaintenanceSettings";

import Participants from "./Participants";

import PromptOptimization from "./PromptOptimization";

import Properties from "./Properties";

import PropertyDashboard from "./PropertyDashboard";

import PropertyDetails from "./PropertyDetails";

import PropertyLogs from "./PropertyLogs";

import PropertyMaintenanceCalendar from "./PropertyMaintenanceCalendar";

import QASessions from "./QASessions";

import RAGProcessingQueue from "./RAGProcessingQueue";

import RoleManagement from "./RoleManagement";

import ScheduleOptimization from "./ScheduleOptimization";

import SemanticSearch from "./SemanticSearch";

import Settings from "./Settings";

import SnowflakeIntegration from "./SnowflakeIntegration";

import StaffManagement from "./StaffManagement";

import TagManagement from "./TagManagement";

import TechnicalReview from "./TechnicalReview";

import TemplateManagementHub from "./TemplateManagementHub";

import Templates from "./Templates";

import TenancyAgreements from "./TenancyAgreements";

import TenantCommunication from "./TenantCommunication";

import WelcomePackReview from "./WelcomePackReview";

import WorkOrderDashboard from "./WorkOrderDashboard";

import WorkOrderDetails from "./WorkOrderDetails";

import WorkOrderSchedule from "./WorkOrderSchedule";

import WorkOrders from "./WorkOrders";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    ABTestDashboard: ABTestDashboard,
    
    AIAssistant: AIAssistant,
    
    About: About,
    
    AgentKnowledgeGuide: AgentKnowledgeGuide,
    
    AgentKnowledgeManagement: AgentKnowledgeManagement,
    
    BulkUploadMonitoring: BulkUploadMonitoring,
    
    ComplianceAudits: ComplianceAudits,
    
    Contacts: Contacts,
    
    ContractorPortal: ContractorPortal,
    
    ContractorWorkOrder: ContractorWorkOrder,
    
    Contractors: Contractors,
    
    DSPyMonitoring: DSPyMonitoring,
    
    Dashboard: Dashboard,
    
    Documents: Documents,
    
    EmailTemplates: EmailTemplates,
    
    EntityEnrichment: EntityEnrichment,
    
    EntityLinking: EntityLinking,
    
    EntityLinkingRules: EntityLinkingRules,
    
    EntryNotices: EntryNotices,
    
    FormProcessing: FormProcessing,
    
    Home: Home,
    
    InspectionPerform: InspectionPerform,
    
    InspectionReport: InspectionReport,
    
    Inspections: Inspections,
    
    LeaseDetails: LeaseDetails,
    
    LeaseManagement: LeaseManagement,
    
    MaintenanceMonitoring: MaintenanceMonitoring,
    
    MaintenanceSchedules: MaintenanceSchedules,
    
    MaintenanceSettings: MaintenanceSettings,
    
    Participants: Participants,
    
    PromptOptimization: PromptOptimization,
    
    Properties: Properties,
    
    PropertyDashboard: PropertyDashboard,
    
    PropertyDetails: PropertyDetails,
    
    PropertyLogs: PropertyLogs,
    
    PropertyMaintenanceCalendar: PropertyMaintenanceCalendar,
    
    QASessions: QASessions,
    
    RAGProcessingQueue: RAGProcessingQueue,
    
    RoleManagement: RoleManagement,
    
    ScheduleOptimization: ScheduleOptimization,
    
    SemanticSearch: SemanticSearch,
    
    Settings: Settings,
    
    SnowflakeIntegration: SnowflakeIntegration,
    
    StaffManagement: StaffManagement,
    
    TagManagement: TagManagement,
    
    TechnicalReview: TechnicalReview,
    
    TemplateManagementHub: TemplateManagementHub,
    
    Templates: Templates,
    
    TenancyAgreements: TenancyAgreements,
    
    TenantCommunication: TenantCommunication,
    
    WelcomePackReview: WelcomePackReview,
    
    WorkOrderDashboard: WorkOrderDashboard,
    
    WorkOrderDetails: WorkOrderDetails,
    
    WorkOrderSchedule: WorkOrderSchedule,
    
    WorkOrders: WorkOrders,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            
            {/* Protected routes - all wrapped in ProtectedRoute and Layout */}
            <Route path="/*" element={
                <ProtectedRoute>
                    <Layout currentPageName={currentPage}>
                        <Routes>
                            <Route path="/" element={<ABTestDashboard />} />
                            <Route path="/ABTestDashboard" element={<ABTestDashboard />} />
                            <Route path="/AIAssistant" element={<AIAssistant />} />
                            <Route path="/About" element={<About />} />
                            <Route path="/AgentKnowledgeGuide" element={<AgentKnowledgeGuide />} />
                            <Route path="/AgentKnowledgeManagement" element={<AgentKnowledgeManagement />} />
                            <Route path="/BulkUploadMonitoring" element={<BulkUploadMonitoring />} />
                            <Route path="/ComplianceAudits" element={<ComplianceAudits />} />
                            <Route path="/Contacts" element={<Contacts />} />
                            <Route path="/ContractorPortal" element={<ContractorPortal />} />
                            <Route path="/ContractorWorkOrder" element={<ContractorWorkOrder />} />
                            <Route path="/Contractors" element={<Contractors />} />
                            <Route path="/DSPyMonitoring" element={<DSPyMonitoring />} />
                            <Route path="/Dashboard" element={<Dashboard />} />
                            <Route path="/Documents" element={<Documents />} />
                            <Route path="/EmailTemplates" element={<EmailTemplates />} />
                            <Route path="/EntityEnrichment" element={<EntityEnrichment />} />
                            <Route path="/EntityLinking" element={<EntityLinking />} />
                            <Route path="/EntityLinkingRules" element={<EntityLinkingRules />} />
                            <Route path="/EntryNotices" element={<EntryNotices />} />
                            <Route path="/FormProcessing" element={<FormProcessing />} />
                            <Route path="/Home" element={<Home />} />
                            <Route path="/InspectionPerform" element={<InspectionPerform />} />
                            <Route path="/InspectionReport" element={<InspectionReport />} />
                            <Route path="/Inspections" element={<Inspections />} />
                            <Route path="/LeaseDetails" element={<LeaseDetails />} />
                            <Route path="/LeaseManagement" element={<LeaseManagement />} />
                            <Route path="/MaintenanceMonitoring" element={<MaintenanceMonitoring />} />
                            <Route path="/MaintenanceSchedules" element={<MaintenanceSchedules />} />
                            <Route path="/MaintenanceSettings" element={<MaintenanceSettings />} />
                            <Route path="/Participants" element={<Participants />} />
                            <Route path="/PromptOptimization" element={<PromptOptimization />} />
                            <Route path="/Properties" element={<Properties />} />
                            <Route path="/PropertyDashboard" element={<PropertyDashboard />} />
                            <Route path="/PropertyDetails" element={<PropertyDetails />} />
                            <Route path="/PropertyLogs" element={<PropertyLogs />} />
                            <Route path="/PropertyMaintenanceCalendar" element={<PropertyMaintenanceCalendar />} />
                            <Route path="/QASessions" element={<QASessions />} />
                            <Route path="/RAGProcessingQueue" element={<RAGProcessingQueue />} />
                            <Route path="/RoleManagement" element={<RoleManagement />} />
                            <Route path="/ScheduleOptimization" element={<ScheduleOptimization />} />
                            <Route path="/SemanticSearch" element={<SemanticSearch />} />
                            <Route path="/Settings" element={<Settings />} />
                            <Route path="/SnowflakeIntegration" element={<SnowflakeIntegration />} />
                            <Route path="/StaffManagement" element={<StaffManagement />} />
                            <Route path="/TagManagement" element={<TagManagement />} />
                            <Route path="/TechnicalReview" element={<TechnicalReview />} />
                            <Route path="/TemplateManagementHub" element={<TemplateManagementHub />} />
                            <Route path="/Templates" element={<Templates />} />
                            <Route path="/TenancyAgreements" element={<TenancyAgreements />} />
                            <Route path="/TenantCommunication" element={<TenantCommunication />} />
                            <Route path="/WelcomePackReview" element={<WelcomePackReview />} />
                            <Route path="/WorkOrderDashboard" element={<WorkOrderDashboard />} />
                            <Route path="/WorkOrderDetails" element={<WorkOrderDetails />} />
                            <Route path="/WorkOrderSchedule" element={<WorkOrderSchedule />} />
                            <Route path="/WorkOrders" element={<WorkOrders />} />
                        </Routes>
                    </Layout>
                </ProtectedRoute>
            } />
        </Routes>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}