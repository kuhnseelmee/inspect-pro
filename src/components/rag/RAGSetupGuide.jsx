import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Terminal, Database, Zap, CheckCircle2, AlertCircle } from 'lucide-react';

/**
 * Setup guide for RAG-Anything integration
 * Displays when RAG service is not configured
 */
export default function RAGSetupGuide() {
  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/30">
        <CardHeader className="border-b border-emerald-500/20">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-500" />
              RAG-Anything Setup Required
            </CardTitle>
            <Badge className="bg-emerald-600 text-white">Advanced AI</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <Alert className="bg-[#1a2128] border-amber-500/30">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <AlertDescription className="text-gray-300">
              RAG-Anything service is not configured. Complete the setup steps below to enable intelligent semantic search, 
              document Q&A, and multi-modal processing.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-blue-400" />
                Step 1: Deploy RAG-Anything Service
              </h3>
              <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4 space-y-2">
                <p className="text-sm text-gray-400">Clone the RAG-Anything repository:</p>
                <code className="block bg-[#0a0e14] p-2 rounded text-xs text-emerald-400">
                  git clone https://github.com/HKUDS/RAG-Anything.git
                </code>
                <p className="text-sm text-gray-400 mt-3">Deploy as a separate service (recommended options):</p>
                <ul className="text-xs text-gray-400 space-y-1 ml-4">
                  <li>• Docker container on cloud infrastructure (AWS, GCP, Azure)</li>
                  <li>• Deno Deploy as a separate function endpoint</li>
                  <li>• Self-hosted on dedicated server</li>
                  <li>• Managed RAG service provider</li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-400" />
                Step 2: Configure RAG Service API
              </h3>
              <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4 space-y-2">
                <p className="text-sm text-gray-400">Your RAG service should expose these endpoints:</p>
                <div className="space-y-2 text-xs">
                  <div className="bg-[#0a0e14] p-2 rounded">
                    <span className="text-emerald-400">POST</span> <span className="text-gray-300">/ingest</span>
                    <p className="text-gray-500 ml-4">Ingest document into RAG knowledge base</p>
                  </div>
                  <div className="bg-[#0a0e14] p-2 rounded">
                    <span className="text-blue-400">POST</span> <span className="text-gray-300">/search</span>
                    <p className="text-gray-500 ml-4">Semantic search across documents</p>
                  </div>
                  <div className="bg-[#0a0e14] p-2 rounded">
                    <span className="text-purple-400">POST</span> <span className="text-gray-300">/qna</span>
                    <p className="text-gray-500 ml-4">Q&A for specific document</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                Step 3: Set Environment Variables
              </h3>
              <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4 space-y-2">
                <p className="text-sm text-gray-400">Configure these secrets in your app settings:</p>
                <div className="space-y-2">
                  <div className="bg-[#0a0e14] p-3 rounded">
                    <p className="text-xs text-emerald-400 mb-1">RAG_SERVICE_URL</p>
                    <p className="text-xs text-gray-500">Your RAG service endpoint (e.g., https://rag.yourapp.com/api)</p>
                  </div>
                  <div className="bg-[#0a0e14] p-3 rounded">
                    <p className="text-xs text-emerald-400 mb-1">RAG_API_KEY</p>
                    <p className="text-xs text-gray-500">API key for authentication (optional if no auth required)</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Step 4: Test Integration
              </h3>
              <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
                <p className="text-sm text-gray-400">Once configured, you can:</p>
                <ul className="text-xs text-gray-400 space-y-1 ml-4 mt-2">
                  <li>✓ Process existing documents with RAG</li>
                  <li>✓ Use semantic search to find documents by meaning</li>
                  <li>✓ Ask natural language questions about documents</li>
                  <li>✓ View extracted tables, images, and equations</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}