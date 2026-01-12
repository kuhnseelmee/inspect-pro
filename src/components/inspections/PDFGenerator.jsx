import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FileDown, Loader2, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

// Image compression utility
async function compressImage(url, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onerror = () => {
      console.error('Failed to load image:', url);
      resolve(null);
    };
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    
    img.src = url;
  });
}

// Load photos in batches to avoid memory issues
async function loadPhotosInBatches(areasData, onProgress) {
  const allPhotos = [];
  let totalPhotos = 0;
  let loadedPhotos = 0;
  
  // Count total photos
  areasData.forEach(area => {
    area.items?.forEach(item => {
      if (item.photos?.length) {
        totalPhotos += item.photos.length;
      }
    });
  });
  
  if (totalPhotos === 0) return [];
  
  onProgress({ stage: 'photos', current: 0, total: totalPhotos });
  
  // Process in batches of 5
  for (const area of areasData) {
    for (const item of area.items || []) {
      if (item.photos?.length) {
        for (const photoUrl of item.photos) {
          const compressed = await compressImage(photoUrl);
          allPhotos.push({
            area: area.area_name,
            item: item.item_name,
            url: compressed,
            condition: item.condition
          });
          loadedPhotos++;
          onProgress({ stage: 'photos', current: loadedPhotos, total: totalPhotos });
        }
      }
    }
  }
  
  return allPhotos.filter(p => p.url !== null);
}

