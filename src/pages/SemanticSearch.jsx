import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SemanticSearch from '../components/rag/SemanticSearch';
import ContextualSearch from '../components/rag/ContextualSearch';
import { Search, MessageSquare } from 'lucide-react';

export default function SemanticSearchPage() {
  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Tabs defaultValue="standard" className="space-y-4">
          <TabsList className="bg-[#151b23] border border-[#2d3748]">
            <TabsTrigger value="standard" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Standard Search
            </TabsTrigger>
            <TabsTrigger value="contextual" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Contextual Search
            </TabsTrigger>
          </TabsList>

          <TabsContent value="standard">
            <SemanticSearch />
          </TabsContent>

          <TabsContent value="contextual">
            <ContextualSearch />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}