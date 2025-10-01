import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Prescription } from './types';

interface PrescriptionsListProps {
  prescriptions: Prescription[] | undefined;
  onAddPrescription: () => void;
  showAddButton: boolean;
}

const PrescriptionsList: React.FC<PrescriptionsListProps> = ({ 
  prescriptions = [], 
  onAddPrescription, 
  showAddButton 
}) => {
  if (!prescriptions || prescriptions.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 pb-6 flex flex-col items-center justify-center text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Prescriptions Available</h3>
          <p className="text-muted-foreground mb-4">
            There are no prescription records for this patient yet.
          </p>
          {showAddButton && (
            <Button onClick={onAddPrescription}>
              <Plus className="mr-2 h-4 w-4" />
              Add First Prescription
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Medication</TableHead>
              <TableHead>Dosage</TableHead>
              <TableHead>Frequency</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prescriptions.map((prescription) => (
              <TableRow key={prescription.id}>
                <TableCell>
                  {new Date(prescription.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>{prescription.medication_name}</TableCell>
                <TableCell>{prescription.dosage}</TableCell>
                <TableCell>{prescription.frequency}</TableCell>
                <TableCell>{prescription.duration || 'N/A'}</TableCell>
                <TableCell>{prescription.doctor_name}</TableCell>
                <TableCell>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                    prescription.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                    prescription.status === 'dispensed' ? 'bg-green-100 text-green-800' : 
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {prescription.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default PrescriptionsList;
