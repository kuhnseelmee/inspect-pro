import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, FileText } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function DocumentExtractionDialog({ document, isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [extracting, setExtracting] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [selectedFields, setSelectedFields] = useState({});
  const [targetEntity, setTargetEntity] = useState(null);
  const aiExtractionEnabled = dataClient.isIntegrationAvailable('Core', 'ExtractDataFromUploadedFile');

  useEffect(() => {
    if (isOpen && document) {
      // Determine extraction schema based on document type and related entity
      if (document.related_entity_type === 'Property' || document.document_type === 'contract') {
        setTargetEntity({ type: 'Property', id: document.related_entity_id });
      } else if (document.related_entity_type === 'Staff' || document.document_type === 'contract') {
        setTargetEntity({ type: 'Staff', id: document.related_entity_id });
      }
    }
  }, [isOpen, document]);

  const { data: targetRecord } = useQuery({
    queryKey: [targetEntity?.type, targetEntity?.id],
    queryFn: async () => {
      if (targetEntity?.type === 'Property') {
        const props = await dataClient.entities.Property.list();
        return props.find(p => p.id === targetEntity.id);
      } else if (targetEntity?.type === 'Staff') {
        const staff = await dataClient.entities.Staff.list();
        return staff.find(s => s.id === targetEntity.id);
      }
      return null;
    },
    enabled: !!targetEntity,
  });

  const getExtractionSchema = () => {
    if (document.document_type === 'contract' || targetEntity?.type === 'Property') {
      return {
        type: 'object',
        properties: {
          property_name: { type: 'string', description: 'Property name or title' },
          address: { type: 'string', description: 'Full property address' },
          lease_start_date: { type: 'string', format: 'date', description: 'Lease start date' },
          lease_end_date: { type: 'string', format: 'date', description: 'Lease end date' },
          rent_amount: { type: 'number', description: 'Monthly rent amount' },
          bond_amount: { type: 'number', description: 'Security bond amount' },
          tenant_name: { type: 'string', description: 'Tenant full name' },
          tenant_email: { type: 'string', description: 'Tenant email' },
          tenant_phone: { type: 'string', description: 'Tenant phone number' },
          landlord_name: { type: 'string', description: 'Landlord or agent name' },
          landlord_contact: { type: 'string', description: 'Landlord contact information' },
          special_conditions: { type: 'array', items: { type: 'string' }, description: 'Special terms or conditions' },
          utilities_included: { type: 'array', items: { type: 'string' }, description: 'Utilities included in rent' },
          pets_allowed: { type: 'boolean', description: 'Whether pets are allowed' },
        },
      };
    } else if (targetEntity?.type === 'Staff') {
      return {
        type: 'object',
        properties: {
          staff_name: { type: 'string', description: 'Full name' },
          email: { type: 'string', description: 'Email address' },
          phone: { type: 'string', description: 'Phone number' },
          position: { type: 'string', description: 'Job position or title' },
          start_date: { type: 'string', format: 'date', description: 'Employment start date' },
          contract_type: { type: 'string', description: 'Type of employment contract' },
          hourly_rate: { type: 'number', description: 'Hourly rate if applicable' },
          annual_salary: { type: 'number', description: 'Annual salary if applicable' },
        },
      };
    }
    return null;
  };

  const handleExtract = async () => {
    if (!aiExtractionEnabled) {
      toast.error('AI extraction is not available locally yet.');
      return;
    }
    setExtracting(true);
    try {
      const schema = getExtractionSchema();
      if (!schema) {
        toast.error('Cannot determine extraction schema for this document');
        return;
      }

      const result = await dataClient.integrations.Core.ExtractDataFromUploadedFile({
        file_url: document.file_url,
        json_schema: schema,
      });

      if (result.status === 'error') {
        toast.error('Extraction failed: ' + result.details);
        return;
      }

      setExtractedData(result.output);
      
      // Pre-select all fields
      const initialSelection = {};
      Object.keys(result.output).forEach(key => {
        initialSelection[key] = true;
      });
      setSelectedFields(initialSelection);

      toast.success('Data extracted successfully');
    } catch (error) {
      toast.error('Failed to extract data: ' + error.message);
    } finally {
      setExtracting(false);
    }
  };

  const applyMutation = useMutation({
    mutationFn: async (data) => {
      if (targetEntity?.type === 'Property') {
        return await dataClient.entities.Property.update(targetEntity.id, data);
      } else if (targetEntity?.type === 'Staff') {
        return await dataClient.entities.Staff.update(targetEntity.id, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [targetEntity?.type] });
      toast.success('Data applied successfully');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to apply data: ' + error.message);
    },
  });

  const handleApply = () => {
    const dataToApply = {};
    Object.keys(selectedFields).forEach(key => {
      if (selectedFields[key] && extractedData[key]) {
        dataToApply[key] = extractedData[key];
      }
    });

    if (Object.keys(dataToApply).length === 0) {
      toast.error('No fields selected');
      return;
    }

    applyMutation.mutate(dataToApply);
  };

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="AI Data Extraction">
      <div className="space-y-4">
        {!aiExtractionEnabled && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            <p className="text-sm text-amber-200">
              AI extraction is not available locally yet.
            </p>
          </div>
        )}
        {/* Document Info */}
        <Card className="bg-[#1a2128] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-white">{document.title}</span>
            </div>
            <p className="text-xs text-gray-400">{document.file_name}</p>
            {targetRecord && (
              <div className="mt-2 pt-2 border-t border-[#2d3748]">
                <p className="text-xs text-gray-500">
                  Extracting data for: <span className="text-emerald-400">{targetEntity.type}</span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Extraction Status */}
        {!extractedData && !extracting && (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-purple-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">AI-Powered Data Extraction</h3>
            <p className="text-sm text-gray-400 mb-6">
              Extract structured data from this PDF and apply it to the linked entity
            </p>
            <Button
              onClick={handleExtract}
              className="bg-purple-500 hover:bg-purple-600"
              disabled={!aiExtractionEnabled}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Start Extraction
            </Button>
          </div>
        )}

        {extracting && (
          <div className="text-center py-8">
            <Loader2 className="w-12 h-12 text-purple-500 mx-auto mb-4 animate-spin" />
            <h3 className="text-lg font-semibold text-white mb-2">Analyzing Document...</h3>
            <p className="text-sm text-gray-400">This may take a few moments</p>
          </div>
        )}

        {/* Extracted Data */}
        {extractedData && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-500">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">Extraction Complete</span>
            </div>

            <Card className="bg-[#1a2128] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-sm text-white">Extracted Fields</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                {Object.entries(extractedData).map(([key, value]) => (
                  <div key={key} className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedFields[key] || false}
                      onChange={(e) => setSelectedFields({ ...selectedFields, [key]: e.target.checked })}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-300">
                          {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                        {targetRecord && targetRecord[key] && (
                          <Badge variant="outline" className="border-amber-500/30 text-amber-400 text-xs">
                            Will Update
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        {targetRecord && targetRecord[key] && (
                          <>
                            <span className="text-gray-500">{String(targetRecord[key])}</span>
                            <ArrowRight className="w-3 h-3 text-gray-600" />
                          </>
                        )}
                        <span className="text-emerald-400 font-medium">
                          {Array.isArray(value) ? value.join(', ') : String(value)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {Object.keys(extractedData).length === 0 && (
              <div className="text-center py-4">
                <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No data could be extracted from this document</p>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        {extractedData && Object.keys(extractedData).length > 0 && (
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2d3748]">
            <Button variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              disabled={applyMutation.isPending || Object.values(selectedFields).every(v => !v)}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {applyMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Apply Selected Fields
            </Button>
          </div>
        )}
      </div>
    </MobileDialog>
  );
}
