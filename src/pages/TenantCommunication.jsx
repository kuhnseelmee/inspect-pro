import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Mail, Sparkles, Building2, FileText } from 'lucide-react';
import TenantInquiryAssistant from '../components/ai/TenantInquiryAssistant';

export default function TenantCommunication() {
  const { user } = useAuth();
  const [selectedProperty, setSelectedProperty] = useState('');
  const [selectedLease, setSelectedLease] = useState('');

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const { data: leases = [] } = useQuery({
    queryKey: ['leases'],
    queryFn: () => dataClient.entities.Lease.list(),
    initialData: []
  });

  const filteredLeases = selectedProperty 
    ? leases.filter(l => l.property_id === selectedProperty)
    : leases;

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Tenant Communication</h1>
            <p className="text-gray-400 text-sm">AI-powered response templates for tenant inquiries</p>
          </div>
        </div>

        {/* Context Selection */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white text-sm">Context (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Property</Label>
                <Select
                  value={selectedProperty}
                  onValueChange={(value) => {
                    setSelectedProperty(value);
                    setSelectedLease('');
                  }}
                >
                  <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                    <SelectValue placeholder="Select property (optional)" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                    <SelectItem value={null} className="text-white">None</SelectItem>
                    {properties.map(prop => (
                      <SelectItem key={prop.id} value={prop.id} className="text-white">
                        {prop.address || prop.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-gray-300">Lease</Label>
                <Select
                  value={selectedLease}
                  onValueChange={setSelectedLease}
                  disabled={!selectedProperty}
                >
                  <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                    <SelectValue placeholder="Select lease (optional)" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                    <SelectItem value={null} className="text-white">None</SelectItem>
                    {filteredLeases.map(lease => (
                      <SelectItem key={lease.id} value={lease.id} className="text-white">
                        {lease.lease_number || `Lease ${lease.id.slice(0, 8)}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Providing property/lease context helps AI generate more accurate and specific responses
            </p>
          </CardContent>
        </Card>

        {/* AI Assistant */}
        <TenantInquiryAssistant 
          propertyId={selectedProperty || null}
          leaseId={selectedLease || null}
        />

        {/* Usage Tips */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              How to Use
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3 text-sm text-gray-400">
              <div className="flex items-start gap-2">
                <span className="text-purple-500">1.</span>
                <p>Paste the tenant's email or message text into the inquiry field</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-500">2.</span>
                <p>Select the inquiry type for better context (maintenance, rent, lease, etc.)</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-500">3.</span>
                <p>Optionally select the property and lease for specific context</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-500">4.</span>
                <p>Click "Generate Response Templates" to get three different styles</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-500">5.</span>
                <p>Review key points, legal considerations, and suggested actions</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-500">6.</span>
                <p>Choose your preferred template style and copy to clipboard</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-500">7.</span>
                <p><strong className="text-amber-400">Important:</strong> Always review and customize before sending to tenant</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}