import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table2, ImageIcon, Calculator, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Display multi-modal data extracted by RAG-Anything
 * Shows tables, images with descriptions, and equations
 */
export default function MultiModalDataDisplay({ extractedData }) {
  const [expandedTables, setExpandedTables] = useState(new Set());
  const [expandedImages, setExpandedImages] = useState(new Set());

  if (!extractedData || (!extractedData.tables?.length && !extractedData.images?.length && !extractedData.equations?.length)) {
    return null;
  }

  const toggleTable = (id) => {
    const newSet = new Set(expandedTables);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedTables(newSet);
  };

  const toggleImage = (id) => {
    const newSet = new Set(expandedImages);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedImages(newSet);
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-white flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-emerald-500" />
          Extracted Multi-Modal Content
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Tables */}
        {extractedData.tables?.length > 0 && (
          <div>
            <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
              <Table2 className="w-4 h-4 text-blue-400" />
              Tables ({extractedData.tables.length})
            </h4>
            <div className="space-y-3">
              {extractedData.tables.map((table, idx) => (
                <Card key={table.table_id || idx} className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                        {table.location || `Table ${idx + 1}`}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleTable(table.table_id || idx)}
                      >
                        {expandedTables.has(table.table_id || idx) ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    {table.summary && (
                      <p className="text-sm text-gray-400 mb-3">{table.summary}</p>
                    )}
                    {expandedTables.has(table.table_id || idx) && table.headers && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm border border-[#2d3748]">
                          <thead className="bg-[#0a0e14]">
                            <tr>
                              {table.headers.map((header, i) => (
                                <th key={i} className="p-2 text-left text-gray-300 border border-[#2d3748]">
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {table.rows?.map((row, i) => (
                              <tr key={i} className="border-b border-[#2d3748]">
                                {Array.isArray(row) ? row.map((cell, j) => (
                                  <td key={j} className="p-2 text-gray-400 border border-[#2d3748]">
                                    {cell}
                                  </td>
                                )) : (
                                  <td className="p-2 text-gray-400">{JSON.stringify(row)}</td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Images */}
        {extractedData.images?.length > 0 && (
          <div>
            <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-purple-400" />
              Images ({extractedData.images.length})
            </h4>
            <div className="space-y-3">
              {extractedData.images.map((image, idx) => (
                <Card key={image.image_id || idx} className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="border-purple-500/30 text-purple-400">
                        {image.location || `Image ${idx + 1}`}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleImage(image.image_id || idx)}
                      >
                        {expandedImages.has(image.image_id || idx) ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    {image.caption && (
                      <p className="text-sm text-gray-300 mb-2 font-medium">{image.caption}</p>
                    )}
                    {expandedImages.has(image.image_id || idx) && (
                      <>
                        {image.description && (
                          <p className="text-sm text-gray-400 mb-3">{image.description}</p>
                        )}
                        {image.detected_objects?.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs text-gray-500">Detected:</span>
                            {image.detected_objects.map((obj, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-[#2d3748]">
                                {obj}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Equations */}
        {extractedData.equations?.length > 0 && (
          <div>
            <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-400" />
              Equations ({extractedData.equations.length})
            </h4>
            <div className="space-y-3">
              {extractedData.equations.map((eq, idx) => (
                <Card key={eq.equation_id || idx} className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <Badge variant="outline" className="border-amber-500/30 text-amber-400 mb-2">
                      {eq.location || `Equation ${idx + 1}`}
                    </Badge>
                    {eq.latex && (
                      <div className="bg-[#0a0e14] p-3 rounded border border-[#2d3748] mb-2">
                        <code className="text-sm text-gray-300">{eq.latex}</code>
                      </div>
                    )}
                    {eq.interpretation && (
                      <p className="text-sm text-gray-400">{eq.interpretation}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}