
import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  Building2,
  ClipboardList,
  FileCheck2,
  Settings,
  LogOut,
  Menu,
  X,
  Zap,
  Users,
  Wrench,
  Calendar as CalendarIcon,
  Activity,
  Files,
  Upload,
  Repeat,
  Sparkles,
  Mail,
  TrendingUp,
  Search,
  Shield,
  Tag,
  Database,
  Link as LinkIcon,
  GitCompare,
  MessageSquare,
  ChevronRight,
  Bot,
  UserCircle,
  Home,
  Cog,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import OfflineIndicator from '@/components/offline/OfflineIndicator';
import { PWAInstallPrompt } from '@/components/offline/PWAInstaller';
import NotificationBell from '@/components/notifications/NotificationBell';
import BottomNavigation from '@/components/mobile/BottomNavigation';
import { isAdmin, isInspector } from '@/components/utils/permissions';

export default function Layout({ children, currentPageName }) {
  const { user, loading, signOut, authz } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [openSections, setOpenSections] = React.useState({});
  const integrationsNavItem = { name: 'Integrations', icon: LinkIcon, page: 'Integrations' };

  const addIntegrationsNavItem = (items = []) => {
    if (!items.some((item) => item.page === 'Settings')) {
      return items;
    }

    if (items.some((item) => item.page === 'Integrations')) {
      return items;
    }

    const nextItems = [...items];
    const settingsIndex = nextItems.findIndex((item) => item.page === 'Settings');
    nextItems.splice(settingsIndex + 1, 0, integrationsNavItem);
    return nextItems;
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  // Dynamic navigation based on user role
  const getNavigation = () => {
    const userRole = authz?.role || 'basic';

    if (isAdmin(user)) {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' }
        ],
        sections: [
          {
            name: 'AI & Automation',
            icon: Bot,
            items: [
              { name: 'AI Assistant', icon: Sparkles, page: 'AIAssistant' },
              { name: 'Q&A Sessions', icon: MessageSquare, page: 'QASessions' },
              { name: 'Agent Knowledge', icon: Database, page: 'AgentKnowledgeManagement' },
              { name: 'Knowledge Guide', icon: FileText, page: 'AgentKnowledgeGuide' },
              { name: 'DSPy Pipeline', icon: Activity, page: 'DSPyMonitoring' },
              { name: 'Prompt Optimization', icon: TrendingUp, page: 'PromptOptimization' },
              { name: 'A/B Testing', icon: GitCompare, page: 'ABTestDashboard' }
            ]
          },
          {
            name: 'Participants & Contacts',
            icon: UserCircle,
            items: [
              { name: 'Participants', icon: Users, page: 'Participants' },
              { name: 'Contacts', icon: Users, page: 'Contacts' },
              { name: 'Welcome Pack Review', icon: FileCheck2, page: 'WelcomePackReview' }
            ]
          },
          {
            name: 'Data Intelligence',
            icon: Search,
            items: [
              { name: 'Entity Linking', icon: LinkIcon, page: 'EntityLinking' },
              { name: 'Entity Enrichment', icon: TrendingUp, page: 'EntityEnrichment' },
              { name: 'Linking Rules', icon: Zap, page: 'EntityLinkingRules' },
              { name: 'Semantic Search', icon: Search, page: 'SemanticSearch' },
              { name: 'RAG Queue', icon: Sparkles, page: 'RAGProcessingQueue' }
            ]
          },
          {
            name: 'Communications',
            icon: Mail,
            items: [
              { name: 'Schedule Optimizer', icon: TrendingUp, page: 'ScheduleOptimization' },
              { name: 'Tenant Responses', icon: Mail, page: 'TenantCommunication' },
              { name: 'Email Templates', icon: Mail, page: 'EmailTemplates' }
            ]
          },
          {
            name: 'Properties',
            icon: Building2,
            items: [
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Leases', icon: FileCheck2, page: 'LeaseManagement' },
              { name: 'Entry Notices', icon: FileCheck2, page: 'EntryNotices' },
              { name: 'Form 18a Agreements', icon: FileCheck2, page: 'TenancyAgreements' }
            ]
          },
          {
            name: 'Documents',
            icon: Files,
            items: [
              { name: 'Documents', icon: Files, page: 'Documents' },
              { name: 'Form Processing', icon: FileText, page: 'FormProcessing' },
              { name: 'Tag Management', icon: Tag, page: 'TagManagement' }
            ]
          },
          {
            name: 'People Management',
            icon: Users,
            items: [
              { name: 'Staff', icon: Users, page: 'StaffManagement' },
              { name: 'Contractors', icon: Wrench, page: 'Contractors' }
            ]
          },
          {
            name: 'Maintenance & Inspections',
            icon: Wrench,
            items: [
              { name: 'Calendar', icon: CalendarIcon, page: 'PropertyMaintenanceCalendar' },
              { name: 'Inspections', icon: FileCheck2, page: 'Inspections' },
              { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' },
              { name: 'Maintenance Schedules', icon: Repeat, page: 'MaintenanceSchedules' },
              { name: 'Automation', icon: Settings, page: 'MaintenanceSettings' },
              { name: 'Monitoring', icon: Activity, page: 'MaintenanceMonitoring' }
            ]
          },
          {
            name: 'Templates',
            icon: ClipboardList,
            items: [
              { name: 'Template Hub', icon: ClipboardList, page: 'TemplateManagementHub' },
              { name: 'Inspection Templates', icon: FileCheck2, page: 'Templates' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Bulk Jobs', icon: Upload, page: 'BulkUploadMonitoring' },
              { name: 'Snowflake', icon: Database, page: 'SnowflakeIntegration' },
              { name: 'Roles', icon: Shield, page: 'RoleManagement' },
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'operations_manager') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' }
        ],
        sections: [
          {
            name: 'Data Intelligence',
            icon: Search,
            items: [
              { name: 'Semantic Search', icon: Search, page: 'SemanticSearch' },
              { name: 'RAG Queue', icon: Sparkles, page: 'RAGProcessingQueue' },
              { name: 'Schedule Optimizer', icon: TrendingUp, page: 'ScheduleOptimization' }
            ]
          },
          {
            name: 'People',
            icon: UserCircle,
            items: [
              { name: 'Participants', icon: Users, page: 'Participants' },
              { name: 'Contacts', icon: Users, page: 'Contacts' },
              { name: 'Staff', icon: Users, page: 'StaffManagement' },
              { name: 'Contractors', icon: Wrench, page: 'Contractors' }
            ]
          },
          {
            name: 'Properties & Documents',
            icon: Building2,
            items: [
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Documents', icon: Files, page: 'Documents' }
            ]
          },
          {
            name: 'Operations',
            icon: Wrench,
            items: [
              { name: 'Calendar', icon: CalendarIcon, page: 'PropertyMaintenanceCalendar' },
              { name: 'Inspections', icon: FileCheck2, page: 'Inspections' },
              { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' },
              { name: 'Automation', icon: Settings, page: 'MaintenanceSettings' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'property_manager') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' },
          { name: 'Semantic Search', icon: Search, page: 'SemanticSearch' }
        ],
        sections: [
          {
            name: 'People',
            icon: UserCircle,
            items: [
              { name: 'Participants', icon: Users, page: 'Participants' },
              { name: 'Contacts', icon: Users, page: 'Contacts' }
            ]
          },
          {
            name: 'Properties',
            icon: Building2,
            items: [
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Leases', icon: FileCheck2, page: 'LeaseManagement' },
              { name: 'Entry Notices', icon: FileCheck2, page: 'EntryNotices' },
              { name: 'Documents', icon: Files, page: 'Documents' }
            ]
          },
          {
            name: 'Maintenance',
            icon: Wrench,
            items: [
              { name: 'Calendar', icon: CalendarIcon, page: 'PropertyMaintenanceCalendar' },
              { name: 'Inspections', icon: FileCheck2, page: 'Inspections' },
              { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'support_coordinator') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' }
        ],
        sections: [
          {
            name: 'People',
            icon: UserCircle,
            items: [
              { name: 'Participants', icon: Users, page: 'Participants' },
              { name: 'Contacts', icon: Users, page: 'Contacts' }
            ]
          },
          {
            name: 'Operations',
            icon: Wrench,
            items: [
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Calendar', icon: CalendarIcon, page: 'PropertyMaintenanceCalendar' },
              { name: 'Inspections', icon: FileCheck2, page: 'Inspections' },
              { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'team_leader') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' }
        ],
        sections: [
          {
            name: 'People',
            icon: UserCircle,
            items: [
              { name: 'Participants', icon: Users, page: 'Participants' },
              { name: 'Contacts', icon: Users, page: 'Contacts' },
              { name: 'Staff', icon: Users, page: 'StaffManagement' }
            ]
          },
          {
            name: 'Operations',
            icon: Wrench,
            items: [
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Calendar', icon: CalendarIcon, page: 'PropertyMaintenanceCalendar' },
              { name: 'Inspections', icon: FileCheck2, page: 'Inspections' },
              { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'compliance_officer') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' }
        ],
        sections: [
          {
            name: 'Properties',
            icon: Building2,
            items: [
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Entry Notices', icon: FileCheck2, page: 'EntryNotices' }
            ]
          },
          {
            name: 'Templates & Inspections',
            icon: ClipboardList,
            items: [
              { name: 'Template Hub', icon: ClipboardList, page: 'TemplateManagementHub' },
              { name: 'Inspection Templates', icon: FileCheck2, page: 'Templates' },
              { name: 'Inspections', icon: FileCheck2, page: 'Inspections' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'case_manager') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' }
        ],
        sections: [
          {
            name: 'People & Properties',
            icon: UserCircle,
            items: [
              { name: 'Participants', icon: Users, page: 'Participants' },
              { name: 'Contacts', icon: Users, page: 'Contacts' },
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'accounts') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' },
          { name: 'Properties', icon: Building2, page: 'Properties' },
          { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' }
        ],
        sections: [
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'support_worker') {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' },
          { name: 'Properties', icon: Building2, page: 'Properties' },
          { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' }
        ],
        sections: [
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (isInspector(user)) {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' }
        ],
        sections: [
          {
            name: 'Operations',
            icon: Wrench,
            items: [
              { name: 'Properties', icon: Building2, page: 'Properties' },
              { name: 'Documents', icon: Files, page: 'Documents' },
              { name: 'Inspections', icon: FileCheck2, page: 'Inspections' },
              { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' }
            ]
          },
          {
            name: 'System',
            icon: Cog,
            items: [
              { name: 'Settings', icon: Settings, page: 'Settings' },
              { name: 'About', icon: Zap, page: 'About' }
            ]
          }
        ]
      };
    } else if (userRole === 'contractor') {
      return {
        single: [
          { name: 'My Jobs', icon: Wrench, page: 'ContractorPortal' },
          { name: 'Settings', icon: Settings, page: 'Settings' },
          { name: 'About', icon: Zap, page: 'About' }
        ],
        sections: []
      };
    } else {
      return {
        single: [
          { name: 'Dashboard', icon: Home, page: 'Dashboard' },
          { name: 'Settings', icon: Settings, page: 'Settings' },
          { name: 'About', icon: Zap, page: 'About' }
        ],
        sections: []
      };
    }
  };

  const navigation = getNavigation();
  const normalizedNavigation = {
    single: addIntegrationsNavItem(navigation.single || []),
    sections: (navigation.sections || []).map((section) => ({
      ...section,
      items: addIntegrationsNavItem(section.items || []),
    })),
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] text-gray-100">
      <style>{`
        :root {
          --background: #0a0e14;
          --surface: #151b23;
          --surface-elevated: #1a2128;
          --primary: #10b981;
          --primary-hover: #059669;
          --secondary: #3b82f6;
          --border: #3d4a5c;
          --text-primary: #ffffff;
          --text-secondary: #d1d5db;
          --text-muted: #9ca3af;
        }
        
        * {
          scrollbar-width: thin;
          scrollbar-color: #374151 #1a2128;
        }
        
        *::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        *::-webkit-scrollbar-track {
          background: #1a2128;
        }
        
        *::-webkit-scrollbar-thumb {
          background-color: #374151;
          border-radius: 4px;
        }
        
        *::-webkit-scrollbar-thumb:hover {
          background-color: #4b5563;
        }
      `}</style>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#151b23] border-b border-[#2d3748]">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-emerald-500" />
            <span className="font-bold text-lg">InspectPro</span>
          </div>
          <div className="flex items-center gap-2">
            {user && <NotificationBell user={user} />}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col bg-[#151b23] border-r border-[#2d3748]">
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex items-center gap-2 px-6 py-6 border-b border-[#2d3748]">
            <Zap className="w-8 h-8 text-emerald-500" />
            <span className="font-bold text-xl">InspectPro</span>
          </div>

          <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
            {/* Single items without grouping */}
            {normalizedNavigation.single?.map((item) => {
              const isActive = currentPageName === item.page;
              return (
                <Link
                  key={item.name}
                  to={createPageUrl(item.page)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${isActive
                    ? 'bg-emerald-500/20 text-emerald-400 shadow-sm border border-emerald-500/30'
                    : 'text-gray-300 hover:text-white hover:bg-[#1a2128]'
                    }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}

            {/* Grouped sections with accordion */}
            {normalizedNavigation.sections?.map((section) => {
              const hasActiveItem = section.items.some(item => item.page === currentPageName);
              const sectionKey = section.name;
              const isOpen = openSections[sectionKey] !== undefined ? openSections[sectionKey] : hasActiveItem;

              return (
                <Collapsible
                  key={section.name}
                  open={isOpen}
                  onOpenChange={(open) => setOpenSections(prev => ({ ...prev, [sectionKey]: open }))}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-semibold text-gray-300 hover:text-white hover:bg-[#1a2128] rounded-lg transition-all group">
                    <div className="flex items-center gap-2">
                      <section.icon className="w-4 h-4" />
                      <span>{section.name}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-1 ml-3 space-y-1">
                    {section.items.map((item) => {
                      const isActive = currentPageName === item.page;
                      return (
                        <Link
                          key={item.name}
                          to={createPageUrl(item.page)}
                          className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-all ${isActive
                            ? 'bg-emerald-500/20 text-emerald-400 border-l-2 border-emerald-500'
                            : 'text-gray-400 hover:text-white hover:bg-[#1a2128] border-l-2 border-transparent'
                            }`}
                        >
                          <item.icon className="w-4 h-4" />
                          {item.name}
                        </Link>
                      );
                    })}
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </nav>

          {user && (
            <div className="px-3 py-4 border-t border-[#2d3748]">
              <div className="flex items-center gap-2 px-3 py-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <span className="text-sm font-semibold text-emerald-500">
                    {user.user_metadata?.full_name?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.user_metadata?.full_name || user.email}</p>
                  <p className="text-xs text-gray-500 truncate">{authz?.role || 'User'}</p>
                </div>
                <NotificationBell user={user} />
              </div>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="w-full justify-start text-gray-400 hover:text-white hover:bg-[#1a2128]"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileMenuOpen(false)}>
          <aside className="fixed inset-y-0 left-0 w-64 bg-[#151b23] border-r border-[#2d3748] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <nav className="flex-1 px-3 py-6 space-y-2 mt-16 overflow-y-auto pb-8">
              {/* Single items */}
              {normalizedNavigation.single?.map((item) => {
                const isActive = currentPageName === item.page;
                return (
                  <Link
                    key={item.name}
                    to={createPageUrl(item.page)}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${isActive
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-[#1a2128]'
                      }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}

              {/* Grouped sections */}
              {normalizedNavigation.sections?.map((section) => {
                const hasActiveItem = section.items.some(item => item.page === currentPageName);
                const sectionKey = section.name;
                const isOpen = openSections[sectionKey] !== undefined ? openSections[sectionKey] : hasActiveItem;

                return (
                  <Collapsible
                    key={section.name}
                    open={isOpen}
                    onOpenChange={(open) => setOpenSections(prev => ({ ...prev, [sectionKey]: open }))}
                  >
                    <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-semibold text-gray-300 hover:text-white hover:bg-[#1a2128] rounded-lg transition-all">
                      <div className="flex items-center gap-2">
                        <section.icon className="w-4 h-4" />
                        <span>{section.name}</span>
                      </div>
                      <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-1 ml-3 space-y-1">
                      {section.items.map((item) => {
                        const isActive = currentPageName === item.page;
                        return (
                          <Link
                            key={item.name}
                            to={createPageUrl(item.page)}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-all ${isActive
                              ? 'bg-emerald-500/20 text-emerald-400 border-l-2 border-emerald-500'
                              : 'text-gray-400 hover:text-white hover:bg-[#1a2128] border-l-2 border-transparent'
                              }`}
                          >
                            <item.icon className="w-4 h-4" />
                            {item.name}
                          </Link>
                        );
                      })}
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </nav>

            {user && (
              <div className="px-3 py-4 pb-24 border-t border-[#2d3748] bg-[#151b23]">
                <div className="flex items-center gap-3 px-3 py-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <span className="text-sm font-semibold text-emerald-500">
                      {user.user_metadata?.full_name?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.user_metadata?.full_name || user.email}</p>
                    <p className="text-xs text-gray-500 truncate">{user.user_metadata?.role || 'User'}</p>
                  </div>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-gray-400 hover:text-white hover:bg-[#1a2128]"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64 min-h-screen pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="w-full">
          {children}
        </div>
      </main>

      {/* Bottom Navigation - Mobile Only */}
      {user && (
        <BottomNavigation
          user={user}
          onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        />
      )}

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />

      {/* Offline Indicator */}
      <OfflineIndicator />
    </div>
  );
}
