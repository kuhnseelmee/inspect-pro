import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Info,
  Zap,
  Database,
  Shield,
  TrendingUp,
  Code,
  GitBranch,
  Sparkles
} from 'lucide-react';

export default function TechnicalReview() {
  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Technical Plan Review</h1>
          <p className="text-gray-400">AI Assistant for Admins - Implementation Analysis</p>
          <Badge className="bg-amber-500/20 text-amber-500 mt-4">Senior Technical Review</Badge>
        </div>

        {/* Executive Summary */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-500" />
              Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-1 shrink-0" />
              <div>
                <p className="text-gray-300">
                  <strong className="text-white">Plan Viability:</strong> FEASIBLE with significant scope reduction required. 
                  The platform's built-in Agents system provides the foundation, but the proposed feature set is 
                  overly ambitious for a single agent and requires careful phasing.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
              <div>
                <p className="text-gray-300">
                  <strong className="text-white">Key Recommendation:</strong> Start with a focused "Compliance Assistant" 
                  agent handling entry notice automation and risk detection (#1-2). Defer scheduling optimization, tenant 
                  responses, and report summarization to future phases. This prevents scope creep and allows validation of 
                  the AI approach before expanding.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Critical Issues */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-500" />
              Critical Issues (Must Address)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <h4 className="font-semibold text-red-400 mb-2">🚨 #1: Agent Tool Limitations</h4>
                <p className="text-sm text-gray-300 mb-2">
                  <strong>Problem:</strong> Current agents only support entity CRUD operations and backend functions as tools. 
                  The proposed features require complex multi-entity queries, external data analysis, and conditional logic that 
                  cannot be expressed through simple entity operations.
                </p>
                <p className="text-sm text-emerald-400">
                  <strong>Solution:</strong> Create specialized backend functions that encapsulate complex logic:
                </p>
                <ul className="text-sm text-gray-400 ml-4 mt-2 space-y-1">
                  <li>• <code className="text-emerald-400">analyzeComplianceRisks</code> - Cross-reference entry notices with history</li>
                  <li>• <code className="text-emerald-400">extractEntryNoticeFromText</code> - Parse unstructured input</li>
                  <li>• <code className="text-emerald-400">summarizeInspection</code> - Generate report summaries</li>
                  <li>• <code className="text-emerald-400">optimizeMaintenanceSchedule</code> - Schedule optimization logic</li>
                </ul>
                <p className="text-sm text-gray-400 mt-2">
                  Agent calls these functions as tools, functions contain the business logic and complex queries.
                </p>
              </div>

              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <h4 className="font-semibold text-red-400 mb-2">🚨 #2: Approval Workflow Missing</h4>
                <p className="text-sm text-gray-300 mb-2">
                  <strong>Problem:</strong> Plan allows AI to create entry notices and work orders without human review. 
                  This is dangerous for legal compliance (entry notices) and cost management (work orders).
                </p>
                <p className="text-sm text-emerald-400">
                  <strong>Solution:</strong> Implement draft/review workflow:
                </p>
                <ul className="text-sm text-gray-400 ml-4 mt-2 space-y-1">
                  <li>• AI creates entities with status="ai_draft"</li>
                  <li>• Admin reviews in dedicated "AI Suggestions" queue</li>
                  <li>• One-click approve or edit before finalizing</li>
                  <li>• Track AI suggestion acceptance rate for quality metrics</li>
                </ul>
              </div>

              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <h4 className="font-semibold text-red-400 mb-2">🚨 #3: Email Integration Not Specified</h4>
                <p className="text-sm text-gray-300 mb-2">
                  <strong>Problem:</strong> "Automate from emails" requires email access (Gmail/Outlook connector or IMAP), 
                  which the platform doesn't currently provide. No clear email ingestion strategy.
                </p>
                <p className="text-sm text-emerald-400">
                  <strong>Solution Options:</strong>
                </p>
                <ul className="text-sm text-gray-400 ml-4 mt-2 space-y-1">
                  <li>• <strong>Phase 1:</strong> Manual text paste into chat interface (simple, works now)</li>
                  <li>• <strong>Phase 2:</strong> Email forwarding to webhook endpoint (requires DNS/routing setup)</li>
                  <li>• <strong>Phase 3:</strong> Google Workspace connector (requires OAuth, not currently available)</li>
                </ul>
                <p className="text-sm text-amber-400 mt-2">
                  <strong>Recommendation:</strong> Start with manual paste, defer email automation to future version.
                </p>
              </div>

              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <h4 className="font-semibold text-red-400 mb-2">🚨 #4: Cost & Rate Limiting Concerns</h4>
                <p className="text-sm text-gray-300 mb-2">
                  <strong>Problem:</strong> Unrestricted AI assistant access could lead to excessive OpenAI API costs. 
                  Each conversation turn with tool calls could cost $0.05-$0.20. 1000 messages/month = $50-$200.
                </p>
                <p className="text-sm text-emerald-400">
                  <strong>Solution:</strong> Implement usage controls:
                </p>
                <ul className="text-sm text-gray-400 ml-4 mt-2 space-y-1">
                  <li>• Admin-only access (not all staff)</li>
                  <li>• Display token/cost estimates in UI</li>
                  <li>• Rate limiting: 50 messages per admin per day</li>
                  <li>• Monthly usage dashboard for cost monitoring</li>
                  <li>• Option to disable assistant if budget exceeded</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Missing Considerations */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              Missing Considerations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h4 className="font-medium text-blue-400 mb-1">📱 User Interface Design</h4>
              <p className="text-sm text-gray-400">
                Where does the AI chat live? Options: (a) Dedicated page, (b) Floating chat widget on all admin pages, 
                (c) Contextual assistant embedded in specific workflows. Plan doesn't specify. Recommend dedicated page 
                initially, then add contextual triggers (e.g., "Ask AI" button on inspection reports).
              </p>
            </div>

            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h4 className="font-medium text-blue-400 mb-1">🔍 Hallucination Mitigation</h4>
              <p className="text-sm text-gray-400">
                LLMs can confidently state incorrect information. Need safeguards: (a) Always show data sources 
                ("Based on Entry Notice EN-2024-045..."), (b) Require confirmation for create/update actions, 
                (c) Add "Verify this information" warnings on AI-generated content, (d) Log all AI actions for audit trail.
              </p>
            </div>

            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h4 className="font-medium text-blue-400 mb-1">⚡ Performance & Latency</h4>
              <p className="text-sm text-gray-400">
                Complex queries across multiple entities (properties, leases, entry notices, history) could take 5-10s 
                for AI to process. Need loading states, streaming responses, and possibly pre-computed compliance summaries 
                stored on Property entity to speed up analysis.
              </p>
            </div>

            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h4 className="font-medium text-blue-400 mb-1">📊 Success Metrics</h4>
              <p className="text-sm text-gray-400">
                How do we measure if the AI assistant is valuable? Suggest tracking: (a) Suggestions accepted vs rejected, 
                (b) Time saved (estimate), (c) Compliance issues caught, (d) User satisfaction ratings. Need analytics entity.
              </p>
            </div>

            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h4 className="font-medium text-blue-400 mb-1">🔒 Rollback Strategy</h4>
              <p className="text-sm text-gray-400">
                If AI creates incorrect records, how do we undo? Need: (a) All AI-created records tagged with 
                created_by_ai=true, (b) Batch delete capability, (c) Audit log of AI actions, 
                (d) Easy way to disable agent if quality issues arise.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Database Impact */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-500" />
              Database Impact Assessment
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-purple-400 mb-2">New Entities Required:</h4>
                <div className="space-y-2 text-sm">
                  <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                    <code className="text-emerald-400">AIAssistantSession</code>
                    <p className="text-gray-400 mt-1">Track conversation context, user, timestamps, token usage</p>
                  </div>
                  <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                    <code className="text-emerald-400">AIGeneratedSuggestion</code>
                    <p className="text-gray-400 mt-1">Store draft records pending admin approval (entry notices, work orders)</p>
                  </div>
                  <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                    <code className="text-emerald-400">AIUsageMetrics</code>
                    <p className="text-gray-400 mt-1">Track costs, success rates, feature usage by admin</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-purple-400 mb-2">Entity Modifications Required:</h4>
                <div className="space-y-2 text-sm">
                  <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                    <code className="text-blue-400">EntryNotice</code>
                    <p className="text-gray-400 mt-1">Add: created_by_ai (boolean), ai_confidence_score (number), ai_session_id (string)</p>
                  </div>
                  <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                    <code className="text-blue-400">WorkOrder</code>
                    <p className="text-gray-400 mt-1">Add: created_by_ai (boolean), ai_suggested_contractor (string), ai_priority_reasoning (string)</p>
                  </div>
                  <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                    <code className="text-blue-400">Property</code>
                    <p className="text-gray-400 mt-1">Add: compliance_summary (object) - pre-computed by nightly cron to speed up AI queries</p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <p className="text-sm text-amber-400">
                  <strong>Migration Strategy:</strong> All entity changes are backward-compatible additions with default values. 
                  Existing records auto-populate created_by_ai=false. No data migration required. Zero downtime deployment.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Implementation Recommendations */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              Recommended Implementation Approach
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-4">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                <h4 className="font-semibold text-emerald-400 mb-3">Phase 1: Compliance Assistant (Week 1-2)</h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-500">✓</span>
                    <div>
                      <strong>Feature 1:</strong> Entry Notice Automation
                      <p className="text-gray-400 text-xs mt-1">
                        User pastes email/text → AI extracts structured data → Creates draft entry notice with validation → 
                        Admin reviews & approves → Finalizes record. Backend function: <code>extractEntryNoticeFromText</code>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-500">✓</span>
                    <div>
                      <strong>Feature 2:</strong> Compliance Risk Detection
                      <p className="text-gray-400 text-xs mt-1">
                        User asks "Check compliance for Property X" → AI queries PropertyEntryHistory, EntryNotices, Leases → 
                        Identifies 3-month gaps, Sunday entries without consent, missing validations → Presents findings with 
                        specific dates/references. Backend function: <code>analyzePropertyCompliance</code>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-emerald-500">✓</span>
                    <div>
                      <strong>UI:</strong> New "AI Assistant" page in admin menu
                      <p className="text-gray-400 text-xs mt-1">
                        Chat interface with conversation history, suggestions queue, usage stats. Mobile-optimized full-screen chat.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <h4 className="font-semibold text-blue-400 mb-3">Phase 2: Report Intelligence (Week 3-4)</h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <div className="flex items-start gap-2">
                    <span className="text-blue-500">○</span>
                    <div>
                      <strong>Feature 3:</strong> Inspection Report Summarization
                      <p className="text-gray-400 text-xs mt-1">
                        Contextual "Summarize with AI" button on inspection report page → AI extracts critical issues, 
                        safety concerns, cost estimates → Presents executive summary. Uses existing InvokeLLM integration.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-500">○</span>
                    <div>
                      <strong>Feature 4:</strong> Tenant Inquiry Templates
                      <p className="text-gray-400 text-xs mt-1">
                        Admin types inquiry context → AI generates 3 draft responses (formal, friendly, brief) → 
                        Admin selects & customizes. Simpler than full chatbot, more focused utility.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                <h4 className="font-semibold text-purple-400 mb-3">Phase 3: Scheduling Optimization (Week 5-6)</h4>
                <div className="space-y-2 text-sm text-gray-300">
                  <div className="flex items-start gap-2">
                    <span className="text-purple-500">○</span>
                    <div>
                      <strong>Feature 5:</strong> Maintenance Workflow Optimization
                      <p className="text-gray-400 text-xs mt-1">
                        AI analyzes open work orders, contractor ratings, availability, property urgency → Suggests optimal 
                        assignments & scheduling → Admin applies suggestions in bulk. Most complex feature, requires 
                        sophisticated backend function with constraint solving.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alternative Approaches */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-cyan-500" />
              Alternative Approaches
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              <h4 className="font-semibold text-cyan-400 mb-2">Option A: Multiple Specialized Agents (Recommended)</h4>
              <p className="text-sm text-gray-300 mb-2">
                Instead of one "do-everything" assistant, create focused agents:
              </p>
              <ul className="text-sm text-gray-400 ml-4 space-y-1">
                <li>• <code>compliance_assistant</code> - Entry notices & risk detection only</li>
                <li>• <code>inspection_analyst</code> - Report summarization & analysis only</li>
                <li>• <code>scheduling_optimizer</code> - Maintenance scheduling only</li>
              </ul>
              <p className="text-sm text-emerald-400 mt-2">
                <strong>Pros:</strong> Simpler prompts, faster responses, easier to debug, can evolve independently
              </p>
              <p className="text-sm text-red-400">
                <strong>Cons:</strong> Users need to choose which agent to use
              </p>
            </div>

            <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              <h4 className="font-semibold text-cyan-400 mb-2">Option B: Wizard-Based UI (Lower Risk)</h4>
              <p className="text-sm text-gray-300 mb-2">
                Replace conversational AI with structured wizards:
              </p>
              <ul className="text-sm text-gray-400 ml-4 space-y-1">
                <li>• "Create Entry Notice" wizard with AI-powered form pre-fill from pasted text</li>
                <li>• "Compliance Check" page with AI-generated report for selected property</li>
                <li>• "Schedule Optimizer" dashboard showing AI recommendations</li>
              </ul>
              <p className="text-sm text-emerald-400 mt-2">
                <strong>Pros:</strong> Predictable UX, easier to implement, lower LLM costs (single-shot vs conversation)
              </p>
              <p className="text-sm text-red-400">
                <strong>Cons:</strong> Less flexible, not conversational
              </p>
            </div>

            <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              <h4 className="font-semibold text-cyan-400 mb-2">Option C: Hybrid Approach (Best Balance)</h4>
              <p className="text-sm text-gray-300 mb-2">
                Combine agent chat with embedded AI features:
              </p>
              <ul className="text-sm text-gray-400 ml-4 space-y-1">
                <li>• General-purpose admin agent for Q&A and ad-hoc tasks</li>
                <li>• Dedicated "AI Extract" buttons on upload forms (entry notices, Form 18a)</li>
                <li>• "AI Analyze" action on property dashboard for compliance check</li>
                <li>• "AI Summarize" button on inspection reports</li>
              </ul>
              <p className="text-sm text-emerald-400 mt-2">
                <strong>Pros:</strong> Flexibility + predictable features, better discoverability
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Technical Architecture */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Code className="w-5 h-5 text-amber-500" />
              Proposed Technical Architecture
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-4 font-mono text-sm">
              <div className="p-4 bg-[#1a2128] rounded border border-[#2d3748]">
                <p className="text-emerald-400 mb-2">// Agent Configuration</p>
                <pre className="text-gray-300 whitespace-pre-wrap">
{`agents/admin_assistant.json
{
  "description": "AI assistant for property compliance and automation",
  "instructions": "Help admins with entry notices, compliance, and scheduling",
  "tool_configs": [
    { "entity_name": "EntryNotice", "allowed_operations": ["read", "create"] },
    { "entity_name": "Property", "allowed_operations": ["read"] },
    { "entity_name": "Lease", "allowed_operations": ["read"] },
    { "entity_name": "PropertyEntryHistory", "allowed_operations": ["read"] },
    { "entity_name": "WorkOrder", "allowed_operations": ["read", "create"] },
    { "entity_name": "Inspection", "allowed_operations": ["read"] },
    { "entity_name": "AIGeneratedSuggestion", "allowed_operations": ["create", "read"] }
  ],
  "backend_function_tools": [
    "extractEntryNoticeFromText",
    "analyzePropertyCompliance", 
    "summarizeInspection",
    "optimizeMaintenanceSchedule"
  ]
}`}
                </pre>
              </div>

              <div className="p-4 bg-[#1a2128] rounded border border-[#2d3748]">
                <p className="text-emerald-400 mb-2">// Core Backend Functions</p>
                <pre className="text-gray-300 whitespace-pre-wrap">
{`functions/extractEntryNoticeFromText.js
- Input: { text: string, property_id?: string }
- Uses InvokeLLM with structured JSON schema
- Validates extracted data against EntryNoticeValidationRule
- Returns: { entry_notice_draft, validation_warnings, confidence_score }

functions/analyzePropertyCompliance.js  
- Input: { property_id: string }
- Queries PropertyEntryHistory for last 90 days
- Checks 3-month gap rule violations
- Cross-refs with EntryNotices for missing validations
- Returns: { risks: [], warnings: [], last_entry_date, gap_violations: [] }

functions/summarizeInspection.js
- Input: { inspection_id: string }
- Fetches inspection.areas_data
- Uses InvokeLLM to generate executive summary
- Extracts critical issues with severity
- Returns: { summary, critical_issues: [], estimated_cost }`}
                </pre>
              </div>

              <div className="p-4 bg-[#1a2128] rounded border border-[#2d3748]">
                <p className="text-emerald-400 mb-2">// UI Components</p>
                <pre className="text-gray-300 whitespace-pre-wrap">
{`pages/AIAssistant.jsx - Main chat interface
components/ai/ChatInterface.jsx - Message display & input
components/ai/SuggestionQueue.jsx - Pending approvals list
components/ai/UsageMonitor.jsx - Token/cost dashboard
components/ai/AIExtractButton.jsx - Reusable "Extract with AI" button`}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Mitigation */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-500" />
              Risk Mitigation Strategies
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            <div className="grid md:grid-cols-2 gap-3">
              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <h4 className="font-medium text-white mb-1 text-sm">Hallucination Risk</h4>
                <p className="text-xs text-gray-400">
                  <strong className="text-emerald-400">Mitigation:</strong> Require admin approval for all creates/updates. 
                  Show data sources. Add "AI-generated" badges. Implement feedback loop to flag bad suggestions.
                </p>
              </div>

              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <h4 className="font-medium text-white mb-1 text-sm">Cost Overrun</h4>
                <p className="text-xs text-gray-400">
                  <strong className="text-emerald-400">Mitigation:</strong> Set daily message limits (50/admin). 
                  Display real-time token usage. Admin controls to pause assistant. Monthly budget alerts.
                </p>
              </div>

              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <h4 className="font-medium text-white mb-1 text-sm">Data Privacy</h4>
                <p className="text-xs text-gray-400">
                  <strong className="text-emerald-400">Mitigation:</strong> Agent instructions explicitly forbid sharing 
                  tenant PII outside system. Log all AI queries. Admin-only access with permission checks. No data sent to 
                  external services except OpenAI (already in use).
                </p>
              </div>

              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <h4 className="font-medium text-white mb-1 text-sm">Performance Degradation</h4>
                <p className="text-xs text-gray-400">
                  <strong className="text-emerald-400">Mitigation:</strong> Implement caching for compliance summaries. 
                  Use streaming responses for long-running queries. Set 30s timeout on AI calls. Show loading states.
                </p>
              </div>

              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <h4 className="font-medium text-white mb-1 text-sm">Incorrect Legal Advice</h4>
                <p className="text-xs text-gray-400">
                  <strong className="text-emerald-400">Mitigation:</strong> Agent instructions include disclaimer: 
                  "I provide technical assistance only, not legal advice. Consult qualified professionals for legal matters." 
                  All entry notices still go through existing validation engine.
                </p>
              </div>

              <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <h4 className="font-medium text-white mb-1 text-sm">Dependency on OpenAI</h4>
                <p className="text-xs text-gray-400">
                  <strong className="text-emerald-400">Mitigation:</strong> Graceful degradation - if API unavailable, 
                  show error and fallback to manual workflows. Core features (entry notices, inspections) still work without AI. 
                  Consider fallback to local LLM in future.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Research Findings */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              Research Findings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
              <h4 className="font-medium text-blue-400 mb-2">✓ Agent System Capabilities</h4>
              <p className="text-sm text-gray-400">
                Confirmed: Platform supports custom backend function tools. Can pass any function name that exists in 
                functions/ directory. Agent automatically calls functions based on conversation context. Supports parallel 
                tool execution. Has built-in web_search tool for general knowledge queries.
              </p>
            </div>

            <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
              <h4 className="font-medium text-blue-400 mb-2">✓ InvokeLLM Integration</h4>
              <p className="text-sm text-gray-400">
                Core.InvokeLLM supports response_json_schema for structured extraction. Perfect for parsing unstructured 
                text into entry notice fields. Can attach files via file_urls. Has add_context_from_internet for web research. 
                Already tested and working in system (Form 18a extraction uses it).
              </p>
            </div>

            <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
              <h4 className="font-medium text-blue-400 mb-2">⚠️ Email Connector Limitation</h4>
              <p className="text-sm text-gray-400">
                The platform currently provides: Google Calendar, Drive, Sheets, Docs, Slides, Slack, Notion, Salesforce, HubSpot, 
                LinkedIn. <strong className="text-red-400">Gmail/Outlook connectors NOT available</strong>. Email automation 
                requires custom webhook approach or manual paste workflow.
              </p>
            </div>

            <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
              <h4 className="font-medium text-blue-400 mb-2">✓ Existing Validation Infrastructure</h4>
              <p className="text-sm text-gray-400">
                EntryNoticeValidationRule entity + validateEntryNotice function already implement comprehensive RTRA compliance 
                checks. AI doesn't need to replicate legal logic - just extract data, let existing system validate. Huge win 
                for reliability.
              </p>
            </div>

            <div className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
              <h4 className="font-medium text-blue-400 mb-2">✓ Contractor Availability Data</h4>
              <p className="text-sm text-gray-400">
                Staff entity includes business_hours, availability_status, contractor_rating. This data exists and can be 
                used for scheduling optimization. However, real-time calendar availability not tracked - would need to infer 
                from scheduled work orders.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Final Recommendation */}
        <Card className="bg-[#151b23] border-emerald-500/30">
          <CardHeader className="border-b border-emerald-500/30 bg-emerald-500/5">
            <CardTitle className="text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Final Recommendation
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <h4 className="font-semibold text-emerald-400 mb-2">PROCEED with Phase 1 Implementation</h4>
                  <p className="text-gray-300 text-sm mb-3">
                    Build single <code className="text-emerald-400">compliance_assistant</code> agent focused on entry notice 
                    automation and compliance risk detection. This validates the AI approach with high-value, low-risk features.
                  </p>
                  
                  <div className="pl-4 border-l-2 border-emerald-500/30 space-y-2">
                    <p className="text-sm text-gray-400">
                      <strong className="text-white">Immediate Value:</strong> Saves admins 10-15 minutes per entry notice 
                      (manual data entry) and catches compliance violations before they happen.
                    </p>
                    
                    <p className="text-sm text-gray-400">
                      <strong className="text-white">Technical Feasibility:</strong> All required infrastructure exists. 
                      Leverages proven InvokeLLM integration. Uses existing validation system.
                    </p>
                    
                    <p className="text-sm text-gray-400">
                      <strong className="text-white">Scope Control:</strong> 2-week delivery. 3 backend functions, 1 agent config, 
                      2 UI components. Clear success criteria.
                    </p>
                    
                    <p className="text-sm text-gray-400">
                      <strong className="text-white">Risk Level:</strong> LOW - Human approval required, draft-based workflow, 
                      existing validation catches errors.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="text-2xl">⏸️</span>
                <div>
                  <h4 className="font-semibold text-amber-400 mb-2">DEFER Phases 2-3 Until Phase 1 Proven</h4>
                  <p className="text-gray-300 text-sm">
                    Report summarization, tenant responses, and scheduling optimization are valuable but add complexity. 
                    Validate AI assistant adoption and accuracy with Phase 1 before expanding scope.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg mt-6">
              <h4 className="font-semibold text-emerald-400 mb-2">Implementation Checklist (Phase 1)</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Create AIGeneratedSuggestion entity with approval workflow fields</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Build extractEntryNoticeFromText function with JSON schema validation</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Build analyzePropertyCompliance function querying multiple entities</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Configure compliance_assistant agent with entity and function tools</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Create AIAssistant page with chat interface using data.agents SDK</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Build SuggestionQueue component for approval workflow</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Add navigation link to Layout (admin-only)</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Implement usage tracking and cost monitoring</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Add unit tests for backend functions</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Update About page to version 4.0.0 with AI Assistant feature</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Questions for Stakeholders */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Questions for Stakeholders</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-2 text-sm">
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded">
              <p className="text-amber-400"><strong>Budget:</strong> What's the acceptable monthly OpenAI API cost? ($50? $200? $500?)</p>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded">
              <p className="text-amber-400"><strong>Scope:</strong> Is Phase 1 (compliance only) acceptable for initial release?</p>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded">
              <p className="text-amber-400"><strong>Access:</strong> Admin-only or also property managers/inspectors?</p>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded">
              <p className="text-amber-400"><strong>Timeline:</strong> Is 2-week delivery for Phase 1 acceptable?</p>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded">
              <p className="text-amber-400"><strong>Fallback:</strong> Should system function normally if AI is unavailable?</p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-8">
          <p>Technical Review Completed</p>
          <p className="mt-2">Ready for stakeholder decision on implementation approach</p>
        </div>
      </div>
    </div>
  );
}
