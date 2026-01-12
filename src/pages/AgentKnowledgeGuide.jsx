import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Database,
  Bot,
  Link as LinkIcon,
  Shield,
  Search,
  Activity,
  CheckCircle2,
  AlertCircle,
  FileText,
  Settings,
  TrendingUp,
  Zap,
  ChevronRight,
  ChevronDown
} from 'lucide-react';

export default function AgentKnowledgeGuide() {
  const [expandedSections, setExpandedSections] = useState({
    overview: true,
    sources: false,
    bindings: false,
    search: false,
    health: false,
    workflow: false,
    advanced: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link to={createPageUrl('AgentKnowledgeManagement')}>
          <Button variant="ghost" className="text-gray-400 hover:text-white mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Agent Knowledge
          </Button>
        </Link>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Bot className="w-12 h-12 text-emerald-500" />
            <h1 className="text-4xl font-bold text-white">Agent Knowledge Management</h1>
          </div>
          <p className="text-xl text-gray-400">Complete User Guide</p>
          <Badge className="bg-emerald-500/20 text-emerald-500 mt-4">
            OpenAI-Powered Semantic Search
          </Badge>
        </div>

        <Card className="bg-gradient-to-br from-emerald-500/10 to-blue-500/10 border-emerald-500/30">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Zap className="w-8 h-8 text-emerald-500 shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">What is Agent Knowledge Management?</h3>
                <p className="text-gray-300">
                  This system allows you to curate specific knowledge sources for AI agents, control what documents 
                  they can access, and enable powerful semantic search capabilities. It uses OpenAI embeddings 
                  (1536-dimension vectors) for production-grade semantic matching and intelligent information retrieval.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <GuideSection
          id="overview"
          icon={Database}
          title="System Overview"
          color="text-emerald-500"
          expanded={expandedSections.overview}
          onToggle={() => toggleSection('overview')}
        >
          <div className="space-y-4 text-gray-300">
            <p>The Agent Knowledge Management system consists of three core components:</p>
            
            <div className="grid gap-4">
              <div className="bg-[#1a2128] p-4 rounded-lg border border-[#2d3748]">
                <div className="flex items-center gap-2 mb-2">
                  <Database className="w-5 h-5 text-emerald-500" />
                  <h4 className="font-semibold text-white">Knowledge Sources</h4>
                </div>
                <p className="text-sm text-gray-400">
                  Curated collections of documents organized by purpose, with granular access controls 
                  and automatic quality monitoring.
                </p>
              </div>

              <div className="bg-[#1a2128] p-4 rounded-lg border border-[#2d3748]">
                <div className="flex items-center gap-2 mb-2">
                  <LinkIcon className="w-5 h-5 text-blue-500" />
                  <h4 className="font-semibold text-white">Agent RAG Bindings</h4>
                </div>
                <p className="text-sm text-gray-400">
                  Links between AI agents and knowledge sources, with priority settings and query configurations 
                  that control how agents access information.
                </p>
              </div>

              <div className="bg-[#1a2128] p-4 rounded-lg border border-[#2d3748]">
                <div className="flex items-center gap-2 mb-2">
                  <Search className="w-5 h-5 text-purple-500" />
                  <h4 className="font-semibold text-white">Semantic Search</h4>
                </div>
                <p className="text-sm text-gray-400">
                  OpenAI-powered vector search using cosine similarity for finding relevant information 
                  within authorized knowledge sources based on meaning, not just keywords.
                </p>
              </div>
            </div>
          </div>
        </GuideSection>

        <GuideSection
          id="sources"
          icon={Database}
          title="Creating Knowledge Sources"
          color="text-emerald-500"
          expanded={expandedSections.sources}
          onToggle={() => toggleSection('sources')}
        >
          <div className="space-y-4 text-gray-300">
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-400 mb-1">Important</p>
                  <p className="text-sm text-gray-300">
                    Knowledge sources require documents with embeddings. Upload documents and process them 
                    with RAG before adding to knowledge sources for semantic search to work properly.
                  </p>
                </div>
              </div>
            </div>

            <h4 className="font-semibold text-white">Step-by-Step Guide:</h4>
            
            <div className="space-y-3">
              <StepCard number={1} title="Navigate to Agent Knowledge">
                Go to <strong>AI & Automation</strong> → <strong>Agent Knowledge</strong> in the sidebar
              </StepCard>

              <StepCard number={2} title="Click 'New Source'">
                Click the green <strong>New Source</strong> button in the top right
              </StepCard>

              <StepCard number={3} title="Configure Basic Settings">
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li><strong>Source Name:</strong> Descriptive name (e.g., "NDIS Compliance Documents")</li>
                  <li><strong>Description:</strong> What this source contains and its purpose</li>
                  <li><strong>Source Type:</strong> Choose "document_collection" (most common)</li>
                  <li><strong>Status:</strong> Toggle active/inactive</li>
                </ul>
              </StepCard>

              <StepCard number={4} title="Set Access Control">
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-white">Choose who can access this knowledge:</p>
                  <div className="grid gap-2">
                    <AccessLevel level="public" description="Anyone can query this source" />
                    <AccessLevel level="authenticated" description="Only logged-in users" />
                    <AccessLevel level="admin_only" description="Restricted to administrators" />
                    <AccessLevel level="custom" description="Define specific user permissions" />
                  </div>
                </div>
              </StepCard>

              <StepCard number={5} title="Add Documents">
                <p className="text-sm mb-2">Select documents to include in this knowledge source:</p>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                  <li>Browse available documents in the dialog</li>
                  <li>Documents with embeddings show a green checkmark</li>
                  <li>Filter by document type for easier selection</li>
                  <li>Select multiple documents at once</li>
                </ul>
              </StepCard>

              <StepCard number={6} title="Optional: Document Filters">
                <p className="text-sm mb-2">Set automatic filters to include documents dynamically:</p>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                  <li><strong>Document Types:</strong> Only include specific types (e.g., only contracts)</li>
                  <li><strong>Tags:</strong> Include documents with certain tags</li>
                  <li><strong>Minimum Confidence:</strong> Only high-quality AI-analyzed documents</li>
                  <li><strong>Entity Types:</strong> Documents related to specific entities</li>
                </ul>
              </StepCard>

              <StepCard number={7} title="Save the Knowledge Source">
                Click <strong>Create Source</strong> to save your configuration
              </StepCard>
            </div>
          </div>
        </GuideSection>

        <GuideSection
          id="bindings"
          icon={LinkIcon}
          title="Creating Agent Bindings"
          color="text-blue-500"
          expanded={expandedSections.bindings}
          onToggle={() => toggleSection('bindings')}
        >
          <div className="space-y-4 text-gray-300">
            <p>
              Agent bindings connect AI agents to specific knowledge sources, allowing you to control 
              what information each agent can access and how they query it.
            </p>

            <div className="space-y-3">
              <StepCard number={1} title="Go to Bindings Tab">
                Click the <strong>Agent Bindings</strong> tab in Agent Knowledge Management
              </StepCard>

              <StepCard number={2} title="Click 'New Binding'">
                Click the blue <strong>New Binding</strong> button
              </StepCard>

              <StepCard number={3} title="Select Agent and Source">
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li><strong>Agent Name:</strong> Which AI agent this binding is for</li>
                  <li><strong>Knowledge Source:</strong> Select from your created knowledge sources</li>
                  <li><strong>Binding Type:</strong> full_access, read_only, or query_only</li>
                </ul>
              </StepCard>

              <StepCard number={4} title="Set Priority">
                <p className="text-sm mb-2">
                  Priority determines which source is queried first when multiple sources are bound:
                </p>
                <div className="bg-[#1a2128] p-3 rounded border border-[#2d3748]">
                  <div className="space-y-1 text-sm text-gray-400">
                    <p><strong className="text-emerald-400">Priority 100:</strong> Critical source (queried first)</p>
                    <p><strong className="text-blue-400">Priority 50:</strong> Standard priority</p>
                    <p><strong className="text-gray-400">Priority 10:</strong> Low priority fallback</p>
                  </div>
                </div>
              </StepCard>

              <StepCard number={5} title="Configure Query Settings">
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li><strong>Max Results:</strong> Maximum documents to return (default: 10)</li>
                  <li><strong>Min Similarity:</strong> Minimum relevance score 0-1 (default: 0.5)</li>
                  <li><strong>Include Metadata:</strong> Whether to return document metadata</li>
                </ul>
              </StepCard>

              <StepCard number={6} title="Save the Binding">
                Click <strong>Create Binding</strong> and the agent can now access this knowledge source
              </StepCard>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mt-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-blue-400 mb-1">Best Practice</p>
                  <p className="text-sm text-gray-300">
                    Use multiple knowledge sources with different priority levels for specialized vs general 
                    knowledge. High-priority sources for critical compliance docs, lower priority for general reference.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </GuideSection>

        <GuideSection
          id="search"
          icon={Search}
          title="Using Semantic Search"
          color="text-purple-500"
          expanded={expandedSections.search}
          onToggle={() => toggleSection('search')}
        >
          <div className="space-y-4 text-gray-300">
            <p>
              Semantic search uses OpenAI embeddings to find documents based on meaning, not just keyword matches. 
              It understands context and can find relevant information even when different words are used.
            </p>

            <div className="bg-[#1a2128] p-4 rounded-lg border border-purple-500/30">
              <h4 className="font-semibold text-white mb-3">How It Works</h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-purple-400">1</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Document Processing</p>
                    <p className="text-gray-400">
                      Documents are split into chunks (max 1000 chars) at sentence boundaries
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-purple-400">2</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Embedding Generation</p>
                    <p className="text-gray-400">
                      Each chunk converted to a 1536-dimension vector using OpenAI text-embedding-3-small
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-purple-400">3</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Cosine Similarity Search</p>
                    <p className="text-gray-400">
                      Your query is embedded and compared to all chunks using cosine similarity for ranking
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-purple-400">4</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">Access Control Filtering</p>
                    <p className="text-gray-400">
                      Results filtered to only documents in bound knowledge sources with proper access levels
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-white">Example Queries</h4>
              <div className="space-y-2">
                <QueryExample
                  query="What are the participant's emergency contact procedures?"
                  result="Finds relevant sections across all NDIS documents about emergency protocols"
                />
                <QueryExample
                  query="Show me documents about wheelchair accessibility requirements"
                  result="Returns documents discussing accessibility even if they don't contain exact phrase"
                />
                <QueryExample
                  query="What are the payment terms in service agreements?"
                  result="Extracts financial and payment information from contracts and agreements"
                />
              </div>
            </div>
          </div>
        </GuideSection>

        <GuideSection
          id="health"
          icon={Activity}
          title="Health Monitoring"
          color="text-emerald-500"
          expanded={expandedSections.health}
          onToggle={() => toggleSection('health')}
        >
          <div className="space-y-4 text-gray-300">
            <p>
              The Health Monitor automatically scans knowledge sources and identifies quality issues, 
              missing embeddings, expired documents, and content gaps.
            </p>

            <div className="grid gap-3">
              <HealthCheck
                severity="critical"
                title="Expired Documents"
                description="Documents past their expiry date"
                penalty="30 points"
              />
              <HealthCheck
                severity="high"
                title="Missing Embeddings"
                description="Documents without vector embeddings for search"
                penalty="20 points"
              />
              <HealthCheck
                severity="medium"
                title="Low Quality Analysis"
                description="AI analysis with confidence below 60%"
                penalty="15 points"
              />
              <HealthCheck
                severity="medium"
                title="Expiring Soon"
                description="Documents expiring within 30 days"
                penalty="10 points"
              />
              <HealthCheck
                severity="low"
                title="Outdated Content"
                description="No updates in 6+ months"
                penalty="5 points"
              />
            </div>

            <div className="bg-[#1a2128] p-4 rounded-lg border border-emerald-500/30">
              <h4 className="font-semibold text-white mb-2">Automated Actions</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-400">
                <li>Critical issues automatically create admin tasks</li>
                <li>Health scores update in real-time as issues are resolved</li>
                <li>AI suggests similar documents to improve source coverage</li>
                <li>Usage pattern analysis recommends relevant additions</li>
              </ul>
            </div>
          </div>
        </GuideSection>

        <GuideSection
          id="workflow"
          icon={Zap}
          title="Complete Workflow Example"
          color="text-purple-500"
          expanded={expandedSections.workflow}
          onToggle={() => toggleSection('workflow')}
        >
          <div className="space-y-4 text-gray-300">
            <p className="font-medium text-white">Scenario: Creating a compliance knowledge base for your AI assistant</p>

            <div className="space-y-3">
              <WorkflowStep
                step={1}
                title="Upload Compliance Documents"
                actions={[
                  'Navigate to Documents page',
                  'Upload NDIS policies, safety procedures, legal documents',
                  'Enable AI analysis during upload'
                ]}
              />

              <WorkflowStep
                step={2}
                title="Process Documents with RAG"
                actions={[
                  'Click RAG Process button on each document',
                  'System generates embeddings automatically',
                  'Wait for processing to complete (green checkmark)'
                ]}
              />

              <WorkflowStep
                step={3}
                title="Create Knowledge Source"
                actions={[
                  'Go to Agent Knowledge Management',
                  'Create source named "NDIS Compliance Knowledge"',
                  'Set access level to "admin_only"',
                  'Add all processed compliance documents',
                  'Set filters: document_types = ["policy", "compliance"]'
                ]}
              />

              <WorkflowStep
                step={4}
                title="Create Agent Binding"
                actions={[
                  'Switch to Agent Bindings tab',
                  'Create binding for your AI agent',
                  'Link to "NDIS Compliance Knowledge" source',
                  'Set priority to 100 (highest)',
                  'Configure max_results: 5, min_similarity: 0.7'
                ]}
              />

              <WorkflowStep
                step={5}
                title="Use Semantic Search"
                actions={[
                  'Agent can now query this knowledge source',
                  'Semantic search returns most relevant chunks',
                  'Access control enforced automatically'
                ]}
              />
            </div>
          </div>
        </GuideSection>

        <GuideSection
          id="advanced"
          icon={Settings}
          title="Advanced Features"
          color="text-amber-500"
          expanded={expandedSections.advanced}
          onToggle={() => toggleSection('advanced')}
        >
          <div className="space-y-4 text-gray-300">
            <AdvancedFeature
              title="Priority-Based Multi-Source Querying"
              description="When an agent has multiple knowledge sources bound, queries are executed in priority order. Higher priority sources are searched first, and results are merged based on relevance scores."
              icon={TrendingUp}
            />

            <AdvancedFeature
              title="Dynamic Document Filters"
              description="Knowledge sources can automatically include new documents matching filter criteria. Add document type filters, tag filters, or confidence thresholds to keep sources up-to-date without manual management."
              icon={Database}
            />

            <AdvancedFeature
              title="Usage Analytics"
              description="Track how often each knowledge source and binding is queried. View total queries, last accessed timestamps, and average results returned to optimize your knowledge architecture."
              icon={Activity}
            />

            <AdvancedFeature
              title="Chunk-Level Matching"
              description="Semantic search returns the most relevant passage (chunk) from each document, not just the entire document. This provides precise answers and reduces noise in search results."
              icon={FileText}
            />

            <AdvancedFeature
              title="Access Control Enforcement"
              description="Even if a document is in a knowledge source, users can only access it if they have the proper permissions. Public documents are accessible to all, admin-only requires admin role."
              icon={Shield}
            />

            <AdvancedFeature
              title="Gap Analysis"
              description="AI analyzes query patterns and suggests documents to add to knowledge sources. Identifies missing topics based on what users are asking about versus what documents contain."
              icon={Search}
            />
          </div>
        </GuideSection>

        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Zap className="w-8 h-8 text-purple-500 shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Technical Specifications</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-purple-400 font-medium mb-1">Embedding Model</p>
                    <p className="text-gray-400">OpenAI text-embedding-3-small</p>
                  </div>
                  <div>
                    <p className="text-purple-400 font-medium mb-1">Vector Dimensions</p>
                    <p className="text-gray-400">1536 dimensions</p>
                  </div>
                  <div>
                    <p className="text-purple-400 font-medium mb-1">Similarity Metric</p>
                    <p className="text-gray-400">Cosine similarity</p>
                  </div>
                  <div>
                    <p className="text-purple-400 font-medium mb-1">Chunk Size</p>
                    <p className="text-gray-400">Max 1000 characters</p>
                  </div>
                  <div>
                    <p className="text-purple-400 font-medium mb-1">Chunking Strategy</p>
                    <p className="text-gray-400">Sentence boundary detection</p>
                  </div>
                  <div>
                    <p className="text-purple-400 font-medium mb-1">Default Min Similarity</p>
                    <p className="text-gray-400">0.5 (50% relevance)</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Common Issues & Solutions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <Troubleshooting
              issue="No search results returned"
              solutions={[
                'Verify documents have embeddings (green checkmark)',
                'Check agent has active binding to knowledge source',
                'Lower min_similarity threshold (try 0.3)',
                'Ensure access level allows user to view documents'
              ]}
            />

            <Troubleshooting
              issue="Low relevance scores"
              solutions={[
                'Increase chunk size for more context',
                'Re-process documents with updated AI analysis',
                'Add more documents to knowledge source for better coverage',
                'Refine query to be more specific'
              ]}
            />

            <Troubleshooting
              issue="Agent accessing wrong documents"
              solutions={[
                'Review binding priorities (higher number = queried first)',
                'Check document filters in knowledge source',
                'Verify access levels are correctly configured',
                'Create separate knowledge sources for different topics'
              ]}
            />
          </CardContent>
        </Card>

        <div className="text-center py-6">
          <Link to={createPageUrl('AgentKnowledgeManagement')}>
            <Button className="bg-emerald-500 hover:bg-emerald-600">
              <Database className="w-4 h-4 mr-2" />
              Go to Agent Knowledge Management
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function GuideSection({ id, icon: Icon, title, color, expanded, onToggle, children }) {
  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader 
        className="border-b border-[#2d3748] cursor-pointer hover:bg-[#1a2128] transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Icon className={`w-5 h-5 ${color}`} />
            {title}
          </CardTitle>
          {expanded ? (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronRight className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="p-6">
          {children}
        </CardContent>
      )}
    </Card>
  );
}

function StepCard({ number, title, children }) {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
        <span className="text-sm font-bold text-emerald-400">{number}</span>
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-white mb-2">{title}</h4>
        <div className="text-sm text-gray-400">{children}</div>
      </div>
    </div>
  );
}

function AccessLevel({ level, description }) {
  const colors = {
    public: 'border-green-500/30 bg-green-500/10',
    authenticated: 'border-blue-500/30 bg-blue-500/10',
    admin_only: 'border-red-500/30 bg-red-500/10',
    custom: 'border-purple-500/30 bg-purple-500/10'
  };

  return (
    <div className={`p-2 rounded border ${colors[level]}`}>
      <span className="font-medium text-white">{level}:</span> {description}
    </div>
  );
}

function QueryExample({ query, result }) {
  return (
    <div className="bg-[#1a2128] p-3 rounded-lg border border-[#2d3748]">
      <div className="flex items-start gap-2 mb-2">
        <Search className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
        <p className="text-white text-sm font-medium">"{query}"</p>
      </div>
      <p className="text-xs text-gray-400 ml-6">{result}</p>
    </div>
  );
}

function HealthCheck({ severity, title, description, penalty }) {
  const severityColors = {
    critical: { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400' },
    high: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400' },
    medium: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' },
    low: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' }
  };

  const colors = severityColors[severity];

  return (
    <div className={`p-3 rounded-lg border ${colors.border} ${colors.bg}`}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Badge className={colors.text}>{severity.toUpperCase()}</Badge>
          <h4 className="font-semibold text-white text-sm">{title}</h4>
        </div>
        <span className={`text-xs ${colors.text} font-mono`}>-{penalty}</span>
      </div>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  );
}

function WorkflowStep({ step, title, actions }) {
  return (
    <div className="bg-[#1a2128] p-4 rounded-lg border border-[#2d3748]">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
          <span className="text-sm font-bold text-purple-400">{step}</span>
        </div>
        <h4 className="font-semibold text-white">{title}</h4>
      </div>
      <ul className="list-disc list-inside space-y-1 text-sm text-gray-400 ml-11">
        {actions.map((action, idx) => (
          <li key={idx}>{action}</li>
        ))}
      </ul>
    </div>
  );
}

function AdvancedFeature({ title, description, icon: Icon }) {
  return (
    <div className="bg-[#1a2128] p-4 rounded-lg border border-[#2d3748]">
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-white mb-1">{title}</h4>
          <p className="text-sm text-gray-400">{description}</p>
        </div>
      </div>
    </div>
  );
}

function Troubleshooting({ issue, solutions }) {
  return (
    <div>
      <div className="flex items-start gap-2 mb-2">
        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <h4 className="font-semibold text-white">{issue}</h4>
      </div>
      <ul className="list-disc list-inside space-y-1 text-sm text-gray-400 ml-7">
        {solutions.map((solution, idx) => (
          <li key={idx}>{solution}</li>
        ))}
      </ul>
    </div>
  );
}