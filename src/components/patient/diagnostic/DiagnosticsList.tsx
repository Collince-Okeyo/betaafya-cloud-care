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
import { Diagnostic } from './types';

interface DiagnosticsListProps {
  diagnostics: Diagnostic[] | undefined;
  onAddDiagnostic: () => void;
  showAddButton: boolean;
}

const DiagnosticsList: React.FC<DiagnosticsListProps> = ({ 
  diagnostics = [], 
  onAddDiagnostic, 
  showAddButton 
}) => {
  if (!diagnostics || diagnostics.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 pb-6 flex flex-col items-center justify-center text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Diagnostics Available</h3>
          <p className="text-muted-foreground mb-4">
            There are no diagnostic records for this patient yet.
          </p>
          {showAddButton && (
            <Button onClick={onAddDiagnostic}>
              <Plus className="mr-2 h-4 w-4" />
              Add First Diagnostic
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
              <TableHead>Diagnosis</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead>Test Results</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {diagnostics.map((diagnostic) => (
              <TableRow key={diagnostic.id}>
                <TableCell>
                  {new Date(diagnostic.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>{diagnostic.diagnosis}</TableCell>
                <TableCell>{diagnostic.doctor_name}</TableCell>
                <TableCell>{diagnostic.notes || 'N/A'}</TableCell>
                <TableCell>
                  {diagnostic.test_results && diagnostic.test_results.length > 0 
                    ? diagnostic.test_results.join(', ') 
                    : 'None'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default DiagnosticsList;
