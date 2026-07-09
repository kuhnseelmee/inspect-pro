import React, { useState, useCallback, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Loader2, 
  Search, 
  UserPlus, 
  RefreshCw, 
  CheckCircle2,
  AlertCircle,
  Mail,
  Briefcase,
  Phone
} from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';
import { toast } from 'sonner';

export default function StaffImportPreviewDialog({ isOpen, onClose, onImportComplete }) {
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [staffData, setStaffData] = useState(null);
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  const loadPreview = useCallback(async () => {
    setLoading(true);
    try {
      const { data: result } = await dataClient.functions.invoke('previewStaff');
      setStaffData(result);
      // Auto-select new staff (non-duplicates)
      const newStaffEmails = result.staff.filter(s => !s.isDuplicate).map(s => s.email);
      setSelectedEmails(new Set(newStaffEmails));
    } catch (error) {
      toast.error('Failed to load staff preview: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && !staffData) {
      loadPreview();
    }
  }, [isOpen, staffData, loadPreview]);

  const filteredStaff = staffData?.staff?.filter(member =>
    member.staff_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.position?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleSelectAll = () => {
    if (selectedEmails.size === filteredStaff.length) {
      setSelectedEmails(new Set());
    } else {
      setSelectedEmails(new Set(filteredStaff.map(s => s.email)));
    }
  };

  const handleToggle = (email) => {
    const newSelected = new Set(selectedEmails);
    if (newSelected.has(email)) {
      newSelected.delete(email);
    } else {
      newSelected.add(email);
    }
    setSelectedEmails(newSelected);
  };

  const handleImport = async () => {
    if (selectedEmails.size === 0) {
      toast.error('Please select at least one staff member');
      return;
    }

    setImporting(true);
    try {
      const { data: result } = await dataClient.functions.invoke('populateStaff', {
        selectedEmails: Array.from(selectedEmails)
      });
      
      toast.success(`Successfully imported: ${result.created} created, ${result.updated} updated`);
      onImportComplete();
      handleClose();
    } catch (error) {
      toast.error('Import failed: ' + error.message);
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setStaffData(null);
    setSelectedEmails(new Set());
    setSearchTerm('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Import Staff Preview</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : staffData ? (
          <div className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-3 gap-3">
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white">{staffData.total}</div>
                  <div className="text-xs text-gray-400">Total Available</div>
                </CardContent>
              </Card>
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-emerald-500">{staffData.new}</div>
                  <div className="text-xs text-gray-400">New Staff</div>
                </CardContent>
              </Card>
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-500">{staffData.existing}</div>
                  <div className="text-xs text-gray-400">Will Update</div>
                </CardContent>
              </Card>
            </div>

            {/* Search & Select All */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search staff..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
              <Button
                onClick={handleSelectAll}
                variant="outline"
                className="border-[#2d3748] text-gray-300"
              >
                {selectedEmails.size === filteredStaff.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>

            {/* Staff List */}
            <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
              {filteredStaff.map((member) => (
                <Card 
                  key={member.email} 
                  className={`bg-[#1a2128] border-[#2d3748] cursor-pointer hover:border-emerald-500/30 transition-all ${
                    selectedEmails.has(member.email) ? 'border-emerald-500/50' : ''
                  }`}
                  onClick={() => handleToggle(member.email)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedEmails.has(member.email)}
                        onCheckedChange={() => handleToggle(member.email)}
                        className="mt-1 border-[#2d3748]"
                      />
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-white">{member.staff_name}</h4>
                          {member.isDuplicate ? (
                            <Badge className="bg-blue-500/20 text-blue-500 text-xs">
                              <RefreshCw className="w-3 h-3 mr-1" />
                              Will Update
                            </Badge>
                          ) : (
                            <Badge className="bg-emerald-500/20 text-emerald-500 text-xs">
                              <UserPlus className="w-3 h-3 mr-1" />
                              New
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                          {member.email && (
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{member.email}</span>
                            </div>
                          )}
                          {member.position && (
                            <div className="flex items-center gap-1">
                              <Briefcase className="w-3 h-3" />
                              <span>{member.position}</span>
                            </div>
                          )}
                          {member.mobile_phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              <span>{member.mobile_phone}</span>
                            </div>
                          )}
                          {member.status && (
                            <div className="flex items-center gap-1">
                              <span className="text-gray-600">Status:</span>
                              <span className="capitalize">{member.status}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Selection Summary */}
            <div className="flex items-center justify-between p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="text-sm text-gray-400">
                <span className="text-white font-semibold">{selectedEmails.size}</span> staff selected
              </div>
              {selectedEmails.size > 0 && (
                <div className="text-xs text-gray-500">
                  {filteredStaff.filter(s => selectedEmails.has(s.email) && !s.isDuplicate).length} new,{' '}
                  {filteredStaff.filter(s => selectedEmails.has(s.email) && s.isDuplicate).length} updates
                </div>
              )}
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button
            onClick={handleClose}
            variant="outline"
            className="border-[#2d3748] text-gray-300"
            disabled={importing}
          >
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={selectedEmails.size === 0 || importing}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {importing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Import {selectedEmails.size} Staff
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
