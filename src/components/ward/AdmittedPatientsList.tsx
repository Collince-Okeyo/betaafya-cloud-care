
import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdmittedPatient } from './types';
import { Loader2, FileText, MoreHorizontal, LogOut } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { format } from 'date-fns';

interface AdmittedPatientsListProps {
  patients: AdmittedPatient[];
  isLoading: boolean;
  onRefresh: () => void;
  onDischarge: (patient: AdmittedPatient) => void;
}

const AdmittedPatientsList: React.FC<AdmittedPatientsListProps> = ({ 
  patients, 
  isLoading, 
  onRefresh,
  onDischarge 
}) => {
  const [selectedPatient, setSelectedPatient] = useState<AdmittedPatient | null>(null);
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (patients.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground mb-4">No admitted patients found</p>
        <Button onClick={onRefresh}>
          Refresh
        </Button>
      </div>
    );
  }
  
  const handleDischarge = (patient: AdmittedPatient) => {
    setSelectedPatient(patient);
    onDischarge(patient);
  };
  
  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient Name</TableHead>
            <TableHead>Ward</TableHead>
            <TableHead>Bed</TableHead>
            <TableHead>Admission Date</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((patient) => (
            <TableRow key={patient.id}>
              <TableCell className="font-medium">{patient.patient_name}</TableCell>
              <TableCell>{patient.ward_name}</TableCell>
              <TableCell>{patient.bed_number}</TableCell>
              <TableCell>
                {patient.admission_date 
                  ? format(new Date(patient.admission_date), 'MMM dd, yyyy')
                  : 'N/A'}
              </TableCell>
              <TableCell className="max-w-[200px] truncate">{patient.reason_for_admission}</TableCell>
              <TableCell className="text-center">
                <Badge>{patient.status}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="flex items-center">
                      <FileText className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="flex items-center text-red-500" 
                      onClick={() => handleDischarge(patient)}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Discharge
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default AdmittedPatientsList;