export default function PDFGenerator({ inspection, property, includePhotos = true }) {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ stage: '', current: 0, total: 0 });
  const [showWarning, setShowWarning] = useState(false);

  const estimateSize = () => {
    let photoCount = 0;
    inspection.areas_data?.forEach(area => {
      area.items?.forEach(item => {
        photoCount += item.photos?.length || 0;
      });
    });
    
    // Rough estimate: 200KB per photo after compression
    const estimatedMB = (photoCount * 0.2).toFixed(1);
    return { photoCount, estimatedMB };
  };

  const generatePDF = async () => {
    try {
      const { photoCount, estimatedMB } = estimateSize();
      
      // Warn for large files
      if (photoCount > 30 && !showWarning) {
        setShowWarning(true);
        toast.warning(`Large report detected (${photoCount} photos, ~${estimatedMB}MB). Generation may take a while.`);
        return;
      }
      
      setGenerating(true);
      setProgress({ stage: 'init', current: 0, total: 100 });
      
      const doc = new jsPDF();
      let yPos = 20;
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (2 * margin);
      
      // Helper to add new page if needed
      const checkPage = (neededSpace = 20) => {
        if (yPos + neededSpace > pageHeight - margin) {
          doc.addPage();
          yPos = 20;
          return true;
        }
        return false;
      };
      
      // Header
      doc.setFontSize(20);
      doc.setTextColor(16, 185, 129); // Emerald
      doc.text('Property Inspection Report', margin, yPos);
      yPos += 15;
      
      // Property Info
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`Property: ${property?.address || 'N/A'}`, margin, yPos);
      yPos += 7;
      doc.setFontSize(10);
      doc.text(`Inspection Date: ${format(new Date(inspection.scheduled_date), 'MMMM d, yyyy')}`, margin, yPos);
      yPos += 5;
      doc.text(`Inspector: ${inspection.inspector_email || 'N/A'}`, margin, yPos);
      yPos += 5;
      doc.text(`Type: ${inspection.inspection_type}`, margin, yPos);
      yPos += 5;
      doc.text(`Status: ${inspection.status}`, margin, yPos);
      yPos += 12;
      
      // Overall Summary
      if (inspection.overall_summary) {
        checkPage(30);
        doc.setFontSize(14);
        doc.setTextColor(16, 185, 129);
        doc.text('Overall Summary', margin, yPos);
        yPos += 8;
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        const summaryLines = doc.splitTextToSize(inspection.overall_summary, contentWidth);
        doc.text(summaryLines, margin, yPos);
        yPos += summaryLines.length * 5 + 10;
      }
      
      // Inspector Notes
      if (inspection.inspector_notes) {
        checkPage(30);
        doc.setFontSize(14);
        doc.setTextColor(16, 185, 129);
        doc.text('Inspector Notes', margin, yPos);
        yPos += 8;
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        const notesLines = doc.splitTextToSize(inspection.inspector_notes, contentWidth);
        doc.text(notesLines, margin, yPos);
        yPos += notesLines.length * 5 + 10;
      }
      
      // Custom Report Notes
      if (inspection.custom_report_notes?.length > 0) {
        checkPage(30);
        doc.setFontSize(14);
        doc.setTextColor(16, 185, 129);
        doc.text('Custom Report Notes', margin, yPos);
        yPos += 10;
        
        inspection.custom_report_notes.forEach((note, idx) => {
          checkPage(25);
          doc.setFontSize(9);
          doc.setTextColor(100, 100, 100);
          doc.text(`${note.author_name} - ${format(new Date(note.created_at), 'MMM d, yyyy')} [${note.note_type}]`, margin, yPos);
          yPos += 5;
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 0);
          const noteLines = doc.splitTextToSize(note.content, contentWidth);
          doc.text(noteLines, margin, yPos);
          yPos += noteLines.length * 5 + 8;
        });
        yPos += 5;
      }
      
      // Load photos if requested
      let photos = [];
      if (includePhotos && inspection.areas_data) {
        setProgress({ stage: 'photos', current: 0, total: 100 });
        photos = await loadPhotosInBatches(inspection.areas_data, setProgress);
      }
      
      setProgress({ stage: 'areas', current: 0, total: inspection.areas_data?.length || 1 });
      
      // Areas Detail
      if (inspection.areas_data) {
        doc.addPage();
        yPos = 20;
        doc.setFontSize(16);
        doc.setTextColor(16, 185, 129);
        doc.text('Inspection Details', margin, yPos);
        yPos += 12;
        
        inspection.areas_data.forEach((area, areaIdx) => {
          setProgress({ stage: 'areas', current: areaIdx + 1, total: inspection.areas_data.length });
          
          checkPage(40);
          
          // Area Header
          doc.setFontSize(13);
          doc.setTextColor(16, 185, 129);
          doc.text(area.area_name, margin, yPos);
          yPos += 10;
          
          // Area Items
          area.items?.forEach((item) => {
            checkPage(50);
            
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            doc.text(`• ${item.item_name}`, margin + 5, yPos);
            yPos += 6;
            
            doc.setFontSize(9);
            doc.setTextColor(80, 80, 80);
            doc.text(`  Condition: ${item.condition || 'N/A'}`, margin + 10, yPos);
            yPos += 5;
            
            if (item.notes) {
              const itemNotesLines = doc.splitTextToSize(`  Notes: ${item.notes}`, contentWidth - 15);
              doc.text(itemNotesLines, margin + 10, yPos);
              yPos += itemNotesLines.length * 5;
            }
            
            // Add photos for this item
            if (includePhotos && photos.length > 0) {
              const itemPhotos = photos.filter(p => p.area === area.area_name && p.item === item.item_name);
              
              for (const photo of itemPhotos) {
                if (photo.url) {
                  checkPage(80);
                  
                  try {
                    const imgWidth = 70;
                    const imgHeight = 50;
                    doc.addImage(photo.url, 'JPEG', margin + 10, yPos, imgWidth, imgHeight);
                    yPos += imgHeight + 3;
                  } catch (error) {
                    console.error('Failed to add photo to PDF:', error);
                    doc.setFontSize(8);
                    doc.setTextColor(200, 0, 0);
                    doc.text('  [Photo unavailable]', margin + 10, yPos);
                    yPos += 5;
                  }
                }
              }
            }
            
            yPos += 8;
          });
          
          yPos += 5;
        });
      }
      
      setProgress({ stage: 'finalizing', current: 100, total: 100 });
      
      // Generate filename
      const filename = `Inspection_${property?.code || 'Report'}_${format(new Date(inspection.scheduled_date), 'yyyy-MM-dd')}.pdf`;
      
      // Save PDF
      doc.save(filename);
      
      toast.success('PDF generated successfully!');
      setShowWarning(false);
      
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF: ' + error.message);
    } finally {
      setGenerating(false);
      setProgress({ stage: '', current: 0, total: 0 });
    }
  };

  const getProgressText = () => {
    if (progress.stage === 'photos') {
      return `Loading photos: ${progress.current}/${progress.total}`;
    } else if (progress.stage === 'areas') {
      return `Processing areas: ${progress.current}/${progress.total}`;
    } else if (progress.stage === 'finalizing') {
      return 'Finalizing PDF...';
    }
    return 'Initializing...';
  };

  const getProgressPercent = () => {
    if (progress.total === 0) return 0;
    return Math.round((progress.current / progress.total) * 100);
  };

  const { photoCount, estimatedMB } = estimateSize();

  return (
    <div className="space-y-3">
      {photoCount > 20 && (
        <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
          <div className="text-xs text-amber-300">
            <p className="font-medium">Large Report</p>
            <p className="text-amber-400/80">{photoCount} photos (~{estimatedMB}MB). Generation may take 30+ seconds.</p>
          </div>
        </div>
      )}
      
      <Button
        onClick={generatePDF}
        disabled={generating}
        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
      >
        {generating ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {getProgressText()}
          </>
        ) : (
          <>
            <FileDown className="w-4 h-4 mr-2" />
            Generate PDF Report
          </>
        )}
      </Button>
      
      {generating && (
        <div className="space-y-1">
          <Progress value={getProgressPercent()} className="h-2" />
          <p className="text-xs text-center text-gray-400">{getProgressPercent()}%</p>
        </div>
      )}
    </div>
  );
}