import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function CustomFieldEditor({ isOpen, onClose, customFields, onSave }) {
  const [fields, setFields] = useState(customFields || []);

  const addField = () => {
    setFields([...fields, {
      field_name: '',
      field_type: 'text',
      required: false,
      field_options: []
    }]);
  };

  const removeField = (index) => {
    setFields(fields.filter((_, idx) => idx !== index));
  };

  const updateField = (index, key, value) => {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], [key]: value };
    setFields(newFields);
  };

  const addOption = (fieldIndex) => {
    const newFields = [...fields];
    if (!newFields[fieldIndex].field_options) {
      newFields[fieldIndex].field_options = [];
    }
    newFields[fieldIndex].field_options.push('');
    setFields(newFields);
  };

  const updateOption = (fieldIndex, optionIndex, value) => {
    const newFields = [...fields];
    newFields[fieldIndex].field_options[optionIndex] = value;
    setFields(newFields);
  };

  const removeOption = (fieldIndex, optionIndex) => {
    const newFields = [...fields];
    newFields[fieldIndex].field_options = newFields[fieldIndex].field_options.filter((_, idx) => idx !== optionIndex);
    setFields(newFields);
  };

  const handleSave = () => {
    onSave(fields);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
        <DialogHeader>
          <DialogTitle className="text-white">Custom Fields</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {fields.map((field, fieldIndex) => (
            <Card key={fieldIndex} className="bg-[#1a2128] border-[#2d3748]">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-gray-400 text-xs">Field Name</Label>
                        <Input
                          value={field.field_name}
                          onChange={(e) => updateField(fieldIndex, 'field_name', e.target.value)}
                          placeholder="e.g. Brand, Model, Serial Number"
                          className="bg-[#0a0e14] border-[#2d3748] text-white mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Field Type</Label>
                        <Select
                          value={field.field_type}
                          onValueChange={(value) => updateField(fieldIndex, 'field_type', value)}
                        >
                          <SelectTrigger className="bg-[#0a0e14] border-[#2d3748] text-white mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="number">Number</SelectItem>
                            <SelectItem value="dropdown">Dropdown</SelectItem>
                            <SelectItem value="checkbox">Checkbox</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {field.field_type === 'dropdown' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-gray-400 text-xs">Dropdown Options</Label>
                          <Button
                            type="button"
                            onClick={() => addOption(fieldIndex)}
                            size="sm"
                            variant="outline"
                            className="border-[#2d3748] text-gray-300 h-6 text-xs"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Add Option
                          </Button>
                        </div>
                        <div className="space-y-1">
                          {field.field_options?.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex items-center gap-2">
                              <Input
                                value={option}
                                onChange={(e) => updateOption(fieldIndex, optionIndex, e.target.value)}
                                placeholder="Option value"
                                className="bg-[#0a0e14] border-[#2d3748] text-white text-sm"
                              />
                              <Button
                                type="button"
                                onClick={() => removeOption(fieldIndex, optionIndex)}
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-500"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <label className="flex items-center gap-2 text-xs text-gray-400">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(fieldIndex, 'required', e.target.checked)}
                        className="rounded"
                      />
                      Required Field
                    </label>
                  </div>

                  <Button
                    type="button"
                    onClick={() => removeField(fieldIndex)}
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button
            type="button"
            onClick={addField}
            variant="outline"
            className="w-full border-emerald-500/30 text-emerald-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Custom Field
          </Button>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button
            onClick={onClose}
            variant="outline"
            className="border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            Save Fields
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}