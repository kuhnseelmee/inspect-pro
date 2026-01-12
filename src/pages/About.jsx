import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  CheckCircle2, 
  Calendar,
  Bell,
  Smartphone,
  RefreshCw,
  Activity,
  Sparkles,
  FileText,
  FileCheck2,
  ClipboardList,
  Wrench,
  Users,
  Upload,
  Building2,
  TrendingUp,
  GitCompare,
  BarChart3,
  Link as LinkIcon,
  Database,
  Tag,
  Search,
  Shield,
  MessageSquare,
  Menu,
  History
} from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
                <Zap className="w-12 h-12 text-emerald-500" />
                <h1 className="text-4xl md:text-5xl font-bold text-white">InspectPro</h1>
              </div>
              <Badge className="bg-purple-500/20 text-purple-500 text-sm">
                Version 4.28.0
              </Badge>
          <p className="text-gray-400 mt-4">
            Professional Property Inspection & Maintenance Management System
          </p>
        </div>

        {/* What's New */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-500" />
                What's New in Version 4.28.0
              </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Automated AI Agent Workflows</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive automation system for AI agents with health-based task creation, knowledge source change detection, and proactive search automation. 
                    <strong className="text-purple-400"> Enhanced Task Creation:</strong> Automated tasks include detailed impact assessments showing percentage of knowledge base affected. Comprehensive recommended actions with numbered steps for resolution. Document-specific metadata including IDs, types, and confidence scores for tracking. Automatic priority assignment based on severity and impact scope. Enhanced task descriptions with compliance risks and quality impacts clearly stated. 
                    <strong className="text-purple-400"> Agent Retraining Automation:</strong> Monitors knowledge source changes including document additions, removals, and health degradation. Automatically triggers agent re-analysis when significant updates detected (30 percent document count change, 20 percent health drop). Creates retraining tasks for all agents bound to affected knowledge sources. Tracks change history with confidence scoring and impact assessment. Updates source metadata with last retraining check timestamp and pending retraining flags. 
                    <strong className="text-purple-400"> Change Detection Logic:</strong> Document count changes trigger retraining at 10 percent threshold (moderate) or 30 percent threshold (major). Health score degradation of 20 points or more triggers high-priority retraining. New critical issues automatically flag sources for agent review. Time-based retraining after 30 days without checks for baseline quality maintenance. Force retraining options for manual intervention when needed. 
                    <strong className="text-purple-400"> Proactive Search Automation:</strong> Analyzes query patterns from QA sessions to detect frequent topics and content gaps. AI examines last 20 sessions per knowledge source for pattern identification. Identifies recurring themes, complex queries, and failed search patterns. Automatically initiates searches based on detected patterns with high confidence (75 percent plus). Creates tasks with search results pre-populated for admin review. 
                    <strong className="text-purple-400"> Pattern Analysis:</strong> Five pattern types detected: frequent topic, content gap, recurring theme, complex query, failed search. Each pattern includes example user queries showing the trend. Suggested proactive search query to address the pattern. Expected benefit description (time saved, better coverage). Confidence scoring for pattern validity (0-1 scale). 
                    <strong className="text-purple-400"> Automated Search Execution:</strong> High-priority patterns automatically trigger contextual semantic searches. Top 5 results extracted with key findings for immediate value. Search results stored in task metadata for admin review and action. Pattern-based search queries optimized for comprehensive coverage. Results link to source documents for quick access. 
                    <strong className="text-purple-400"> Workflow Orchestration:</strong> Central orchestrator coordinates three automated workflows: health monitoring, agent retraining, proactive search. Runs all workflows in parallel for efficiency with error isolation. Creates consolidated summary notifications for admins when activity detected. Updates workflow execution history with timestamps and results. Enables selective workflow execution for testing and troubleshooting. 
                    <strong className="text-purple-400"> Automation Dashboard:</strong> Dedicated Automation tab in Agent Knowledge Management showing workflow controls. Individual workflow toggles for health monitoring, retraining, and proactive search. Run all workflows button for comprehensive automation execution. Run individual workflow buttons for targeted testing and manual triggers. Real-time stats showing automation-generated tasks by type and priority. Recent automation tasks list with metadata and status indicators. Workflow schedule information showing execution frequency. 
                    <strong className="text-purple-400"> Task Categorization:</strong> Four task types: ai_retraining (agent re-analysis required), ai_proactive_search (pattern-based search results), data_quality_review (quality issues), compliance_review (expired documents). Color-coded badges for quick visual identification. Priority-based sorting with urgent, high, medium, low levels. Metadata includes workflow source, confidence scores, and affected entities. 
                    <strong className="text-purple-400"> Notification Integration:</strong> In-app notifications created for significant automation events. Email alerts sent by scheduledHealthMonitor for critical issues. Consolidated summary notifications prevent alert fatigue. Links to relevant entities and tasks for quick action. Priority-based notification routing ensures urgent issues get immediate attention. 
                    New functions: agentRetrainingTrigger (monitors source changes and creates retraining tasks), proactiveSearchAutomation (analyzes patterns and initiates searches), automatedWorkflowOrchestrator (coordinates all automated workflows). New component: AgentAutomationDashboard (workflow controls and task monitoring). Enhanced scanKnowledgeSources with detailed task creation including impact assessments and action plans. Automation tab added to Agent Knowledge Management page for centralized workflow control.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Advanced Agent Knowledge Management Enhancements</h3>
                  <p className="text-sm text-gray-400">
                    Three major AI-powered improvements to the knowledge management system for proactive monitoring, intelligent search, and template optimization. 
                    <strong className="text-emerald-400"> Proactive Health Monitoring:</strong> Automated scheduled health checks run daily on all active knowledge sources with email alerts sent to admins when issues detected. Real-time health dashboard shows critical, warning, and healthy source counts with average health percentage. In-app notification creation for critical issues requiring immediate attention. Automated alert consolidation prevents notification spam with bundled issue reporting. System-wide health overview with detailed per-source breakdowns and issue categorization. 
                    <strong className="text-emerald-400"> Scheduled Health Monitor Function:</strong> Runs automated scans invoking scanKnowledgeSources for each active source. Updates knowledge sources with last health check timestamp and current scores. Detects critical issues (health below 60% or severity=critical) and sends consolidated email alerts. Creates in-app urgent notifications for admins when critical problems found. Returns monitoring summary with sources scanned, average health, alerts sent, and critical issue count. 
                    <strong className="text-emerald-400"> Proactive Monitor Component:</strong> Visual health stats showing healthy/warning/critical source counts with color-coded cards. Automated monitoring toggle for enabling daily health checks with email notifications. Last check timestamp display for monitoring transparency. Run on-demand health check button for immediate analysis. Integration with notification bell for alert visibility. 
                    <strong className="text-purple-400"> Contextual Semantic Search:</strong> Conversation history memory maintains last 3 question-answer exchanges for context-aware follow-ups. Enhanced query building incorporates previous questions and answers into current search context. AI re-ranking of results considering conversation topics and logical sequence patterns. Key findings extraction from top 5 results with source attribution and confidence scores. Finding types: answer, fact, insight, data, reference with actionable flagging. 
                    <strong className="text-purple-400"> Contextual Search Function:</strong> Accepts conversation context array with previous queries and summaries for enhanced relevance. Performs standard RAG search then applies AI re-ranking based on dialogue history. Extracts structured key findings from top results with document indexing. Provides search summary explaining results in context of conversation flow. Returns findings with source document titles, confidence scores, and actionability flags. 
                    <strong className="text-purple-400"> Contextual Search Component:</strong> Maintains conversation history with query, results, findings, and timestamps. Chat-style interface with user questions and AI responses with result cards. Key findings displayed in emerald-themed cards with finding type badges. Expandable result details showing match analysis and score breakdowns. Real-time conversation context indicator showing questions asked. Auto-scroll to latest results for seamless experience. 
                    <strong className="text-blue-400"> Template Performance Optimization:</strong> Analyzes extraction success rates and confidence scores across all template submissions. Identifies problem fields with consistently low confidence (below 70% average). Tracks common validation errors and failure patterns for optimization insights. AI-powered optimization engine improves extraction prompts based on performance data. 
                    <strong className="text-blue-400"> Template Optimizer Function:</strong> Requires minimum 3 submissions for statistically valid analysis. Calculates average confidence, success rates, and per-field performance metrics. Identifies low-confidence fields and common validation errors from real usage. AI generates optimized extraction prompt addressing identified weaknesses. Suggests field description improvements with reasoning for each change. Recommends field type corrections and required/optional status adjustments. Provides example values to guide more accurate extraction. Estimates accuracy improvement percentage based on optimization depth. 
                    <strong className="text-blue-400"> Template Optimizer Component:</strong> Displays template performance stats: submission count and average confidence percentage. Visual accuracy indicator with color-coded progress bar (emerald 80%+, amber 60-80%, red below). Optimize with AI button triggers performance analysis workflow. Results dialog shows current performance, expected improvement, and optimized prompt. Field-by-field improvements with before/after descriptions and reasoning explanations. Apply optimization button updates template with new version number and metadata. Disabled for templates with fewer than 3 submissions (insufficient data). 
                    <strong className="text-blue-400"> Form Processing Integration:</strong> Template Optimization section automatically appears for templates with 3+ submissions. Grid layout displays optimizer cards for each eligible template with real-time performance data. Query client invalidation ensures stats refresh after optimization applied. 
                    New functions: scheduledHealthMonitor (automated daily health checks), contextualSemanticSearch (conversation-aware search), optimizeTemplate (AI template improvement). New components: ProactiveHealthMonitor (health overview dashboard), ContextualSearch (conversational search interface), TemplateOptimizer (template performance analyzer). Enhanced Agent Knowledge Management with Contextual Search tab for conversational document discovery. Enhanced Semantic Search page with Standard and Contextual tabs for different search modes. Enhanced Form Processing with automatic template optimizer display for high-usage templates.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version 4.26.0 */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.26.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Agent Knowledge Management User Guide</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive documentation for the Agent Knowledge Management system with step-by-step tutorials and best practices. 
                    <strong className="text-blue-400"> Complete User Guide:</strong> New dedicated guide page with collapsible sections covering all system features. Step-by-step instructions for creating knowledge sources with screenshots and examples. Agent binding configuration tutorial with priority settings and query controls. Semantic search explanation with technical details on OpenAI embeddings. Health monitoring documentation with issue severity levels and automated actions. Real-world workflow example showing complete setup process from upload to query. Advanced features guide covering multi-source prioritization, dynamic filters, and access control. 
                    <strong className="text-blue-400"> Interactive Navigation:</strong> Expandable sections for easy navigation between topics. Quick links to Agent Knowledge Management from guide. Color-coded sections matching system components (emerald for sources, blue for bindings, purple for search). 
                    <strong className="text-blue-400"> Troubleshooting Section:</strong> Common issues with actionable solutions (no results, low relevance, wrong documents). Best practices for configuring access levels and priorities. Performance optimization tips for query configurations. 
                    <strong className="text-blue-400"> Technical Specifications:</strong> Complete technical details on embedding model (text-embedding-3-small), vector dimensions (1536), similarity metric (cosine), and chunking strategy. Query configuration parameter explanations with recommended defaults. Access control enforcement logic documentation. 
                    New page: AgentKnowledgeGuide with comprehensive tutorials and reference material. Added to Layout navigation under AI & Automation section. Visual step cards with numbered workflows for easier learning.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">AI-Powered NDIS Document Processing</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive automatic extraction and categorization for all NDIS-related documents with unified processing orchestration. 
                    <strong className="text-emerald-400"> Unified Document Orchestrator:</strong> processNDISDocument automatically detects document type and routes to specialized extractors. Supports Welcome Packs, Service Agreements, NDIS Plans, Support Schedules, Incident Reports, Progress Reports, and generic NDIS documents. Fallback to generic extraction if specialized extractor fails for reliability. Auto-updates document with processing results and triggers entity linking pipeline. 
                    <strong className="text-emerald-400"> NDIS Plan Extraction:</strong> Extracts participant details, NDIS numbers, plan dates, and management types. Captures complete funding breakdown by category (Core Supports, Capacity Building, etc.). Parses line items with support codes, unit prices, quantities, and totals. Extracts participant goals, support coordinator, and plan manager details. Validates NDIS number format (9 digits) and date logic. Auto-links to existing participants and updates funding type. 
                    <strong className="text-emerald-400"> Support Schedule Extraction:</strong> Parses individual support shifts with dates, times, workers, and costs. Extracts support types, NDIS line items, and hourly rates. Calculates total hours and costs for schedule periods. Identifies support workers with contact details and qualifications. Links schedules to participants and properties automatically. Validates shift data quality and completeness. 
                    <strong className="text-emerald-400"> Incident Report Extraction:</strong> Comprehensive incident detail extraction including date, time, type, and severity. Captures witness information, immediate actions taken, and medical treatment details. Tracks emergency service involvement, family notifications, and NDIS reportability. Extracts corrective actions with responsible persons and due dates. Documents contributing factors and preventive measures. Flags severe/critical incidents for urgent review. Validates required fields and completeness. 
                    <strong className="text-emerald-400"> Generic NDIS Extraction:</strong> Fallback extractor for any NDIS document not matching specific types. Identifies document category, key information fields, and summary. Extracts contacts mentioned, important dates, and costs. Provides structured data for custom document types. Flexibility for future NDIS document formats. 
                    <strong className="text-emerald-400"> Auto-Processing Integration:</strong> Document uploader automatically triggers processing for NDIS document types. Background processing with toast notifications for progress updates. Real-time status indicators during extraction. Seamless integration with existing upload workflow. 
                    <strong className="text-emerald-400"> Enhanced Document Types:</strong> Upload dialog now includes NDIS Plan, Service Agreement, Welcome Pack, Support Schedule, and Incident Report as first-class types. Document list shows extraction confidence badges (green 80%+, amber 60-80%, red below 60%). 
                    <strong className="text-emerald-400"> Review Interface:</strong> ExtractedDataReviewPanel displays parsed data with edit, approve, and reject workflows. Shows validation warnings and errors with severity indicators. Field-level editing before approval with save functionality. Supports all extraction types with specialized field rendering. 
                    New functions: processNDISDocument (orchestrator), extractNDISPlan (plan parser), extractSupportSchedule (roster parser), extractIncidentReport (incident parser), extractGenericNDISDocument (fallback). New component: ExtractedDataReviewPanel for admin data verification. Enhanced DocumentUploader with auto-processing triggers. Automatic entity linking after successful extraction.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">AI Template Suggestion and Optimization</h3>
                  <p className="text-sm text-gray-400">
                    Intelligent template creation and improvement with automated schema generation and consolidation recommendations. 
                    <strong className="text-purple-400"> Automatic Template Suggestion:</strong> Upload any PDF form and AI generates complete extraction template. Analyzes form structure to identify all extractable fields with types and descriptions. Suggests field requirements based on form validation rules. Auto-categorizes forms into NDIS or property management types. Generates optimized extraction prompts for maximum accuracy. Provides confidence scores for suggested schemas. 
                    <strong className="text-purple-400"> Template Improvement Analysis:</strong> Scans all existing templates for optimization opportunities. Identifies low-performing templates with success rates below 50 percent or confidence below 60 percent. Detects unused templates that have never been used. Discovers duplicate or overlapping templates with 60 percent plus field similarity. Suggests field consolidation for templates in same category. 
                    <strong className="text-purple-400"> AI-Powered Deep Analysis:</strong> For high-use templates (5 plus uses), runs deep AI analysis to suggest missing fields with justifications. Identifies redundant or unclear fields to remove or clarify. Generates improved extraction prompts for better accuracy. Provides overall recommendations for template evolution. 
                    <strong className="text-purple-400"> Template Consolidation:</strong> Detects templates with significant field overlap. Suggests merging similar templates to reduce maintenance. Shows shared fields between duplicate candidates. Calculates similarity scores for consolidation decisions. 
                    <strong className="text-purple-400"> Coverage Gap Detection:</strong> Identifies categories with no templates. Suggests new template creation for missing coverage areas. Helps maintain comprehensive form processing capabilities. 
                    <strong className="text-purple-400"> Interactive Template Editor:</strong> Suggested templates can be edited before creation. Add or remove fields with inline controls. Modify field types, descriptions, and requirements. Edit extraction prompts for customization. Preview complete schema before saving. 
                    <strong className="text-purple-400"> Analytics Integration:</strong> Analysis shows total templates, active count, issues found, and avg success rate. Color-coded severity levels (high, medium, low) for prioritization. Actionable recommendations with specific next steps. Template performance metrics displayed with improvements. 
                    <strong className="text-purple-400"> Usage Pattern Intelligence:</strong> Analyzes template usage statistics for improvement insights. Identifies patterns in successful vs failed extractions. Suggests optimizations based on real-world performance data. 
                    New functions: suggestFormTemplate (AI schema generation from PDFs), analyzeTemplates (comprehensive template optimization analysis). New components: AITemplateSuggestion (upload and create workflow), TemplateImprovements (analysis dashboard). Integrated into Templates tab with side-by-side suggestion and analysis panels.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-indigo-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">AI-Powered PDF Form Extraction Processor</h3>
                  <p className="text-sm text-gray-400">
                    Complete form processing system with AI extraction, templates, and analytics for NDIS and property documents. 
                    <strong className="text-purple-400"> FormSubmission Entity:</strong> Tracks uploaded forms with extraction status (pending, extracting, extracted, needs review, stored, failed). Stores extracted data with per-field confidence scores and validation errors. Records processing time, AI model used, and enrichment status. Category classification for NDIS service, participant, medical, funding, and property management. 
                    <strong className="text-purple-400"> FormTemplate Entity:</strong> Reusable extraction templates with JSON schemas defining fields to extract. Custom extraction prompts for AI guidance. Usage statistics with success rates, average confidence, and processing times. Version tracking for template evolution. Active/inactive status management. 
                    <strong className="text-purple-400"> AI Extraction Function:</strong> Uses GPT-4o vision to extract structured data from PDFs. Validates required fields and calculates overall confidence scores. Automatic status assignment based on confidence and validation. Updates template statistics after each extraction. 
                    <strong className="text-purple-400"> Seeded Templates:</strong> 8 pre-built templates: Service Agreement (NDIS), Lease Agreement (property), RTA Entry Notice Form 9 (Queensland), Building Safety Checklist, Progress Report (NDIS), Medical Information Consent, Maintenance Request, NDIS Plan Summary. Each template defines 6-8 extraction fields with types and validation rules. 
                    <strong className="text-purple-400"> Form Processing UI:</strong> Main dashboard with stats (total submissions, pending, needs review, completed, avg confidence). Submission cards showing status, confidence progress bars, and action buttons. Template library with usage stats and field counts. Analytics tab with category breakdowns, usage charts, and performance tables. 
                    <strong className="text-purple-400"> Bulk Processing:</strong> Process multiple pending submissions at once. Automatic queue management with progress tracking. Batch results reporting with success/failure counts. 
                    <strong className="text-purple-400"> Data Enrichment Workflow:</strong> Extract → Review → Enrich → Store pipeline. Manual review for low-confidence extractions. One-click enrichment to finalize data storage. Visual validation error display with remediation guidance. 
                    <strong className="text-purple-400"> Analytics Dashboard:</strong> Usage by template with horizontal bar charts. Submissions by category with color-coded breakdowns. Template performance table with success rates, confidence scores, and processing times. Top performing templates ranking. 
                    New entities: FormSubmission (tracks all form uploads), FormTemplate (reusable extraction schemas). New functions: extractFormData (AI extraction), seedFormTemplates (initial templates). New page: FormProcessing with submissions, templates, and analytics tabs. Complete upload workflow with template selection and real-time processing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Proactive RAG Source Management</h3>
                  <p className="text-sm text-gray-400">
                    Automated knowledge source monitoring with quality alerts and intelligent recommendations. 
                    <strong className="text-emerald-400"> Health Monitoring:</strong> Automated scanning of all active knowledge sources with health scoring (0-100%). Detects missing embeddings, expired documents, low quality AI analysis, and outdated content (6+ months old). Multi-factor health score calculation with severity-weighted penalties. Visual health dashboard with progress bars and color-coded indicators. 
                    <strong className="text-emerald-400"> Automated Task Generation:</strong> Critical issues auto-create tasks for admin review: missing embeddings (high priority), expired compliance documents (urgent priority with 7-day deadline), low quality analysis (medium priority). Tasks include affected document lists and actionable remediation steps. Links tasks to knowledge sources for context. 
                    <strong className="text-emerald-400"> Expiry Detection:</strong> Identifies documents expiring within 30 days for proactive renewal. Flags already-expired documents as critical requiring immediate attention. Supports compliance document lifecycle management. 
                    <strong className="text-emerald-400"> Quality Alerts:</strong> Detects documents with AI confidence scores below 60%. Flags documents missing required embeddings for semantic search. Identifies outdated content not updated in 6+ months. 
                    <strong className="text-emerald-400"> Intelligent Recommendations:</strong> Suggests similar documents with matching tags to add to sources. Recommends archiving unused sources (no queries in 90 days). AI-powered content gap analysis identifies missing topics and document types. Suggests 2-3 new documents to improve source coverage. 
                    <strong className="text-emerald-400"> Usage Pattern Analysis:</strong> Analyzes query history to recommend relevant additions. Tag-based similarity detection finds candidates in document library. Prioritizes recommendations by query frequency and tag overlap. 
                    <strong className="text-emerald-400"> Health Monitor UI:</strong> Dedicated tab in Agent Knowledge Management showing real-time health scores. Issue breakdown by severity (critical, high, medium, low) with color coding. Expandable issue cards with document lists and remediation actions. Recommendations panel with AI gap analysis and similar document suggestions. One-click scan for all sources or individual source scanning. 
                    <strong className="text-emerald-400"> Severity Levels:</strong> Critical (expired documents, 30-point penalty), High (missing embeddings, 20-point penalty), Medium (low quality or expiring soon, 10-15 point penalty), Low (outdated content, 5-point penalty). 
                    New function: scanKnowledgeSources with comprehensive health checks and AI gap analysis. New component: SourceHealthDashboard with visual health reporting. Integration with existing Task entity for workflow management. Automatic task assignment to admin users for review.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Real OpenAI Embeddings and Agent RAG Source Binding</h3>
                  <p className="text-sm text-gray-400">
                    Production-grade vector embeddings with controlled agent knowledge access. 
                    <strong className="text-purple-400"> OpenAI text-embedding-3-small Integration:</strong> Real vector embeddings (1536 dimensions) replace mock embeddings. Automatic text chunking (1000 chars max) with sentence boundary detection. Batch embedding generation for all document chunks. Cosine similarity search for accurate semantic matching. 
                    <strong className="text-purple-400"> Knowledge Source Entity:</strong> Curated document collections with granular access control (public, authenticated, admin-only, custom). Dynamic document filters by type, tags, entity types, and confidence scores. Usage statistics tracking with query counts and timestamps. Support for document collections, entity data, and custom source types. 
                    <strong className="text-purple-400"> Agent RAG Binding System:</strong> Links specific agents to authorized knowledge sources. Priority-based source ranking when multiple sources available. Binding types: full access, read-only, query-only. Per-binding query configuration (max results, min similarity, metadata inclusion). Usage stats per binding with query tracking and average results. 
                    <strong className="text-purple-400"> Controlled Knowledge Access:</strong> queryAgentKnowledge function enforces bindings and access control. Filters RAG results to only documents in bound knowledge sources. Respects access levels defined in KnowledgeSource. Prevents agents from accessing unauthorized documents. Auto-updates usage statistics on every query. 
                    <strong className="text-purple-400"> Semantic Search Enhancement:</strong> Updated invokeRAG search action to use cosine similarity with real embeddings. Chunk-level matching returns most relevant passage per document. Embedding-based ranking eliminates LLM dependency for search scoring. Significantly faster search performance with deterministic results. 
                    <strong className="text-purple-400"> Management UI:</strong> New Agent Knowledge Management page with dual tabs for sources and bindings. Visual binding relationships showing agent-to-source mappings. Document selection interface with embedding status indicators. Query configuration controls per binding. Real-time stats dashboard showing sources, bindings, and embedding coverage. 
                    New entities: KnowledgeSource (document collections with access control), AgentRAGBinding (agent-to-source relationships). New function: queryAgentKnowledge (filtered semantic search with binding enforcement). Enhanced Document entity with embeddings field storing chunks, vectors, and metadata. Secure OPENAI_API_KEY management for embedding generation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Menu className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Accordion-Style Navigation System</h3>
                  <p className="text-sm text-gray-400">
                    Redesigned left sidebar navigation with collapsible sections for better organization and reduced clutter. 
                    <strong className="text-emerald-400"> Intelligent Grouping:</strong> Navigation items logically organized under category headers: AI & Automation (5 items), Participants & Contacts (3 items), Data Intelligence (5 items), Communications (3 items), Properties (4 items), Documents (2 items), People Management (2 items), Maintenance & Inspections (6 items), Templates (2 items), and System (5 items). 
                    <strong className="text-emerald-400"> Accordion Behavior:</strong> Sections collapse and expand with smooth animations. Clicking section header toggles visibility of nested items. Active page section automatically expands on load. ChevronRight icon rotates 90 degrees when expanded. 
                    <strong className="text-emerald-400"> Consistent Across Roles:</strong> All user roles (Admin, Operations Manager, Property Manager, Support Coordinator, Team Leader, Compliance Officer, Case Manager, Accounts, Support Worker, Inspector, Contractor) now use the same accordion structure with role-appropriate sections shown. 
                    <strong className="text-emerald-400"> Visual Improvements:</strong> Section headers use smaller icon size (w-4 h-4) and semibold font weight for hierarchy. Nested items indented with ml-3 spacing and smaller text (text-xs). Active items show emerald border-left indicator. Better contrast with gray-300 default text and white hover state. 
                    <strong className="text-emerald-400"> Technical Implementation:</strong> Uses Radix UI Collapsible component for accessible accordion behavior. State management tracks open/closed sections with persistent preference. Navigation structure changed from flat array to object with 'single' and 'sections' arrays for flexibility.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Activity className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Enhanced Dark Theme Contrast</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive dark theme improvements for better readability and accessibility. 
                    <strong className="text-blue-400"> Improved Text Contrast:</strong> Primary text upgraded to pure white (#ffffff) from light gray. Secondary text brightened to #d1d5db for better visibility. Muted text improved to #9ca3af for subtle but readable hints. 
                    <strong className="text-blue-400"> Enhanced Borders:</strong> Border color increased from #2d3748 to #3d4a5c for clearer visual separation. Stronger dividers and card boundaries across all components. 
                    <strong className="text-blue-400"> Better Component Styling:</strong> Select dropdowns use #151b23 background with explicit white text. Hover states show #1a2128 background with white text for clarity. Selected items use emerald-500 (#10b981) background with white text. Option items default to #e5e7eb for improved contrast. 
                    <strong className="text-blue-400"> Input Improvements:</strong> Placeholder text color set to #6b7280 with full opacity. Better visibility for form hints and empty state messages. 
                    <strong className="text-blue-400"> Active Navigation States:</strong> Active links now include border (border-emerald-500/30) for double visual indicator. Text color lightened to emerald-400 from emerald-500 for better contrast against dark backgrounds. Higher opacity backgrounds (20% instead of 10%). 
                    <strong className="text-blue-400"> Badge Enhancements:</strong> Font weight increased to 600 for better legibility. Color combinations optimized for readability. 
                    Global CSS variables updated for consistent theming. All Radix UI components explicitly styled for dark mode. Improved color consistency across navigation, cards, buttons, and form elements.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <LinkIcon className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Entity Linking UX Improvements</h3>
                  <p className="text-sm text-gray-400">
                    Entity Linking page now defaults to "All" status filter instead of "Pending Review" for immediate visibility of all extracted entities. Added 5-second auto-refresh to show new extractions in real-time without manual page reload. Enhanced empty state with helpful guidance directing users to Documents page for entity extraction setup. Better onboarding for users unfamiliar with the entity linking workflow.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - Version 4.19.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">40 Production-Ready Templates Pre-Seeded</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive template library with NDIS compliance, property management, and innovative AI-powered concepts. 
                    <strong className="text-purple-400"> Template Categories:</strong> 10 essential NDIS documents (Service Agreements, Consent Forms, Plan Summaries, Emergency Plans, Medication Management Plans), 10 essential email templates (Welcome emails, Policy updates, Feedback requests, Training confirmations, Work order assignments), 10 maintenance templates (Work order requests, Inspection checklists, Hazard assessments, Equipment logs, Contractor safety inductions), and 10 innovative templates (AI goal setting, AR property tours, Blockchain agreements, Sentiment analysis, Predictive maintenance). 
                    <strong className="text-purple-400"> Reusable Content Library:</strong> 20 pre-built content blocks covering Privacy clauses, NDIS terms, Signature blocks, Safety procedures, Emergency contact requests, Confidentiality statements, Participant rights, Property access clauses, and more. 
                    <strong className="text-purple-400"> One-Click Deployment:</strong> Backend seeding function generates all 40 templates and 20 content blocks instantly. Smart duplicate detection prevents re-seeding existing templates. Complete production-ready forms with proper field mappings and branding. 
                    <strong className="text-purple-400"> Regulatory Compliance:</strong> All templates designed for NDIS Quality and Safeguards compliance, Property Residential Tenancies Act adherence, WHS safety requirements, and Privacy Act 1988 alignment. Templates include appropriate legal references and disclaimers. 
                    <strong className="text-purple-400"> Innovation Showcase:</strong> Groundbreaking templates like AI-Powered NDIS Goal Assistant (suggests personalized goals using profile analysis), AR Property Tour Script (augmented reality viewing experiences), Blockchain-Ready Smart Agreements (automated milestone payments), Sentiment Analysis Feedback Forms (auto-flag critical issues), Dynamic Accessibility Audit Generator (real-time compliance from property data), Predictive Maintenance Triggers (IoT sensor-based work orders), Interactive Learning Modules (embedded quizzes), Multilingual Emergency Alerts (auto-translation), Live Plan Progress Tracker (visual goal achievement), and Collaborative Care Plans (multi-stakeholder input). 
                    <strong className="text-purple-400"> Future-Ready:</strong> Templates designed with hooks for AI integration, entity linking, blockchain deployment, IoT sensors, and AR platforms. Flexible field mapping supports advanced automation scenarios. Backend function ready for expansion with additional template packs.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <ClipboardList className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Template Management Hub with Modular Content Blocks</h3>
                  <p className="text-sm text-gray-400">
                    Enterprise-grade template management platform for creating and deploying consistent forms, documents, and emails across the NDIS ecosystem. 
                    <strong className="text-emerald-400"> Universal Template Framework:</strong> Create templates for service agreements, consent forms, welcome packs, care plans, risk assessments, emails, letters, and custom forms with structured section-based architecture supporting headers, body sections, and footers with independent content management. 
                    <strong className="text-emerald-400"> Modular Content Block Library:</strong> Reusable content blocks (paragraphs, clauses, terms, disclaimers, signature blocks) stored centrally for consistency across templates. Insert pre-written content blocks into any template section with one click. Content blocks support rich HTML formatting with visual editor. Track usage statistics showing which blocks are most utilized. Version control for content blocks ensures template consistency over time. 
                    <strong className="text-emerald-400"> Section-Based Template Builder:</strong> Drag-and-drop interface for organizing template structure with visual section type indicators (header/body/footer color-coded). Add multiple content blocks per section with reordering capability. Mix static text, dynamic fields, and reusable content blocks within sections. Visual builder shows complete template structure at a glance. 
                    <strong className="text-emerald-400"> Dynamic Field Mapping:</strong> Insert form fields with data source mapping (e.g., Participant.first_name auto-fills from entity). Support for text, number, date, select, checkbox, and signature field types. Mark fields as required with validation. Default value configuration for common fields. 
                    <strong className="text-emerald-400"> Branding & Styling:</strong> Template-level branding settings including logo URL configuration, primary and secondary color customization, font family selection, header/footer images. Page layout settings with size options (A4, Letter, Legal), orientation (portrait/landscape), and configurable margins (top/right/bottom/left). 
                    <strong className="text-emerald-400"> Live Preview System:</strong> Mandatory preview before saving with real-time rendering of complete template. Three-tab interface: Builder (edit structure), Preview (see final output), Settings (branding/page config). Preview shows exact document appearance with branding, colors, and formatting applied. Preview updates when switching between tabs without losing work. 
                    <strong className="text-emerald-400"> Document Generation Workflow:</strong> Generate documents from templates with pre-filled entity data. Two-step process: fill in dynamic fields, preview final document before creation. Support for linking generated documents to Participants, Properties, or other entities. Generated documents stored in GeneratedDocument entity with complete field data preservation. 
                    <strong className="text-emerald-400"> Template Lifecycle Management:</strong> Draft/Active/Archived status workflow for template governance. Version control with parent template tracking and version notes. Duplicate templates for quick variations with automatic naming. Archive old templates without deletion for audit trail. Track usage count and last used timestamp per template. 
                    <strong className="text-emerald-400"> Quick-Start Seed Templates:</strong> One-click seeding of sample templates and content blocks. Pre-configured NDIS Service Agreement and Photo/Video Consent Form templates. Four starter content blocks covering privacy clauses, service terms, disclaimers, and signature blocks ready for immediate use. 
                    <strong className="text-emerald-400"> Categorization & Search:</strong> Organize templates by category (NDIS, Legal, Administrative, etc.). Tag-based classification for flexible organization. Fast search across template names and descriptions. Filter by template type, status, and category simultaneously. 
                    <strong className="text-emerald-400"> Generated Document Tracking:</strong> Dedicated tab shows all documents created from templates. Status tracking (draft, pending review, approved, finalized, cancelled). Link back to source template with version reference. File attachment support for finalized PDFs/documents. 
                    New entities: DocumentTemplate (universal template storage), ContentBlock (reusable content library), GeneratedDocument (generated document tracking). New components: TemplateBuilder (visual template editor with tabs), ContentBlockLibrary (content block management), DocumentGenerator (template-to-document workflow), SeedTemplatesButton (quick-start samples). Rich text editor integration via ReactQuill for professional content creation. Comprehensive drag-and-drop for section and block reordering. Template Management Hub page with dual-tab interface for templates and generated documents.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Advanced Multi-Document Q&A System</h3>
                  <p className="text-sm text-gray-400">
                    Revolutionary Q&A capabilities allowing natural language questions across multiple documents with conversation context and citation tracking. 
                    <strong className="text-blue-400"> Multi-Document Analysis:</strong> Select any number of documents and ask questions that synthesize information across all of them simultaneously. AI analyzes entire document set to provide comprehensive answers with cross-document insights and pattern detection. 
                    <strong className="text-blue-400"> Context-Aware Follow-Ups:</strong> Conversation history automatically included in subsequent questions for natural dialogue flow. Ask follow-up questions that reference previous answers without repeating context. AI maintains thread coherence across entire session. 
                    <strong className="text-blue-400"> Detailed Citations:</strong> Every answer includes specific citations with document titles, page numbers, relevant excerpts, and relevance scores. Expandable citation cards show exact quotes and allow direct navigation to source documents. Cross-references when information appears in multiple documents. 
                    <strong className="text-blue-400"> Key Findings Extraction:</strong> AI automatically identifies and lists key findings from the analysis with source document references. Highlights cross-document insights showing patterns, contradictions, or complementary information across documents. Notes missing information relevant to the question. 
                    <strong className="text-blue-400"> Session Management:</strong> Save Q&A sessions with custom names for future reference. Pin important sessions for quick access. View complete conversation history with all questions, answers, and citations preserved. 
                    <strong className="text-blue-400"> Export Capabilities:</strong> Export entire Q&A sessions as JSON including conversation history, document references, citations, and metadata. Timestamped exports for audit trails and knowledge sharing. 
                    <strong className="text-blue-400"> Dedicated Sessions Page:</strong> Browse, search, and manage all saved Q&A sessions. Filter by date, document count, or session name. Quick-load previous sessions to continue conversations. 
                    <strong className="text-blue-400"> Bulk Document Q&A:</strong> Select multiple documents from Documents page and launch multi-doc Q&A with one click. Toolbar integration for seamless workflow. Session auto-updates as conversation progresses. 
                    New entity: QASession with conversation arrays, document references, and activity tracking. New function: multiDocumentQnA with unified LLM calls and citation enrichment. Interactive UI components: MultiDocumentQnA with real-time scrolling and expandable citations, QASessions page for session management and browsing.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Unified Document Intelligence</h3>
                  <p className="text-sm text-gray-400">
                    Automatic document classification, key information extraction, and tag suggestions in a single optimized AI call. 
                    <strong className="text-purple-400"> Auto-Classification:</strong> AI determines document type (certification, contract, insurance, NDIS plan, etc.) with confidence scoring. High-confidence classifications (85%+) auto-apply, others shown for review with alternatives listed. 
                    <strong className="text-purple-400"> Key Information Extraction:</strong> Extracts critical business data including participant names, NDIS numbers (9-digit validation), document dates, expiry dates, organizations, contract values, reference numbers, key parties, critical dates with descriptions, and financial amounts with context. Automatically populates document issue_date and expiry_date fields when detected. 
                    <strong className="text-purple-400"> Intelligent Tag Suggestions:</strong> AI analyzes content to suggest 5-10 relevant tags including functional tags (urgent, renewal-required), content tags (mobility-support, plan-managed), and temporal tags (2024, quarterly). Tags ranked by relevance with high-confidence tags (70%+) auto-applied to document. Click individual suggestions to add or use "Apply All" for batch acceptance. 
                    <strong className="text-purple-400"> Progressive Enhancement:</strong> Document status updates to 'processing' during AI analysis. Results shown in expandable suggestion cards with confidence indicators. Non-blocking - upload completes instantly, AI runs in background. 
                    <strong className="text-purple-400"> Seamless Integration:</strong> Triggers entity extraction when participant names or NDIS numbers detected. Updates document AI analysis metadata with classification, key info, and tag suggestions. Enhanced upload dialog shows "AI Document Intelligence" toggle with feature description. 
                    <strong className="text-purple-400"> Cost Optimization:</strong> Single unified LLM call instead of 3 separate calls saves 67% on AI costs. File attachment passed directly to InvokeLLM for context-aware analysis. Graceful degradation if AI fails - manual selection still available.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <LinkIcon className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">AI-Powered Entity Linking Suggestions</h3>
                  <p className="text-sm text-gray-400">
                    Enhanced entity linking with AI-enhanced reasoning for borderline match candidates. 
                    <strong className="text-blue-400"> Smart Match Enhancement:</strong> When entity matches fall between 60-85% confidence (below auto-link threshold), AI analyzes the top 3 candidates with additional contextual reasoning. Examines full entity details including NDIS numbers, contact info, dates, relationships, and roles for comprehensive matching. 
                    <strong className="text-blue-400"> AI Analysis Details:</strong> Provides supporting factors explaining why each candidate is a good match, contradicting factors highlighting potential mismatches, and updated confidence scores based on deep contextual analysis. Shows original match score vs AI-adjusted score with reasoning transparency. 
                    <strong className="text-blue-400"> Interactive Suggestion Interface:</strong> New AIMatchSuggestions component displays top 3 candidates with expandable AI analysis. Color-coded confidence badges (emerald 80%+, blue 70-80%, amber below 70%). Click to expand supporting/contradicting factors with visual indicators. 
                    <strong className="text-blue-400"> Accept/Reject Workflow:</strong> Individual accept/reject buttons per candidate with optional feedback notes. Quick-action checkmark and X icons for rapid review. Feedback forms appear inline for notes before confirming actions. "Reject All" option when no suggestions are correct with batch processing. 
                    <strong className="text-blue-400"> Learning System Integration:</strong> New acceptEntityLinkSuggestion and rejectEntityLinkSuggestion backend functions. Creates AIEnrichmentFeedback records for every accepted or rejected suggestion. Tracks candidate rank, AI enhancement status, and user reasoning for continuous improvement. Triggers post-link enrichment after successful suggestion acceptance. 
                    <strong className="text-blue-400"> Context-Rich Analysis:</strong> AI receives full entity context including participant NDIS numbers, emails, phones, DOB, status, staff roles, contact types and relationships. Builds comprehensive analysis considering document context and cross-entity patterns.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.17.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Multi-Document Q&A and Unified Document Intelligence</h3>
                  <p className="text-sm text-gray-400">
                    Multi-document Q&A with conversation context, session management, and cross-document insights. Unified document intelligence with auto-classification, key info extraction, and tag suggestions in ONE AI call. AI-powered entity linking suggestions with match reasoning.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.16.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Activity className="w-5 h-5 text-indigo-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">DSPy-Inspired Modular Enrichment Pipeline</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive autonomous enrichment architecture with 10 specialized AI modules for real-time data quality improvement. 
                    <strong className="text-indigo-400"> Modular Architecture:</strong> Event-driven pipeline with specialized enrichment modules including Self-Correcting Extractor (re-processes low-confidence extractions with error feedback), Context-Aware Alias Generator (mines document context for name variations), Proactive Relationship Inferencer (detects co-occurrence patterns to suggest entity relationships), Document Comparator (identifies changes between versions to trigger updates), Smart Form Filler (suggests completions based on partial input and linked docs), Dynamic Rule Generator (learns from accepted suggestions to propose automated linking rules), Data Harmonizer (normalizes inconsistent values to canonical forms), Task Prioritizer (re-ranks review queue by urgency and impact), and Automated Data Scrutinizer (audits entities for logical inconsistencies). 
                    <strong className="text-indigo-400"> Real-Time Processing:</strong> Documents automatically queued for enrichment on upload with priority-based processing (welcome packs = 90, others = 50). Background queue processor runs every 5 minutes, handling top 5 priority documents per cycle. Real-time status indicator shows active pipelines in UI. Pipeline tracks each stage execution with duration, success status, and detailed output logging. 
                    <strong className="text-indigo-400"> Continuous Learning System:</strong> New AIEnrichmentFeedback entity captures every human decision on AI suggestions (accept/reject/modify) with reasoning and context. Feedback powers prompt optimization and rule generation over time. Module performance tracked with acceptance rates, auto-apply counts, and cost per suggestion. System learns which modules work best for which entity types and document contexts. 
                    <strong className="text-indigo-400"> Pipeline Orchestration:</strong> Central orchestrator coordinates multi-stage processing: extraction, linking, then 6+ enrichment modules in sequence. Each stage independently tracked with start/end times, success flags, and error capture. Automatic retry logic for failed stages with exponential backoff. Complete audit trail stored in EnrichmentPipeline entity with cost tracking and LLM call counts. 
                    <strong className="text-indigo-400"> Advanced Feedback Interface:</strong> Enhanced suggestion cards with accept/modify/reject buttons feeding learning loop. Modify option allows admins to correct AI suggestions with explanation for future improvement. Feedback reasons analyzed to refine prompts and confidence thresholds. Visual feedback confirmation prevents duplicate submissions. 
                    <strong className="text-indigo-400"> Monitoring Dashboard:</strong> Dedicated DSPy Monitoring page displays pipeline execution history, success rates, average durations, total costs, and per-module performance analytics. Real-time queue status with active/queued/completed breakdowns. Stage-by-stage visual timeline showing which modules succeeded/failed. Cost analysis with per-pipeline and per-suggestion granularity. Module leaderboard ranked by acceptance rate and impact. 
                    <strong className="text-indigo-400"> Autonomous Operation:</strong> Modules auto-apply suggestions when confidence exceeds 90% threshold. Lower confidence (70-90%) suggestions presented for human review with feedback interface. System self-optimizes by generating EntityLinkingRules from frequently accepted patterns. Data harmonization runs automatically to standardize variations across all entities. 
                    <strong className="text-indigo-400"> Technical Foundation:</strong> Native JavaScript/Deno implementation using the in-app LLM integration (no external dependencies). Modular function architecture allows independent scaling and testing of each enrichment capability. Event-driven design enables future expansion to webhook triggers, scheduled scans, and proactive quality monitoring. Full backward compatibility with existing enrichment workflows while adding autonomous intelligence layer.
                    <strong className="text-indigo-400"> Phase 2 Enhancements:</strong> Advanced field-specific suggesters including Date of Birth Suggester (analyzes care level patterns and document context), Funding Type Classifier (examines service agreements and cohort distributions), and Prioritized Email Suggester (ranks contacts by type for optimal email selection). Prompt Optimization Engine analyzes feedback patterns to refine AI prompts and confidence thresholds automatically. Automated Quality Monitor runs daily scans, auto-flagging entities below quality thresholds for verification with task creation. Scheduled enrichment cron job orchestrates queue processing, quality monitoring, task prioritization, and data harmonization on automated cycles. Continuous learning system uses accepted/rejected feedback to improve suggestion accuracy over time. Background processing decoupled from real-time uploads for scalability.
                    <strong className="text-indigo-400"> Phase 3 Real-Time Intelligence:</strong> Event-Driven Enrichment triggers modules in real-time on entity create/update/delete changes (Participant creation auto-triggers all suggesters, Contact relationship changes trigger relationship inference, ExtractedEntity linking triggers target entity enrichment). Proactive Quality Scanner runs every 6 hours detecting degraded quality scores or new document availability without waiting for uploads. Cross-Entity Consistency Checker validates data across linked entities (NDIS numbers in service agreements, contact info consistency, funding type vs payment method alignment) with auto-correction at 95%+ confidence and task creation for manual review. A/B Testing Framework enables controlled experiments on module variants with traffic splitting, acceptance rate tracking, statistical significance testing, and automatic winner determination. EntityChangeEvent entity tracks all triggers and module executions. Real-time event processing integrated into scheduled cron with pending event queue. Manual event triggers available in participant details for testing. Continuous improvement through variant comparison and prompt evolution.
                    </p>
                    </div>
                    </div>
                    </div>
                    </CardContent>
                    </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.15.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Enhanced Entity Enrichment with AI Suggestions</h3>
                  <p className="text-sm text-gray-400">
                    AI-driven suggestions for missing fields, pattern analysis, verification workflows, and quality scoring.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.14.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Automated Document Processing Workflows</h3>
                  <p className="text-sm text-gray-400">
                    Confidence-based automation (95%+ auto-approve, 70-95% task review, below 70% flag), automatic entity creation, and workflow integration.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.13.0 - v4.14.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <LinkIcon className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Automated Participant Linking System</h3>
                  <p className="text-sm text-gray-400">
                    Priority-based matching (NDIS→Name+DOB→Email+Phone), cross-document verification, automatic contact creation, and relationship management.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.11.0 - v4.12.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Comprehensive Contact Management System</h3>
                  <p className="text-sm text-gray-400">
                    Enterprise-grade unified contact management for the entire NDIS ecosystem with comprehensive relationship tracking, authorization management, and data enrichment capabilities. 
                    <strong className="text-blue-400"> Flexible Contact Types:</strong> Support for 13 contact types including emergency contacts, support coordinators, plan managers, advocates, guardians, authorized representatives, family members, service provider reps, healthcare providers, legal reps, carers, and friends with custom relationship definitions. 
                    <strong className="text-blue-400"> Multi-Channel Communication:</strong> Track primary phone, mobile, work phone, after-hours emergency phone, primary and secondary emails with preferred contact method and timing preferences. Multilingual support with interpreter requirements tracking. 
                    <strong className="text-blue-400"> Authorization Management:</strong> Complete authorization and legal powers tracking including decision-making capabilities, scope of authority (healthcare, financial, accommodation), power of attorney status and type (general, enduring, medical, financial), legal guardianship with order numbers and dates, and authorization document linking. 
                    <strong className="text-blue-400"> Data Protection & Privacy:</strong> Comprehensive consent tracking for information collection, sharing, contact permission, and photo/video usage. Data sharing restrictions with expiry dates and consent document references. Sensitivity flags for PII, encryption requirements, restricted access controls, cultural sensitivity markers, and no-contact flags with reasoning. 
                    <strong className="text-blue-400"> Relationship Mapping:</strong> Flexible multi-entity relationships linking contacts to Participants, Staff, Properties, and Service Providers with priority ordering, emergency contact designation, and relationship-specific notes. 
                    <strong className="text-blue-400"> Professional Tracking:</strong> Organization affiliation, ABN tracking, position titles, and professional registrations with expiry monitoring. 
                    <strong className="text-blue-400"> Data Enrichment:</strong> Quality scoring (0-100), verification tracking with method and date, duplicate detection with potential duplicate IDs, data source tracking (manual, extraction, CSV import, API sync), and enrichment provider references. 
                    <strong className="text-blue-400"> Communication Analytics:</strong> History summary tracking last contact date and method, total interactions count, response rate metrics, and average response time analysis. 
                    <strong className="text-blue-400"> Availability Management:</strong> Weekday and weekend hours, timezone support, unavailable periods with date ranges and reasons. Emergency contact specific details including 24/7 availability, property key access, medical knowledge flags, and special instructions. 
                    <strong className="text-blue-400"> Complete Audit Trail:</strong> Full change history with change type, field-level tracking, old/new values, and timestamp/user attribution. 
                    <strong className="text-blue-400"> Automated Entity Linking:</strong> 9 pre-configured linking rules for contacts including exact phone match (priority 100), exact email match (priority 95), full name fuzzy match (priority 85), address similarity (priority 70), organization affiliation (priority 65), and auto-linking to Participants for support coordinators, plan managers, and emergency contacts from welcome packs and service agreements. Auto-linking to ServiceProviders for representatives. 
                    New entity: Contact with RLS admin-only creation and read access for admins and record creators. Pre-seeded with 9 EntityLinkingRule records for automated contact matching workflows.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates v4.11.0 */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.11.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">AI-Powered Welcome Pack Processing</h3>
                  <p className="text-sm text-gray-400">
                    Automated extraction and processing of NDIS Welcome Pack documents with intelligent entity creation. 
                    <strong className="text-purple-400"> Automated Data Extraction:</strong> AI extracts participant details, 
                    service provider information, emergency contacts, support coordinators, service agreements, and consent forms 
                    from uploaded PDFs. <strong className="text-purple-400"> Duplicate Detection:</strong> Smart matching prevents 
                    duplicate entity creation by checking NDIS numbers, emails, phones, and ABNs. <strong className="text-purple-400"> 
                    Semi-Automated Review:</strong> Extracted data staged for admin review with confidence scoring and validation warnings. 
                    <strong className="text-purple-400"> One-Click Entity Creation:</strong> Single approval creates Participant, 
                    ServiceProvider, ParticipantContacts, and ServiceAgreement atomically. <strong className="text-purple-400"> 
                    Rollback Safety:</strong> Failed processing tracked with created entity IDs for cleanup. New entities: WelcomePackExtract, 
                    ServiceProvider, ParticipantContact, ServiceAgreement. Enhanced Participant entity with consent tracking and coordinator links.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Custom Entity Linking Rules</h3>
                  <p className="text-sm text-gray-400">
                    Create custom rules for automated entity linking with pattern matching and document type filters. 
                    <strong className="text-emerald-400"> Rule-Based Matching:</strong> Define rules with exact match, 
                    contains, starts/ends with, or regex patterns for precise entity identification. Case-sensitive or 
                    case-insensitive matching support. <strong className="text-emerald-400"> Priority Ordering:</strong> 
                    Assign priority levels to rules (higher runs first) for deterministic auto-linking when multiple 
                    rules could apply. <strong className="text-emerald-400"> Document Type Filtering:</strong> Apply 
                    rules only to specific document types (certification, contract, license, etc.) or all documents. 
                    <strong className="text-emerald-400"> Performance Tracking:</strong> Each rule tracks total matches 
                    and last matched timestamp for optimization insights. <strong className="text-emerald-400"> Dedicated 
                    Management UI:</strong> Full CRUD operations on rules with real-time statistics dashboard. Enable/disable 
                    rules on-the-fly with toggle switches. Visual priority indicators and match count analytics. Integrated 
                    into entity extraction workflow - rules run before fuzzy matching for deterministic results. New entity: 
                    EntityLinkingRule. Enhanced linkExtractedEntities function with rule engine.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.9.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <LinkIcon className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔗 Intelligent Entity Extraction & Linking</h3>
                  <p className="text-sm text-gray-400">
                    Automated entity recognition and relationship mapping from documents. 
                    <strong className="text-purple-400"> AI Entity Extraction:</strong> Automatically identifies and extracts 
                    people, organizations, NDIS numbers (9-digit validation), phone numbers, emails, addresses, and dates with 
                    confidence scoring. Analyzes document context to determine entity roles and relationships. 
                    <strong className="text-purple-400"> Smart Matching:</strong> Fuzzy matching algorithm finds potential links 
                    to existing Participants, Staff, Properties, and Contacts. Multiple match candidates ranked by similarity score 
                    with detailed reasoning. <strong className="text-purple-400"> Auto-Linking:</strong> High-confidence matches 
                    (&gt;90%) automatically linked to existing records. NDIS numbers require exact format and &gt;95% confidence. 
                    <strong className="text-purple-400"> Manual Review Queue:</strong> Uncertain matches queued for admin approval 
                    with visual confidence indicators and full context display. <strong className="text-purple-400"> Bulk Operations:</strong> 
                    Select multiple entities for batch approve/reject operations. One-click "Select All" for efficient processing. 
                    <strong className="text-purple-400"> Manual Linking:</strong> Override AI suggestions with manual entity selection. 
                    Browse available Participants, Staff, or Properties to create correct links. 
                    <strong className="text-purple-400"> Edit & Correct:</strong> Fix extracted values before linking. Update names, 
                    phone numbers, or addresses to match existing records. <strong className="text-purple-400"> Create from Extracted:</strong> 
                    Generate new Participant records directly from extracted entities with pre-filled data. Automatically links entity 
                    upon creation. <strong className="text-purple-400"> Full Audit Trail:</strong> Track who reviewed each link, when 
                    it was approved/rejected, and whether it was AI-generated or manual. New entities: Participant (core NDIS participant 
                    record), ExtractedEntity (pending links). Backend functions: extractEntities (focused extraction), linkExtractedEntities 
                    (intelligent matching). Integrated into document upload workflow with automatic processing.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">❄️ Snowflake Data Warehouse Integration</h3>
                  <p className="text-sm text-gray-400">
                    Enterprise data warehouse connectivity for advanced analytics and reporting. 
                    <strong className="text-blue-400"> Connection Management:</strong> Secure credential storage and connection testing with real-time status validation. 
                    <strong className="text-blue-400"> Entity Export:</strong> One-click export of any app entity to Snowflake tables with automatic schema detection and table creation. 
                    <strong className="text-blue-400"> Bulk Sync:</strong> Sync all major entities (Properties, Documents, Work Orders, Inspections, Staff) in one operation for comprehensive data warehouse population. 
                    <strong className="text-blue-400"> Custom Queries:</strong> Execute custom SQL queries directly against your Snowflake warehouse with results displayed in the app. 
                    <strong className="text-blue-400"> Table Browser:</strong> View all tables in your Snowflake schema with row counts and metadata. 
                    <strong className="text-blue-400"> REST API Integration:</strong> Uses Snowflake's SQL REST API for Deno compatibility, enabling secure HTTP-based data operations. 
                    Perfect for business intelligence, data science workflows, and cross-platform analytics integration.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🏷️ Advanced Tag Management System</h3>
                  <p className="text-sm text-gray-400">
                    Enterprise-grade document tagging with custom categories, AI suggestions, and analytics. 
                    <strong className="text-emerald-400"> Custom Tag Categories:</strong> Create unlimited custom categories 
                    to organize tags (e.g., Compliance, Property Type, Document Status) with color-coding for visual distinction. 
                    Each category can contain multiple related tags for structured organization. 
                    <strong className="text-emerald-400"> AI-Powered Suggestions:</strong> Automatic tag suggestions during 
                    document upload based on content analysis. AI analyzes document type, title, description, and full content 
                    to suggest 5-10 highly relevant tags. Hover over suggested tags to see reasoning for each recommendation. 
                    Accept/reject individual tags or use "Accept All" for batch approval. 
                    <strong className="text-emerald-400"> Smart Tag Input:</strong> Enhanced tag input component with 
                    category-based browsing, allowing users to expand categories and select pre-defined tags with one click. 
                    Visual indicators show which tags are already selected. Automatic snake_case formatting for consistency. 
                    <strong className="text-emerald-400"> Tag Analytics:</strong> Dedicated Tag Management page displays 
                    usage statistics showing top 10 most-used tags with visual progress bars, uncategorized tags requiring 
                    organization, and total documents using each tag. Real-time usage counts displayed next to every tag. 
                    <strong className="text-emerald-400"> Bulk Operations:</strong> Enhanced bulk actions toolbar now 
                    supports adding tags to multiple selected documents simultaneously. 
                    <strong className="text-emerald-400"> New Entity:</strong> TagCategory entity for structured tag organization 
                    with system/custom categories, color schemes, and sort ordering. Integrated into upload workflow with 
                    seamless category browsing and AI suggestion acceptance.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Search className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔍 Advanced Semantic Search with Intelligence</h3>
                  <p className="text-sm text-gray-400">
                    Revolutionary search experience with multi-criteria filtering and AI-powered query understanding. 
                    <strong className="text-blue-400"> Smart Filtering:</strong> Filter by document type, date range, 
                    and associated entities (properties, work orders) for precision results. 
                    <strong className="text-blue-400"> Did You Mean?:</strong> Automatic typo detection and correction 
                    with intelligent query suggestions based on available documents. Alternative phrasing recommendations 
                    help refine searches for better results. <strong className="text-blue-400"> Advanced Ranking:</strong> 
                    Multi-factor relevance scoring (semantic similarity 40%, keyword relevance 25%, type match 15%, 
                    recency 10%, entity alignment 10%) with expandable score breakdowns showing exactly why each document 
                    matched. <strong className="text-blue-400"> Context-Rich Results:</strong> Each result displays 
                    highlighted matching terms, context snippets with specific quotes explaining relevance, and detailed 
                    match reasoning. <strong className="text-blue-400"> Related Searches:</strong> AI suggests related 
                    queries to explore similar or tangential topics. <strong className="text-blue-400"> Search Summary:</strong> 
                    AI generates overview of search results explaining overall findings and patterns. Visual score visualization 
                    with color-coded confidence badges (80%+ emerald, 60%+ blue, below 60% amber) and expandable per-criterion 
                    score bars. Mobile-optimized filters with collapsible advanced options panel.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🏷️ AI-Powered Document Tag Suggestions</h3>
                  <p className="text-sm text-gray-400">
                    Intelligent tagging system that analyzes document content to suggest relevant organizational tags. 
                    <strong className="text-purple-400"> Auto-Suggest on Upload:</strong> After file selection, AI 
                    automatically analyzes content and suggests 5-10 highly relevant tags based on document type, content, 
                    and context. <strong className="text-purple-400"> Tag Explanations:</strong> Hover over suggested tags 
                    to see reasoning for each recommendation. <strong className="text-purple-400"> Accept/Reject Individual:</strong> 
                    Click checkmark to accept specific tags or X to reject with visual feedback. One-click "Accept All" 
                    button for quick batch approval. <strong className="text-purple-400"> Smart Tag Generation:</strong> 
                    AI considers compliance areas (RTRA_2008, NDIS), time sensitivity (expiring_soon, urgent), locations 
                    (QLD, NSW), document characteristics (fixed_term, commercial), and key entities (parties, properties). 
                    <strong className="text-purple-400"> Custom Tags:</strong> Add manual tags with snake_case formatting 
                    and automatic sanitization. Tags displayed in color-coded badges (suggested = purple, accepted = emerald). 
                    Backend function uses InvokeLLM with document file attachment for context-aware analysis.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Updates */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.8.0 - v4.10.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">❄️ Snowflake Data Warehouse Integration</h3>
                  <p className="text-sm text-gray-400">
                    Enterprise data warehouse connectivity, entity export, custom SQL queries, and bulk sync operations.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🏷️ Advanced Tag Management</h3>
                  <p className="text-sm text-gray-400">
                    Custom tag categories, AI suggestions, analytics, and bulk operations.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.7.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Search className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔍 Advanced Semantic Search</h3>
                  <p className="text-sm text-gray-400">
                    Multi-criteria filtering, typo correction, expandable relevance scores, context-rich snippets, 
                    and related search suggestions.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.6.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🛡️ AI-Driven Automated Compliance Audits</h3>
                  <p className="text-sm text-gray-400">
                    Enterprise-grade compliance monitoring system with automated document auditing. 
                    <strong className="text-blue-400"> Configurable Checklists:</strong> Create custom compliance frameworks 
                    for RTRA 2008, NDIS, industry standards, or internal policies with requirement-level granularity. Define 
                    criticality levels, check criteria, pass thresholds, and legal references per requirement. 
                    <strong className="text-blue-400"> Automated Scanning:</strong> AI analyzes documents against compliance 
                    checklists, identifying gaps, risks, and non-compliance issues with evidence-based findings and confidence scoring. 
                    <strong className="text-blue-400"> Comprehensive Reports:</strong> Detailed audit reports with overall compliance 
                    scores (0-100), requirement-level pass/fail tracking, severity categorization (critical/high/medium/low), and 
                    findings by category breakdown. <strong className="text-blue-400"> Corrective Actions:</strong> AI generates 
                    prioritized action plans with specific recommendations, affected documents, deadlines, and risk assessments. 
                    Track action status (pending/in_progress/completed) with assignment capabilities. 
                    <strong className="text-blue-400"> Trend Visualization:</strong> Historical compliance tracking with line charts 
                    showing score trends, critical issue patterns, and improvement over time. Portfolio-wide analytics aggregate 
                    compliance health across all audits. <strong className="text-blue-400"> Real-Time Progress:</strong> Live 
                    progress tracking during audit execution with percentage completion and per-document status updates. Background 
                    processing with auto-refresh. New entities: ComplianceChecklist, ComplianceAudit, ComplianceAuditItem. 
                    Backend function: runComplianceAudit with intelligent requirement validation. Quick-start templates for RTRA 2008 
                    and NDIS compliance included.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔄 Native RAG Implementation</h3>
                  <p className="text-sm text-gray-400">
                    Migrated from external RAG service to native in-app LLM integration for document intelligence. 
                    <strong className="text-emerald-400"> Zero External Dependencies:</strong> All RAG capabilities now powered 
                    by locally managed AI workflows, eliminating external service dependencies and API complexity. 
                    <strong className="text-emerald-400"> Enhanced Document Processing:</strong> Multi-modal extraction using 
                    file attachments with structured JSON schemas for tables, images, entities, dates, and financial data. 
                    <strong className="text-emerald-400"> Intelligent Semantic Search:</strong> LLM-powered search that builds 
                    context from all processed documents and ranks by semantic relevance with reasoning explanations. 
                    <strong className="text-emerald-400"> Document Q&A:</strong> Natural language questions answered using 
                    document file attachments with confidence scoring and source citations.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <GitCompare className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📊 AI-Powered Document Version Comparison</h3>
                  <p className="text-sm text-gray-400">
                    Intelligent version comparison using AI to identify meaningful changes between document versions. 
                    <strong className="text-blue-400"> Semantic Diff:</strong> AI analyzes both documents and summarizes 
                    major vs minor changes, eliminating noise from formatting differences. 
                    <strong className="text-blue-400"> Financial Change Tracking:</strong> Automatically detects changes 
                    to amounts, payment terms, dates, and financial obligations with before/after comparison. 
                    <strong className="text-blue-400"> Party & Clause Changes:</strong> Identifies modifications to 
                    involved parties, contact details, contractual clauses, and responsibilities. 
                    <strong className="text-blue-400"> Risk Impact Analysis:</strong> Evaluates how changes affect risk 
                    profile, compliance requirements, and legal obligations with severity ratings. 
                    <strong className="text-blue-400"> Smart Caching:</strong> Comparison results stored in document 
                    metadata to avoid redundant AI calls. One-click "Compare Versions" button on documents with version history.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <BarChart3 className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📈 Portfolio Document Insights Dashboard</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive portfolio-wide analytics aggregating AI-extracted insights across all documents. 
                    <strong className="text-purple-400"> Processing Coverage Metrics:</strong> Real-time visibility into 
                    RAG processing status showing total documents, processed count, and coverage percentage. 
                    <strong className="text-purple-400"> Common Issues Detection:</strong> AI identifies recurring problems 
                    across documents, ranking by frequency to highlight systemic issues requiring attention. 
                    <strong className="text-purple-400"> Property Compliance Scoring:</strong> Visual compliance scores per 
                    property based on document validity and expiry status with color-coded warnings. 
                    <strong className="text-purple-400"> Expiry & Compliance Tracking:</strong> Dashboard shows documents 
                    expiring soon (30 days), expired documents, and overall compliance rate across portfolio. 
                    <strong className="text-purple-400"> Recent AI Activity:</strong> Timeline of recently processed documents 
                    with status indicators. <strong className="text-purple-400"> Auto-Refresh:</strong> Insights refresh 
                    every 5 minutes with cached data for instant loading. Integrated into main Dashboard page for immediate 
                    visibility. Backend function (getDocumentInsights) aggregates data on-demand with efficient queries.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.5.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔄 Native RAG + Enhanced Contract Analysis</h3>
                  <p className="text-sm text-gray-400">
                    Native RAG implementation, AI document version comparison, portfolio insights dashboard, 
                    and deepened contract analysis with party obligations, financial extraction, and risk assessment.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

            {/* Previous Version */}
            <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.2.0</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🎯 AI Assistant Phase 3: Scheduling Optimization</h3>
                  <p className="text-sm text-gray-400">
                    Advanced maintenance workflow optimization with intelligent contractor assignment and scheduling. 
                    <strong className="text-purple-400"> Smart Contractor Matching:</strong> AI analyzes all open work orders and 
                    scores each contractor 0-100 based on specialization match (40 pts), performance rating (25 pts), current 
                    workload (25 pts), and emergency availability (10 pts). Top 3 candidates shown for each job with detailed reasoning. 
                    <strong className="text-purple-400"> Urgency-Based Scheduling:</strong> Calculates optimal schedule dates based on 
                    priority (critical=next day, high=3 days, medium=1 week, low=2 weeks), category complexity, and contractor availability. 
                    Estimates completion time by work type with priority adjustments. 
                    <strong className="text-purple-400"> Intelligent Workload Balancing:</strong> Prevents contractor overload by penalizing 
                    assignments to contractors with &gt;5 active jobs. Considers contractor ratings, specializations, business hours, and 
                    emergency callout availability. Property-specific filtering to focus optimization on selected properties. 
                    <strong className="text-purple-400"> Bulk Application:</strong> Select/deselect suggestions with one click. 
                    Apply multiple optimized assignments simultaneously. Updates work orders with contractor, schedule, status, and AI 
                    reasoning notes. <strong className="text-purple-400"> New Features:</strong> Dedicated Schedule Optimization page with 
                    property filtering. Visual urgency scoring (0-100) based on priority, category, and work order age. Alternative contractor 
                    options with comparative scoring. optimizeMaintenanceSchedule backend function with sophisticated constraint solving. 
                    Integration with conversational AI assistant for natural language optimization requests.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.1.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🧠 AI Assistant Phase 2: Report Intelligence</h3>
                  <p className="text-sm text-gray-400">
                    Enhanced AI capabilities with inspection analysis and tenant communication tools. 
                    <strong className="text-purple-400"> Inspection Report Summarization:</strong> One-click AI analysis generates 
                    executive summaries with overall condition ratings, statistics breakdown, critical issues with severity levels 
                    and cost estimates, positive findings, prioritized recommendations (immediate/short-term/long-term), and 
                    compliance/safety notes. Contextual "Generate AI Summary" button appears on completed inspection reports for 
                    admins. Smart analysis considers property type, accessibility features, and inspection context. 
                    <strong className="text-purple-400"> Tenant Inquiry Response Generator:</strong> Paste tenant emails/messages 
                    and AI generates three response templates: formal (official tone), friendly (warm and approachable), and brief 
                    (concise). Automatically identifies key points to address, suggests required actions, flags inquiries requiring 
                    manager approval, and highlights legal considerations. Supports multiple inquiry types (maintenance, rent, lease 
                    terms, complaints, entry requests). One-click copy to clipboard for quick response sending. 
                    <strong className="text-purple-400"> Enhanced Conversational UI:</strong> Added quick-start prompts for all 
                    four AI features. Agent now handles inspection analysis and tenant communication in addition to compliance tasks. 
                    New backend functions: summarizeInspection and generateTenantResponse with comprehensive context integration.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v4.0.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🤖 AI Assistant for Admins (Phase 1: Compliance Focus)</h3>
                  <p className="text-sm text-gray-400">
                    Intelligent AI assistant exclusively for administrators to streamline compliance and property management. 
                    <strong className="text-purple-400"> Entry Notice Automation:</strong> Paste unstructured text from emails or 
                    messages and the AI automatically extracts structured entry notice data including form type, dates, times, 
                    grounds/reasons, issuer details, and entrants. Intelligent property address matching with confidence scoring. 
                    Creates draft suggestions pending admin approval for safety. 
                    <strong className="text-purple-400"> Compliance Risk Detection:</strong> Analyze any property for potential 
                    compliance violations including 3-month gap rule enforcement, Sunday entry agreement verification, non-compliant 
                    notice detection, lease expiry impact assessment, and active work order context. Generates comprehensive reports 
                    with severity ratings, specific RTRA section references, and actionable recommendations. 
                    <strong className="text-purple-400"> Approval Workflow:</strong> All AI-generated suggestions require manual admin 
                    review before creation. Review queue shows confidence scores, validation warnings, and full extracted data for 
                    verification. One-click approve or reject with reasoning tracking for quality improvement. 
                    <strong className="text-purple-400"> Conversational Interface:</strong> Natural language chat with conversation 
                    history, streaming responses, and tool call transparency. See exactly what data the AI queries and what functions 
                    it executes. Built-in usage monitoring and safety disclaimers. New AIGeneratedSuggestion and AIUsageMetrics 
                    entities for tracking. Two specialized backend functions (extractEntryNoticeFromText, analyzePropertyCompliance) 
                    with comprehensive legal compliance logic. Admin-only access with permission enforcement. Future phases will add 
                    inspection report summarization, tenant inquiry response templates, and maintenance scheduling optimization.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v3.9.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Wrench className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔧 Enhanced Work Order System</h3>
                  <p className="text-sm text-gray-400">
                    Document attachment support directly in work order creation/editing with integrated uploader. Enhanced 
                    dashboard displays overdue work orders (past scheduled date), recently completed work orders (last 7 days), 
                    and active work in progress. Automated status update system runs via cron job to auto-approve work orders when 
                    contractors are assigned, auto-start scheduled work on the scheduled date, and detect overdue work with 
                    notification alerts after 2 days. Real-time notifications sent to contractors for all automated status changes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Upload className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📤 Bulk Upload System with Background Processing</h3>
                  <p className="text-sm text-gray-400">
                    Upload multiple documents (up to 20 files) or Form 18a agreements (up to 10 PDFs) simultaneously with intelligent 
                    parallel processing. Real-time progress tracking per file with visual status indicators. Background job system tracks 
                    uploads across sessions with automatic email notifications on completion. Admin monitoring dashboard displays all bulk 
                    jobs with detailed per-file results and error reporting. Built-in rate limiting (5 concurrent for documents, 2 for AI 
                    extraction) prevents API throttling. Automatic file validation for size, type, and count limits before processing begins.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">⚡ Automated Lease Creation from Form 18a</h3>
                  <p className="text-sm text-gray-400">
                    One-click lease generation from validated Form 18a agreements. Automatically creates or matches tenant records 
                    by email, intelligently detects lease type (fixed-term vs periodic), calculates missing end dates from duration fields, 
                    maps rent frequencies (weekly/fortnightly/monthly), parses dollar amounts from text, extracts bond information, 
                    populates utilities and special conditions, stores lessor and agent details in notes, and updates agreement status 
                    to 'linked_to_lease'. Full integration with existing lease management system for seamless workflow.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Activity className="w-5 h-5 text-cyan-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📊 Bulk Job Monitoring Dashboard</h3>
                  <p className="text-sm text-gray-400">
                    New admin-only page for monitoring all bulk upload operations. Real-time status updates with auto-refresh 
                    for active jobs. Displays total files, success/failure counts, progress percentage, and completion timestamps. 
                    Expandable file-level details show individual processing results and error messages. Email notifications sent 
                    automatically on job completion with comprehensive status summary.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Version */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Previous Updates - v3.6.0</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">⚖️ Legal Notice Management System</h3>
                  <p className="text-sm text-gray-400">
                    Unified entry notice system with automated extraction and compliance validation for Queensland RTA forms. 
                    Upload Form 9 (residential tenancy) or Form R9 (rooming accommodation) PDFs and the system automatically 
                    detects form type, extracts all data using AI, and validates against RTRA 2008 requirements. 
                    Advanced validation engine enforces 15+ grounds with complex rules including minimum notice periods (7 days 
                    for inspections, 48 hours for repairs), 3-month gap requirements between inspections, Sunday/out-of-hours 
                    tenant agreement checks, and repair completion timing constraints. Historical entry tracking prevents 
                    compliance violations by monitoring all property entries. Integrated with existing property, lease, tenant, 
                    and work order systems for seamless workflow. Manual override capability for subjective rules with full 
                    audit trail. Calendar integration shows all entry notices with compliance status indicators. 
                    Automated notifications to property managers, case managers, and tenants. Supports both advance notices 
                    and retrospective emergency entry documentation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📄 Comprehensive Lease Management System</h3>
                  <p className="text-sm text-gray-400">
                    Dedicated lease management section with full tenant and lease tracking capabilities. Upload and store lease agreements 
                    with automated document linking. Track key dates (start, end, renewal) with visual status indicators showing active, 
                    expiring (≤30d), and expired leases. Complete tenant profiles including employment, rental history, references, and 
                    emergency contacts. Multi-tenant support for shared leases with flexible tenant assignment. Financial tracking for rent 
                    amounts, payment frequencies, bond management, and lodgement records. Automated renewal reminders at 90, 60, 30, 14, 
                    and 7 days before expiry with email and in-app notifications. Advanced search and filtering by property, tenant name, 
                    lease number, or status. Special conditions management and comprehensive lease history tracking with status changes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📁 Enhanced Document Management System</h3>
                  <p className="text-sm text-gray-400">
                    Advanced document management with multi-level filtering by type, expiry status, and search terms. 
                    Real-time expiry status tracking showing expired, expiring soon (30 days), and valid documents. 
                    Automated daily expiry notifications sent to admins for documents requiring attention. 
                    Support for 8 document types including certifications, contracts, insurance, licenses, and compliance. 
                    Access control levels (admin-only, staff-and-admin, public) for sensitive documents. 
                    Complete audit trail with upload tracking and version management.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">⚙️ Configurable Maintenance Reminders</h3>
                  <p className="text-sm text-gray-400">
                    Admin-only configuration interface for customizing maintenance reminder intervals. Set multiple 
                    reminder intervals (1-90 days) for work orders and inspections independently. Granular control 
                    over notification channels (in-app, email) and recipients (property managers, assigned staff). 
                    Toggle overdue alerts and configure notification preferences per maintenance type. Changes apply 
                    to future notifications automatically through the cron system.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔐 Granular Role & Permission System</h3>
                  <p className="text-sm text-gray-400">
                    Enterprise-grade role-based access control (RBAC) with 6 distinct roles: Admin, Property Manager, Inspector, 
                    Contractor Admin, Contractor, and Standard User. Each role has tailored permissions for viewing, creating, 
                    editing, and deleting specific resources (Properties, Work Orders, Inspections, Logs, Staff, Contractors, 
                    Templates). Centralized permission utility for consistent authorization checks across frontend and backend. 
                    Admin UI for role assignment with one-click initialization of default permission sets.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📧 Email Notification System</h3>
                  <p className="text-sm text-gray-400">
                    Automated email alerts for new maintenance logs and repair status changes. Admins can configure notification 
                    preferences to receive emails for provider maintenance logs, lessor repair reports, status updates, and upcoming 
                    maintenance reminders. All notifications are logged in-app with email delivery tracking.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📅 Centralized Property Maintenance Calendar</h3>
                  <p className="text-sm text-gray-400">
                    Unified calendar view consolidating all maintenance activities across properties. Displays upcoming inspections, 
                    scheduled work orders, recurring tasks, and optional historical maintenance logs and repair reports. 
                    Advanced filtering by property, task type, and assignee with color-coded priorities and recurring task indicators. 
                    Integrated reminder system allows setting multiple automated notifications (1, 3, 7, or 14 days before events). 
                    Quick-access event details with direct links to full inspection reports and work order management.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📋 Robust Log Management System</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive logging system for property maintenance activities. Track Provider Maintenance Logs 
                    (in-house repairs, contracted work with costs), Lessor Repair Register (issues reported to agents/lessors 
                    with tracking of responses and actions taken), and Inspection-Linked Evidence (automatic photo documentation 
                    during inspections). All logs include photo evidence, timestamps, and detailed notes for complete audit trails.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Wrench className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🔧 Enhanced Contractor Management</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive contractor management system with dedicated Add/Edit dialogs. Track service specializations, 
                    insurance policies with expiry alerts, business details (ABN, GST registration), contact information, 
                    and availability settings (after-hours, emergency callout). Detailed contractor profiles with full 
                    performance metrics, insurance tracking, and direct work order assignment capabilities.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ClipboardList className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📋 Robust Log Management System</h3>
                  <p className="text-sm text-gray-400">
                    New system to track provider maintenance, lessor repair reports, and inspection-linked evidence. 
                    Ensures legal compliance and provides comprehensive audit trails for property management activities.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🤖 AI-Powered Inspection Assistant</h3>
                  <p className="text-sm text-gray-400">
                    New floating AI assistant provides real-time guidance during inspections. Ask questions about what to look for, 
                    common issues, condition ratings, and best practices. Context-aware responses based on current area and item being inspected.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-pink-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">🎯 Smart Template Suggestions</h3>
                  <p className="text-sm text-gray-400">
                    AI analyzes property type, features, and accessibility needs to recommend the most suitable inspection templates. 
                    View confidence scores, key benefits, and reasoning for each recommendation before scheduling.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">📊 Enhanced AI Report Generation</h3>
                  <p className="text-sm text-gray-400">
                    Comprehensive professional reports with executive summaries, key findings with severity levels, 
                    risk assessments, and prioritized recommendations with cost estimates. Editable report sections with save functionality.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Smartphone className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Streamlined Work Order Process</h3>
                  <p className="text-sm text-gray-400">
                    Enhanced contractor mobile experience with quick accept/decline actions and mobile action sheets. 
                    New admin review and approval workflow for completed work with integrated 5-star contractor rating system. 
                    Ratings automatically update contractor performance metrics across quality, timeliness, and communication.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Activity className="w-5 h-5 text-purple-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Real-Time Monitoring Dashboard</h3>
                  <p className="text-sm text-gray-400">
                    New monitoring page with execution logs, success rates, and system health status. 
                    Track automation performance with 24-hour metrics and 7-day uptime percentages.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Automated Notifications</h3>
                  <p className="text-sm text-gray-400">
                    Smart notification system sends reminders 7, 3, and 1 days before scheduled maintenance. 
                    Automatic overdue alerts for critical work orders and inspections.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <RefreshCw className="w-5 h-5 text-cyan-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Recurring Task Automation</h3>
                  <p className="text-sm text-gray-400">
                    Automatic generation of recurring work orders and inspections up to 90 days in advance. 
                    Configure daily, weekly, or monthly schedules with custom patterns.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-green-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-white mb-1">Enhanced Calendar View</h3>
                  <p className="text-sm text-gray-400">
                    Unified calendar showing both work orders and inspections with color-coded priorities. 
                    Filter by contractor, property, and task type. Dashed borders indicate recurring items.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Features */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Core Features</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium text-blue-500">Compliance & Auditing</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Automated compliance audits with AI scanning</li>
                  <li>• Configurable compliance checklists (RTRA, NDIS, custom)</li>
                  <li>• Real-time audit progress tracking with background processing</li>
                  <li>• Detailed audit reports with severity categorization</li>
                  <li>• Automated corrective action generation with priorities</li>
                  <li>• Compliance trend visualization over time</li>
                  <li>• Portfolio-wide compliance scoring and health metrics</li>
                  <li>• Requirement-level pass/fail tracking with evidence</li>
                  <li>• Gap analysis and risk assessment per finding</li>
                  <li>• Legal reference mapping to acts and regulations</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-emerald-500">Document Intelligence (Native RAG)</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• AI-powered Welcome Pack processing with confidence-based automation</li>
                  <li>• Auto-create entities at &gt;90% confidence, task creation at 70-90%</li>
                  <li>• Service agreement extraction with support items and cost calculation</li>
                  <li>• Comprehensive contact management with authorization and consent tracking</li>
                  <li>• Priority-based entity linking: NDIS number &gt; name+DOB &gt; email/phone</li>
                  <li>• Intelligent entity extraction: People, NDIS numbers, organizations, contacts</li>
                  <li>• Custom rule-based auto-linking with pattern matching and filters</li>
                  <li>• Auto-linking with confidence-based matching (&gt;90% threshold)</li>
                  <li>• Manual review queue with bulk approve/reject operations</li>
                  <li>• Task management system for admin workflows and reviews</li>
                  <li>• Create new Participants and Contacts from extracted entities</li>
                  <li>• Advanced semantic search with multi-criteria filtering and ranking</li>
                  <li>• AI-powered tag suggestions with accept/reject workflow</li>
                  <li>• Query typo correction and "did you mean?" suggestions</li>
                  <li>• Context-rich snippets with highlighted matching terms</li>
                  <li>• Expandable score breakdowns (semantic, keyword, type, recency, entity)</li>
                  <li>• Document Q&A: Natural language questions with AI</li>
                  <li>• Multi-modal extraction: Text, images, tables, entities</li>
                  <li>• Version comparison: Semantic diff with change impact</li>
                  <li>• Contract analysis: 18 clause types, party obligations</li>
                  <li>• Financial extraction: Rent schedules, bond terms, fees</li>
                  <li>• Risk assessment: Industry best practice comparison</li>
                  <li>• Portfolio insights: Aggregated analytics</li>
                  <li>• Zero external dependencies - native implementation</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-purple-500">AI Assistant (All 3 Phases)</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Entry notice extraction from unstructured text</li>
                  <li>• Multi-entity compliance risk analysis with RTRA validation</li>
                  <li>• Inspection report summarization with critical issues</li>
                  <li>• Tenant inquiry response generation (3 templates)</li>
                  <li>• Maintenance schedule optimization with contractor scoring</li>
                  <li>• Intelligent workload balancing across contractors</li>
                  <li>• Urgency-based scheduling recommendations</li>
                  <li>• Bulk work order assignment and scheduling</li>
                  <li>• Draft approval workflow for safety</li>
                  <li>• Conversational interface with tool transparency</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-emerald-500">Property Management</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Comprehensive data tracking (room details, build specs, utilities)</li>
                  <li>• Accessibility features and safety equipment inventory</li>
                  <li>• Structured address management with geocoding support</li>
                  <li>• Property dashboards with comprehensive log history</li>
                  <li>• Centralized maintenance calendar with filtering</li>
                  <li>• Document management and storage</li>
                  <li>• Compliance tracking and scoring</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-emerald-500">Inspection System</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• AI-powered inspection assistant</li>
                  <li>• Smart template recommendations</li>
                  <li>• Photo capture with rich metadata for evidence</li>
                  <li>• Offline-capable inspection recording</li>
                  <li>• AI-generated professional reports</li>
                  <li>• Historical comparison tools</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-emerald-500">Work Order Management</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Recurring maintenance schedules with automation</li>
                  <li>• Multi-step quote request workflow</li>
                  <li>• Contractor acceptance/decline tracking</li>
                  <li>• Full CRUD operations including bulk delete</li>
                  <li>• Automated email notifications</li>
                  <li>• Status history and timeline</li>
                  <li>• Budget and cost tracking</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-emerald-500">Contractor Portal</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Dedicated contractor dashboard</li>
                  <li>• Job acceptance with reasons for decline</li>
                  <li>• Performance ratings and statistics</li>
                  <li>• Photo upload for completed work</li>
                  <li>• Quote submission interface</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-emerald-500">Staff Management</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Complete staff profiles and onboarding</li>
                  <li>• Contract and certification tracking</li>
                  <li>• Performance review system</li>
                  <li>• Encrypted sensitive data storage</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium text-emerald-500">Automation & Monitoring</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>• Proactive maintenance scheduling with auto work order generation</li>
                  <li>• Background cron jobs for scheduled tasks</li>
                  <li>• Smart notification system with configurable intervals</li>
                  <li>• Health check endpoints</li>
                  <li>• Execution logging and analytics</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Version History */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Version History</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4 text-sm">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.28.0</Badge>
                  <span className="text-gray-500">December 29, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Automated AI agent workflows with health-based task creation</li>
                  <li>• Agent retraining triggers when knowledge sources significantly change</li>
                  <li>• Proactive search automation based on query patterns and content gaps</li>
                  <li>• Enhanced task creation with detailed impact assessments</li>
                  <li>• Workflow orchestrator coordinating health monitoring, retraining, and search</li>
                  <li>• Automation dashboard with workflow controls and task monitoring</li>
                  <li>• Pattern analysis detecting frequent topics and content gaps</li>
                  <li>• Automated search initiation for high-confidence patterns</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.27.0</Badge>
                  <span className="text-gray-500">December 29, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Proactive RAG health monitoring with automated daily scans and email alerts</li>
                  <li>• Advanced contextual semantic search with conversation memory</li>
                  <li>• AI-powered template optimization analyzing extraction performance</li>
                  <li>• Key findings extraction from search results with actionability flags</li>
                  <li>• Automated health monitoring with critical issue notifications</li>
                  <li>• Template performance analyzer with field-level improvement suggestions</li>
                  <li>• Contextual search tab in Agent Knowledge Management</li>
                  <li>• Enhanced Semantic Search with standard/contextual modes</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.26.0</Badge>
                  <span className="text-gray-500">December 28, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Agent Knowledge Management User Guide with complete tutorials</li>
                  <li>• Step-by-step instructions for knowledge sources and bindings</li>
                  <li>• Semantic search technical documentation</li>
                  <li>• Health monitoring guide with issue severity explanations</li>
                  <li>• Real-world workflow examples and troubleshooting</li>
                  <li>• Interactive collapsible sections for easy navigation</li>
                  <li>• New page: AgentKnowledgeGuide added to AI & Automation menu</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.25.0</Badge>
                  <span className="text-gray-500">December 28, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI-powered NDIS document processing with unified orchestration</li>
                  <li>• Specialized extractors for NDIS Plans, Support Schedules, Incident Reports</li>
                  <li>• Generic fallback extraction for any NDIS document type</li>
                  <li>• Automatic processing on upload for NDIS document types</li>
                  <li>• Extraction confidence badges and review panel</li>
                  <li>• Field-level validation with warnings and errors</li>
                  <li>• Auto-linking to participants, properties, and contacts</li>
                  <li>• Edit/approve/reject workflow for extracted data</li>
                  <li>• New functions: processNDISDocument, extractNDISPlan, extractSupportSchedule, extractIncidentReport, extractGenericNDISDocument</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.24.0</Badge>
                  <span className="text-gray-500">December 19, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI template suggestion from uploaded PDF forms with automatic schema generation</li>
                  <li>• Template improvement analysis identifying low performers and duplicates</li>
                  <li>• Deep AI analysis of high-use templates with field and prompt suggestions</li>
                  <li>• Template consolidation detection with similarity scoring</li>
                  <li>• Interactive template editor for refining AI suggestions before creation</li>
                  <li>• Coverage gap detection for missing categories</li>
                  <li>• suggestFormTemplate and analyzeTemplates functions</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-indigo-500/20 text-indigo-500">v4.23.0</Badge>
                  <span className="text-gray-500">December 19, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI-powered PDF form extraction with GPT-4o vision and structured data parsing</li>
                  <li>• FormSubmission and FormTemplate entities for complete workflow tracking</li>
                  <li>• 8 pre-built templates for NDIS and property management forms</li>
                  <li>• Per-field confidence scoring with automatic validation</li>
                  <li>• Bulk processing with queue management and progress tracking</li>
                  <li>• Comprehensive analytics dashboard with usage charts and performance metrics</li>
                  <li>• Extract → Review → Enrich → Store workflow with manual intervention points</li>
                  <li>• Template versioning and usage statistics for continuous improvement</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-teal-500/20 text-teal-500">v4.22.0</Badge>
                  <span className="text-gray-500">December 19, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Proactive knowledge source health monitoring with automated scanning</li>
                  <li>• Detects missing embeddings, expired documents, low quality analysis, outdated content</li>
                  <li>• Automated task generation for critical issues with severity-based prioritization</li>
                  <li>• AI-powered content gap analysis identifying missing topics</li>
                  <li>• Usage pattern analysis recommending similar documents to add</li>
                  <li>• Health scoring (0-100%) with multi-factor penalty calculation</li>
                  <li>• Source Health Monitor tab with visual dashboard and remediation actions</li>
                  <li>• scanKnowledgeSources function with comprehensive checks</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-indigo-500/20 text-indigo-500">v4.21.0</Badge>
                  <span className="text-gray-500">December 19, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Real OpenAI embeddings with text-embedding-3-small (1536 dimensions)</li>
                  <li>• Cosine similarity semantic search replacing LLM-based ranking</li>
                  <li>• Automatic text chunking with sentence boundary detection</li>
                  <li>• KnowledgeSource entity for curated document collections</li>
                  <li>• AgentRAGBinding entity linking agents to specific knowledge sources</li>
                  <li>• queryAgentKnowledge function with access control enforcement</li>
                  <li>• Priority-based source ranking for multi-source scenarios</li>
                  <li>• Per-binding query configuration (max results, min similarity)</li>
                  <li>• Agent Knowledge Management page with sources and bindings tabs</li>
                  <li>• Usage statistics tracking for sources and bindings</li>
                  <li>• Document entity enhanced with embeddings field</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v4.20.0</Badge>
                  <span className="text-gray-500">December 18, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Accordion-style navigation with intelligent section grouping</li>
                  <li>• Collapsible sections for AI, Participants, Data Intelligence, Communications, Properties, etc.</li>
                  <li>• Auto-expand sections containing active page</li>
                  <li>• Consistent navigation structure across all user roles</li>
                  <li>• Enhanced dark theme contrast for better readability</li>
                  <li>• Improved text, border, and component visibility</li>
                  <li>• Better dropdown and select styling with hover states</li>
                  <li>• Entity Linking page improvements: default "All" filter, 5s auto-refresh, enhanced empty state</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v4.19.0</Badge>
                  <span className="text-gray-500">December 18, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• 40 production-ready templates: 10 NDIS documents, 10 emails, 10 maintenance, 10 innovative concepts</li>
                  <li>• 20 reusable content blocks covering privacy, legal, signatures, and safety</li>
                  <li>• Backend seeding function (seedInitialTemplates) for one-click deployment</li>
                  <li>• Innovative templates: AI goal setting, AR tours, blockchain agreements, sentiment analysis</li>
                  <li>• Complete regulatory compliance (NDIS, RTA, WHS, Privacy Act)</li>
                  <li>• Smart duplicate prevention and usage tracking</li>
                  <li>• Fixed WelcomePackReview readonly prop error</li>
                </ul>
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v4.18.0</Badge>
                  <span className="text-gray-500">December 18, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Template Management Hub: Universal platform for forms, documents, and emails</li>
                  <li>• Modular content blocks library with reusable clauses, terms, and disclaimers</li>
                  <li>• Section-based template builder (header/body/footer) with drag-and-drop</li>
                  <li>• Live preview system with branding and page settings</li>
                  <li>• Document generation workflow with pre-filled entity data</li>
                  <li>• Rich text editor integration for professional content creation</li>
                  <li>• Template versioning and lifecycle management (draft/active/archived)</li>
                  <li>• Quick-start seed templates for NDIS service agreements and consent forms</li>
                  <li>• New entities: DocumentTemplate, ContentBlock, GeneratedDocument</li>
                  <li>• Enhanced Entity Linking: Batch processing mode with smart approval based on confidence</li>
                  <li>• Advanced fuzzy matching visualization with confidence score bars</li>
                  <li>• Custom entity types system for flexible linking beyond NDIS entities</li>
                  <li>• Custom entity manager with field schema builder</li>
                  <li>• Smart approve filters (approve only high-confidence matches)</li>
                  <li>• Improved match candidate display with visual confidence indicators</li>
                  <li>• Support for linking to custom entity instances</li>
                  <li>• Advanced batch panel with confidence breakdown and statistics</li>
                  <li>• New entities: CustomEntityType and CustomEntity</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-indigo-500/20 text-indigo-500">v4.17.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Advanced Multi-Document Q&A: Ask questions across multiple documents with conversation context</li>
                  <li>• Session management with save/export and pin functionality</li>
                  <li>• Detailed citations with document titles, page numbers, and excerpts</li>
                  <li>• Cross-document insights showing patterns and contradictions</li>
                  <li>• Context-aware follow-up questions maintaining dialogue coherence</li>
                  <li>• Key findings extraction with source document references</li>
                  <li>• QASessions page for browsing and managing saved conversations</li>
                  <li>• Bulk document selection with "Ask AI" toolbar button</li>
                  <li>• New entity: QASession for conversation persistence</li>
                  <li>• New function: multiDocumentQnA with unified analysis</li>
                  <li>• Unified Document Intelligence: Auto-classification, key info extraction, tag suggestions in ONE AI call</li>
                  <li>• Automatic document type classification with confidence scores (85%+ auto-apply)</li>
                  <li>• Key information extraction: participant names, NDIS numbers, dates, amounts, reference numbers</li>
                  <li>• AI tag suggestions ranked by relevance with auto-apply for high-confidence tags (70%+)</li>
                  <li>• Progressive enhancement UI with expandable suggestion cards</li>
                  <li>• Non-blocking async processing - uploads complete instantly</li>
                  <li>• AI-powered entity linking suggestions with top 3 match candidates</li>
                  <li>• Enhanced match reasoning with supporting and contradicting factors</li>
                  <li>• Accept/reject workflow with inline feedback collection</li>
                  <li>• AIEnrichmentFeedback tracking for continuous learning</li>
                  <li>• Post-link enrichment triggers after successful suggestion acceptance</li>
                  <li>• New functions: documentIntelligence, acceptEntityLinkSuggestion, rejectEntityLinkSuggestion</li>
                  <li>• AIMatchSuggestions and AIDocumentSuggestions UI components</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-indigo-500/20 text-indigo-500">v4.16.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• DSPy-Inspired Modular Architecture for real-time autonomous enrichment (Phase 1 + 2 + 3)</li>
                  <li>• 10 specialized AI modules: Self-Correcting Extractor, Alias Generator, Relationship Inferencer</li>
                  <li>• Event-driven document processing with priority-based queue system</li>
                  <li>• Continuous learning via AIEnrichmentFeedback entity tracking human decisions</li>
                  <li>• Phase 2: Advanced field suggesters (DOB, Funding Type, Prioritized Email)</li>
                  <li>• Phase 2: Prompt Optimization Engine analyzes feedback to refine AI accuracy</li>
                  <li>• Phase 2: Automated Quality Monitor scans entities daily, auto-flags low quality</li>
                  <li>• Phase 2: Scheduled enrichment cron orchestrates queue, monitoring, harmonization</li>
                  <li>• Phase 3: Event-Driven Enrichment triggers modules on entity changes in real-time</li>
                  <li>• Phase 3: Proactive Quality Scanner detects degraded scores and new opportunities</li>
                  <li>• Phase 3: Cross-Entity Consistency Checker validates data across linked records</li>
                  <li>• Phase 3: A/B Testing Framework for module optimization with statistical analysis</li>
                  <li>• Phase 3: EntityChangeEvent tracking for complete enrichment audit trail</li>
                  <li>• Dynamic Rule Generator learns from patterns to propose automated linking rules</li>
                  <li>• Data Harmonizer normalizes inconsistencies across entity fields</li>
                  <li>• Task Prioritizer re-ranks review queue by urgency and historical success rates</li>
                  <li>• Automated Data Scrutinizer audits entities for logical inconsistencies</li>
                  <li>• Smart Form Filler suggests completions from partial input and context</li>
                  <li>• Document Comparator detects version changes and triggers entity updates</li>
                  <li>• Real-time pipeline monitoring dashboard with cost and performance analytics</li>
                  <li>• Auto-apply suggestions at 90%+ confidence, human review at 70-90%</li>
                  <li>• Background queue processor handles up to 5 documents per cycle</li>
                  <li>• Interactive feedback interface for accept/modify/reject with learning loop</li>
                  <li>• Module performance leaderboard with acceptance rates and impact metrics</li>
                  <li>• Prompt optimization dashboard with calibration analysis and recommendations</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.15.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI-driven suggestions for missing fields when quality scores below 80%</li>
                  <li>• Pattern analysis across similar participants for intelligent value prediction</li>
                  <li>• Linked contact data mining for email/phone/address suggestions</li>
                  <li>• Confidence-scored suggestions (60-100%) with detailed reasoning</li>
                  <li>• 'Needs verification' flag with one-click admin workflow trigger</li>
                  <li>• Automatic task creation for verification requests with entity context</li>
                  <li>• Enhanced enrichment dialog with suggestion cards and source attribution</li>
                  <li>• Conservative suggestion algorithm ensures high-quality recommendations only</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v4.14.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Confidence-based automated workflows: 95%+ auto-approve, 70-95% task review, &lt;70% flag</li>
                  <li>• Zero-touch processing for high-confidence Welcome Packs and Service Agreements</li>
                  <li>• Automatic Contact creation with relationship mapping to Participants</li>
                  <li>• Smart task generation with extraction context and match candidates</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v4.13.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Priority-based participant linking: NDIS → Name+DOB → Email+Phone</li>
                  <li>• Cross-document verification with supporting evidence detection</li>
                  <li>• Automatic Contact record creation for emergency contacts and coordinators</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v4.12.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Comprehensive Contact entity with NDIS relationship management</li>
                  <li>• Task management system for admin review workflows</li>
                  <li>• Automated Welcome Pack workflow with confidence-based processing</li>
                  <li>• Auto-create entities at &gt;90% confidence, task creation at 70-90%</li>
                  <li>• Entity enrichment with AI-powered data standardization and quality scoring</li>
                  <li>• Automated duplicate detection and field validation</li>
                  <li>• Phone/address standardization and document linking</li>
                  <li>• 9 pre-configured entity linking rules for automated contact matching</li>
                  <li>• Complete audit trail with field-level change tracking</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.11.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI-powered Welcome Pack extraction and processing</li>
                  <li>• Automated participant, provider, and contact entity creation</li>
                  <li>• Service agreement generation from extracted data</li>
                  <li>• Duplicate detection with multi-field matching</li>
                  <li>• Semi-automated review workflow with confidence scoring</li>
                  <li>• Consent tracking and validation</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v4.10.0</Badge>
                  <span className="text-gray-500">December 17, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Custom entity linking rules with pattern matching</li>
                  <li>• Rule-based automation with priority ordering</li>
                  <li>• Document type filters for targeted rule application</li>
                  <li>• Performance tracking and analytics per rule</li>
                  <li>• Dedicated rule management interface</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.9.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Intelligent entity extraction with AI-powered recognition</li>
                  <li>• Auto-linking for high-confidence matches (≥90%)</li>
                  <li>• Manual review queue with bulk operations</li>
                  <li>• Create Participants from extracted entities</li>
                  <li>• Full audit trail for entity links</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v4.8.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Snowflake data warehouse integration</li>
                  <li>• Advanced tag management with categories</li>
                  <li>• Enhanced semantic search intelligence</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v4.6.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI-driven automated compliance audits with configurable checklists</li>
                  <li>• Deep contract analysis: party obligations, financial terms, clause extraction</li>
                  <li>• Comparative risk assessment against industry best practices</li>
                  <li>• Automated corrective action generation with priority tracking</li>
                  <li>• Compliance trend visualization with historical score tracking</li>
                  <li>• Real-time audit progress monitoring with background processing</li>
                  <li>• Template library for RTRA 2008 and NDIS compliance</li>
                  <li>• Enhanced contract analysis: 18 clause types, structured financial extraction</li>
                  <li>• Party-specific obligation breakdown with rights and restrictions</li>
                  <li>• New entities: ComplianceChecklist, ComplianceAudit, ComplianceAuditItem</li>
                  <li>• Backend function: runComplianceAudit with intelligent validation</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.5.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Native RAG implementation using the in-app LLM integration</li>
                  <li>• AI document version comparison with semantic diff</li>
                  <li>• Portfolio document insights dashboard</li>
                  <li>• Smart caching for comparison results</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.4.0</Badge>
                  <span className="text-gray-500">January 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• RAG-Anything framework integration for enterprise document intelligence</li>
                  <li>• Semantic search: Natural language queries with context understanding</li>
                  <li>• Document Q&A: Ask questions about any document conversationally</li>
                  <li>• Multi-modal processing: Automatic extraction of text, images, tables, equations</li>
                  <li>• Vector embeddings for similarity and semantic search</li>
                  <li>• Cross-document relationship analysis and linking</li>
                  <li>• AI-generated image descriptions and table summaries</li>
                  <li>• Confidence scoring and source citations for all AI responses</li>
                  <li>• Extended Document entity with RAG-specific metadata fields</li>
                  <li>• New backend function: invokeRAG (gateway to RAG service)</li>
                  <li>• Semantic Search page with intelligent query interface</li>
                  <li>• Document Q&A component for interactive exploration</li>
                  <li>• RAG processing status tracking and manual triggers</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.3.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI-Powered Document Intelligence with auto-categorization</li>
                  <li>• Automatic information extraction (entities, dates, amounts, parties)</li>
                  <li>• Enhanced lease and compliance document analysis</li>
                  <li>• Intelligent issue detection with severity levels</li>
                  <li>• One-click work order creation from AI-detected issues</li>
                  <li>• Semantic search across document content with relevance scoring</li>
                  <li>• Auto-population of dates and categories from document content</li>
                  <li>• Background processing with status tracking and retry</li>
                  <li>• Backend functions: analyzeDocument, searchDocuments</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.2.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI Assistant Phase 3: Scheduling Optimization</li>
                  <li>• Intelligent contractor scoring (0-100) based on specialization, rating, workload</li>
                  <li>• Urgency-based scheduling with priority-driven date recommendations</li>
                  <li>• Workload balancing prevents contractor overload (&gt;5 jobs penalty)</li>
                  <li>• Property filtering for focused optimization analysis</li>
                  <li>• Bulk assignment application with one-click updates</li>
                  <li>• Top 3 contractor candidates with comparative scoring</li>
                  <li>• Estimated completion time by category and priority</li>
                  <li>• New Schedule Optimization page with visual suggestions</li>
                  <li>• Backend function: optimizeMaintenanceSchedule with constraint solving</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.1.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI Assistant Phase 2: Report Intelligence</li>
                  <li>• Inspection report AI summarization with critical issue extraction</li>
                  <li>• Executive summaries with overall ratings and statistics</li>
                  <li>• Prioritized recommendations (immediate/short-term/long-term)</li>
                  <li>• Tenant inquiry response generator with 3 template styles</li>
                  <li>• Legal consideration detection and manager approval flagging</li>
                  <li>• Key points extraction for comprehensive responses</li>
                  <li>• Contextual AI features in inspection reports (admin-only)</li>
                  <li>• Backend functions: summarizeInspection, generateTenantResponse</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v4.0.0</Badge>
                  <span className="text-gray-500">December 16, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI Assistant for Admins - Phase 1: Compliance Focus</li>
                  <li>• Entry notice automation from unstructured text with AI extraction</li>
                  <li>• Multi-entity compliance risk analysis with RTRA validation</li>
                  <li>• Draft approval workflow - all AI suggestions require manual review</li>
                  <li>• Intelligent property address matching with confidence scoring</li>
                  <li>• Comprehensive compliance reporting with actionable recommendations</li>
                  <li>• New AIGeneratedSuggestion entity for pending approvals</li>
                  <li>• New AIUsageMetrics entity for cost monitoring</li>
                  <li>• Backend functions: extractEntryNoticeFromText, analyzePropertyCompliance</li>
                  <li>• Conversational chat interface with streaming and tool transparency</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v3.9.0</Badge>
                  <span className="text-gray-500">December 15, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Proactive maintenance scheduling with automated work order generation</li>
                  <li>• Comprehensive property data schema with structured fields</li>
                  <li>• Enhanced property cards with occupancy, accessibility, and safety indicators</li>
                  <li>• Full CRUD operations for work orders including delete</li>
                  <li>• Background cron job for scheduled maintenance execution</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v3.8.0</Badge>
                  <span className="text-gray-500">December 15, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Work order document attachments with integrated uploader</li>
                  <li>• Enhanced work order dashboard with overdue and recently completed tracking</li>
                  <li>• Automated status update system via cron job</li>
                  <li>• Auto-approve when contractor assigned, auto-start on scheduled date</li>
                  <li>• Overdue detection and notification system (2-day threshold)</li>
                  <li>• Real-time status change notifications to contractors</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="border-[#2d3748] text-gray-400">v3.7.0</Badge>
                  <span className="text-gray-500">December 15, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• 🤖 AI-Powered Form 18a Extraction - Automated Queensland RTA General Tenancy Agreement processing</li>
                  <li>• Advanced property address matching with confidence scoring</li>
                  <li>• Comprehensive validation against RTA requirements</li>
                  <li>• Manual review workflow for low-confidence extractions</li>
                  <li>• Intelligent field-level confidence indicators</li>
                  <li>• Seamless integration with existing lease management system</li>
                  <li>• New GeneralTenancyAgreement entity for structured storage</li>
                  <li>• Dedicated Form 18a management page with status tracking</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="border-[#2d3748] text-gray-400">v3.5.0</Badge>
                  <span className="text-gray-500">December 14, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Unified Entry Notice Management System for RTA Forms 9 and R9</li>
                  <li>• AI-powered form detection and data extraction with confidence scoring</li>
                  <li>• Advanced compliance validation engine with 15+ Queensland RTRA grounds</li>
                  <li>• Historical property entry tracking for 3-month gap rule enforcement</li>
                  <li>• Sunday/out-of-hours entry detection with tenant agreement requirements</li>
                  <li>• Work order linkage for repair inspection timing validation</li>
                  <li>• Configurable validation rules by jurisdiction and form type</li>
                  <li>• Manual override workflow with audit trail for subjective rules</li>
                  <li>• Calendar integration with entry notice events and compliance indicators</li>
                  <li>• Automated notifications to property managers, case managers, and tenants</li>
                  <li>• Support for retrospective documentation of emergency entries</li>
                  <li>• New EntryNotice, PropertyEntryHistory, and EntryNoticeValidationRule entities</li>
                  <li>• Property Dashboard integration with dedicated Entry Notices tab</li>
                  <li>• Role-based permissions for entry notice management</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="border-[#2d3748] text-gray-400">v3.3.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Comprehensive lease management system with tenant tracking</li>
                  <li>• Tenant entity with employment, rental history, and references</li>
                  <li>• Lease entity with financial tracking and renewal management</li>
                  <li>• Multi-tenant support for shared lease agreements</li>
                  <li>• Automated lease renewal reminders (90, 60, 30, 14, 7 days)</li>
                  <li>• Advanced search and filtering for leases by multiple criteria</li>
                  <li>• Lease document management with upload and tracking</li>
                  <li>• Visual lease status indicators (active, expiring, expired)</li>
                  <li>• Detailed lease view with property and tenant information</li>
                  <li>• Checksum tracking for renewal notifications sent</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="border-[#2d3748] text-gray-400">v3.2.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Enhanced document filtering by type and expiry status</li>
                  <li>• Automated document expiry notifications with daily checks</li>
                  <li>• Multi-level expiry alerts (expired, 7-day, 30-day warnings)</li>
                  <li>• Visual expiry status indicators in document lists</li>
                  <li>• Email and in-app notifications for document renewals</li>
                  <li>• Admin-configurable notification preferences per document type</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="border-[#2d3748] text-gray-400">v3.1.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Document management with upload, categorization, and tagging</li>
                  <li>• Advanced document search by name, type, and tags</li>
                  <li>• Configurable maintenance reminder intervals (admin-only)</li>
                  <li>• Granular notification control (in-app, email, recipients)</li>
                  <li>• Independent reminder settings for work orders and inspections</li>
                  <li>• Enhanced cron job supporting dynamic reminder intervals</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="border-[#2d3748] text-gray-400">v3.0.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Granular role-based access control (RBAC) system</li>
                  <li>• 6 distinct permission roles with tailored access levels</li>
                  <li>• RolePermission entity for customizable permission sets</li>
                  <li>• Centralized permission utility for consistent checks</li>
                  <li>• Role Management page for admin user role assignment</li>
                  <li>• One-click initialization of default role permissions</li>
                  <li>• Resource-level permissions (view/create/edit/delete)</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v2.9.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Email notification system for maintenance and repair activities</li>
                  <li>• Admin notification preference configuration page</li>
                  <li>• Automated alerts for new provider maintenance logs</li>
                  <li>• Email notifications for new lessor repair reports</li>
                  <li>• Status change notifications for repair tracking</li>
                  <li>• Integration with existing maintenance reminder system</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v2.8.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Centralized Property Maintenance Calendar with unified view</li>
                  <li>• Display all inspections, work orders, and maintenance activities</li>
                  <li>• Historical log integration (maintenance and repair reports)</li>
                  <li>• Advanced filtering by property, task type, and assignee</li>
                  <li>• Color-coded priorities and recurring task indicators</li>
                  <li>• Automated reminder system with multiple intervals (1-14 days)</li>
                  <li>• Quick event details with direct navigation links</li>
                  <li>• Real-time stats overview for upcoming activities</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v2.7.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Robust log management system for maintenance and lessor repairs</li>
                  <li>• Provider Maintenance Log tracking (in-house/contracted work)</li>
                  <li>• Lessor Repair Register (track reports to agents/lessors)</li>
                  <li>• Inspection-Linked Evidence (automatic photo documentation)</li>
                  <li>• Photo evidence upload and storage for all log types</li>
                  <li>• Status tracking and response monitoring</li>
                  <li>• Enhanced contractor management with comprehensive Add/Edit dialogs</li>
                  <li>• Service specializations and insurance policy management</li>
                  <li>• Business details tracking (ABN, GST, trading name)</li>
                  <li>• Performance metrics (completion rate, response time, ratings)</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-emerald-500/20 text-emerald-500">v2.6.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Robust log management system for maintenance and lessor repairs</li>
                  <li>• Enhanced inspection photo evidence with timestamps</li>
                  <li>• Three new entities for comprehensive audit trails</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v2.5.0</Badge>
                  <span className="text-gray-500">December 13, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• AI-powered inspection assistant with real-time guidance</li>
                  <li>• Smart template suggestions based on property analysis</li>
                  <li>• Enhanced AI report generation with risk assessment</li>
                  <li>• Context-aware inspection Q&A during inspections</li>
                  <li>• Automated template matching using property features</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v2.4.0</Badge>
                  <span className="text-gray-500">December 12, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Robust log management for maintenance and lessor repairs</li>
                  <li>• Enhanced inspection photo evidence with timestamps</li>
                  <li>• Work order review and approval workflow for admins</li>
                  <li>• Integrated 5-star contractor rating system</li>
                  <li>• Mobile action sheets for quick contractor job actions</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v2.3.0</Badge>
                  <span className="text-gray-500">December 12, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Mobile-optimized form components (input, select, textarea)</li>
                  <li>• All dialogs converted to mobile-friendly full-screen mode</li>
                  <li>• 48px touch targets on all form elements for mobile</li>
                  <li>• Native date/time pickers integrated into forms</li>
                  <li>• Inspection and property forms fully mobile-optimized</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v2.2.0</Badge>
                  <span className="text-gray-500">December 12, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Mobile-optimized dialogs with full-screen mode</li>
                  <li>• Native date/time pickers for better mobile UX</li>
                  <li>• Touch-friendly action sheets for option selection</li>
                  <li>• Improved form inputs with proper keyboard handling</li>
                  <li>• Safe area support for notched devices</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-blue-500/20 text-blue-500">v2.1.0</Badge>
                  <span className="text-gray-500">December 12, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Mobile-first responsive design with bottom navigation</li>
                  <li>• Touch gestures: swipe calendar, pull-to-refresh</li>
                  <li>• Real-time monitoring dashboard with health checks</li>
                  <li>• Automated notification system with cron logging</li>
                  <li>• Enhanced mobile list views with larger touch targets</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-purple-500/20 text-purple-500">v2.0.0</Badge>
                  <span className="text-gray-500">December 11, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Recurring work orders and inspections</li>
                  <li>• Unified maintenance calendar view</li>
                  <li>• Automated instance generation (90-day window)</li>
                  <li>• Notification automation with external cron support</li>
                  <li>• Settings page for automation testing</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-amber-500/20 text-amber-500">v1.5.0</Badge>
                  <span className="text-gray-500">December 10, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Document management system</li>
                  <li>• Enhanced inspection reports with AI summaries</li>
                  <li>• PDF generation for inspection reports</li>
                  <li>• Custom notes for reports</li>
                  <li>• Historical inspection comparison</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-gray-500/20 text-gray-500">v1.0.0</Badge>
                  <span className="text-gray-500">December 8, 2025</span>
                </div>
                <ul className="text-gray-400 space-y-1 ml-4">
                  <li>• Initial release</li>
                  <li>• Core property and inspection management</li>
                  <li>• Work order system with contractor workflow</li>
                  <li>• Staff management and onboarding</li>
                  <li>• Template-based inspection system</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Details */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Technical Stack</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <h4 className="font-medium text-gray-300 mb-2">Frontend</h4>
                <ul className="text-gray-400 space-y-1">
                  <li>• React 18</li>
                  <li>• Tailwind CSS</li>
                  <li>• Framer Motion</li>
                  <li>• React Query</li>
                  <li>• React Router</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-300 mb-2">Backend</h4>
                <ul className="text-gray-400 space-y-1">
                  <li>• Supabase Platform</li>
                  <li>• Deno Functions</li>
                  <li>• DSPy-Inspired Pipeline</li>
                  <li>• Event-Driven Architecture</li>
                  <li>• OpenAI Integration</li>
                  <li>• Email Service</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-300 mb-2">Key Features</h4>
                <ul className="text-gray-400 space-y-1">
                  <li>• Event-Driven Enrichment</li>
                  <li>• A/B Testing Framework</li>
                  <li>• Continuous Learning</li>
                  <li>• Custom Linking Rules</li>
                  <li>• PWA Support</li>
                  <li>• Offline Mode</li>
                  <li>• Real-time Updates</li>
                  <li>• Mobile Optimized</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-8">
          <p>Built with Supabase + Vite</p>
          <p className="mt-2">© 2025 InspectPro. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
