import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, Loader2, CheckCircle2, AlertTriangle, XCircle, Download, Info } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function ParticipantCSVUpload({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadResults, setUploadResults] = useState(null);

  const uploadMutation = useMutation({
    mutationFn: async (csvContent) => {
      const result = await dataClient.functions.invoke('uploadParticipants', {
        csv_data: csvContent
      });
      return result.data;
    },
    onSuccess: (data) => {
      setUploadResults(data.results);
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      if (data.results.failed === 0) {
        toast.success(`Successfully imported ${data.results.successful} participants`);
      } else {
        toast.warning(`Imported ${data.results.successful} participants with ${data.results.failed} failures`);
      }
    },
    onError: (error) => {
      toast.error('Upload failed: ' + error.message);
    }
  });

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please select a CSV file');
      return;
    }

    setSelectedFile(file);
    setUploadResults(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const csvContent = e.target.result;
      uploadMutation.mutate(csvContent);
    };
    reader.readAsText(selectedFile);
  };

  const downloadTemplate = () => {
    const template = `first_name,last_name,preferred_name,shiftcare_id,ndis_number,funding_type,property_id,managed_by
John,Doe,Johnny,SC123,123456789,Plan Managed,,
Jane,Smith,,SC124,987654321,NDIA Managed,,`;
    
    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'participant_import_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleClose = () => {
    setSelectedFile(null);
    setUploadResults(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-500" />
            Bulk Import Participants
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Instructions */}
          <Card className="bg-blue-500/10 border-blue-500/30">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div className="space-y-2 text-sm">
                  <p className="text-blue-300 font-medium">CSV Format Requirements:</p>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    <li>Required columns: <code className="text-blue-400">first_name</code>, <code className="text-blue-400">last_name</code></li>
                    <li>Optional columns: preferred_name, shiftcare_id, ndis_number, funding_type, property_id, managed_by</li>
                    <li>Valid funding types: "NDIA Managed", "Plan Managed", "Self Managed"</li>
                    <li>Duplicates (by NDIS number or ShiftCare ID) will be skipped</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Template Download */}
          <div className="flex justify-center">
            <Button
              onClick={downloadTemplate}
              variant="outline"
              className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
            >
              <Download className="w-4 h-4 mr-2" />
              Download CSV Template
            </Button>
          </div>

          {/* File Upload */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardContent className="p-6">
              <label className="block">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={uploadMutation.isPending}
                />
                <div className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all border-[#2d3748] hover:border-emerald-500/30 hover:bg-emerald-500/5">
                  <Upload className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                  {selectedFile ? (
                    <div>
                      <p className="text-white font-medium">{selectedFile.name}</p>
                      <p className="text-sm text-gray-500">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  ) : (
                    <p className="text-gray-400">Click to select CSV file</p>
                  )}
                </div>
              </label>

              {selectedFile && !uploadResults && (
                <div className="mt-4 flex justify-end gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedFile(null)}
                    disabled={uploadMutation.isPending}
                    className="border-[#2d3748] text-gray-300"
                  >
                    Clear
                  </Button>
                  <Button
                    onClick={handleUpload}
                    disabled={uploadMutation.isPending}
                    className="bg-emerald-500 hover:bg-emerald-600"
                  >
                    {uploadMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload & Import
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results */}
          <AnimatePresence>
            {uploadResults && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {/* Summary */}
                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-white mb-4">Import Summary</h3>
                    <div className="grid grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-400">{uploadResults.total}</div>
                        <div className="text-xs text-gray-500">Total Rows</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-emerald-400">{uploadResults.successful}</div>
                        <div className="text-xs text-gray-500">Successful</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-amber-400">{uploadResults.skipped}</div>
                        <div className="text-xs text-gray-500">Skipped</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-400">{uploadResults.failed}</div>
                        <div className="text-xs text-gray-500">Failed</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Details */}
                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-white mb-4">Import Details</h3>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {uploadResults.details.map((detail, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3 bg-[#0a0e14] rounded-lg"
                        >
                          {detail.status === 'success' && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          {detail.status === 'skipped' && (
                            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                          )}
                          {detail.status === 'failed' && (
                            <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                          )}
                          {detail.status === 'warning' && (
                            <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                                Row {detail.row}
                              </Badge>
                              {detail.name && (
                                <span className="text-sm text-white">{detail.name}</span>
                              )}
                            </div>
                            {detail.error && (
                              <p className="text-sm text-red-400">{detail.error}</p>
                            )}
                            {detail.reason && (
                              <p className="text-sm text-amber-400">{detail.reason}</p>
                            )}
                            {detail.message && (
                              <p className="text-sm text-blue-400">{detail.message}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-end">
                  <Button onClick={handleClose} className="bg-emerald-500 hover:bg-emerald-600">
                    Done
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}