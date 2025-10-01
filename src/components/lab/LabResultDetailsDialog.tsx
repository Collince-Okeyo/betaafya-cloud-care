
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';

interface LabResult {
  id: string;
  patient_id: string;
  test_type: string;
  result: string;
  normal_range?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  technician_id: string;
  hospital_id: string;
  patient_name?: string;
  technician_name?: string;
}

interface LabResultDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  labResult: LabResult | null;
}

const LabResultDetailsDialog: React.FC<LabResultDetailsDialogProps> = ({
  isOpen,
  onClose,
  labResult,
}) => {
  if (!labResult) return null;

  const isAbnormal = labResult.normal_range && !isResultNormal(labResult.result, labResult.normal_range);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Lab Result Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Patient Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Patient Name</label>
                <p className="text-sm">{labResult.patient_name || 'Unknown'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Patient ID</label>
                <p className="text-sm font-mono">{labResult.patient_id}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Test Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Test Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Test Type</label>
                <p className="text-sm">{labResult.test_type}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Test ID</label>
                <p className="text-sm font-mono">{labResult.id}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Results */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Results</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Result</label>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm">{labResult.result}</p>
                  {isAbnormal && (
                    <Badge variant="destructive" className="text-xs">Abnormal</Badge>
                  )}
                </div>
              </div>
              
              {labResult.normal_range && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Normal Range</label>
                  <p className="text-sm">{labResult.normal_range}</p>
                </div>
              )}
              
              {labResult.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Notes</label>
                  <p className="text-sm">{labResult.notes}</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Test Details */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Test Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Technician</label>
                <p className="text-sm">{labResult.technician_name || 'Unknown'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Test Date</label>
                <p className="text-sm">{format(new Date(labResult.created_at), 'PPpp')}</p>
              </div>
            </div>
            
            {labResult.updated_at !== labResult.created_at && (
              <div className="mt-3">
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-sm">{format(new Date(labResult.updated_at), 'PPpp')}</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Helper function to determine if a result is normal
function isResultNormal(result: string, normalRange: string): boolean {
  // This is a simplified check - in a real application, you'd want more sophisticated parsing
  const numericResult = parseFloat(result);
  if (isNaN(numericResult)) return true; // Non-numeric results are assumed normal
  
  // Parse ranges like "10-20", ">10", "<20", etc.
  const rangePattern = /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/;
  const match = normalRange.match(rangePattern);
  
  if (match) {
    const min = parseFloat(match[1]);
    const max = parseFloat(match[2]);
    return numericResult >= min && numericResult <= max;
  }
  
  return true; // Default to normal if we can't parse the range
}

export default LabResultDetailsDialog;
