
import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, UserX, Eye } from 'lucide-react';
import { DeceasedPatient } from './types';
import { Skeleton } from '@/components/ui/skeleton';

interface MortuaryListProps {
  deceasedPatients: DeceasedPatient[] | undefined;
  isLoading: boolean;
  onStatusUpdate: (patient: DeceasedPatient) => void;
  onViewDetails: (patient: DeceasedPatient) => void;
}

const MortuaryList: React.FC<MortuaryListProps> = ({ 
  deceasedPatients = [],
  isLoading,
  onStatusUpdate,
  onViewDetails
}) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_morgue':
        return <Badge>In Morgue</Badge>;
      case 'released':
        return <Badge variant="secondary">Released</Badge>;
      case 'pending_documentation':
        return <Badge variant="outline">Pending Documentation</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-1/3" />
            </CardHeader>
            <CardContent className="pb-2">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <div className="ml-auto">
                <Skeleton className="h-9 w-32" />
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  // Safe check for deceasedPatients
  const patientsToRender = deceasedPatients || [];

  return (
    <div className="space-y-4">
      {patientsToRender.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <UserX className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">No mortuary records available.</p>
          </CardContent>
        </Card>
      ) : (
        patientsToRender.map((patient) => (
          <Card key={patient.id}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{patient.patient_name}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Date of death: {formatDate(patient.date_of_death)}
                  </p>
                </div>
                {getStatusBadge(patient.status)}
              </div>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Cause of death:</span> {patient.cause_of_death}
                </div>
                <div>
                  <span className="text-muted-foreground">Location:</span> {patient.body_location}
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewDetails(patient)}
              >
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStatusUpdate(patient)}
              >
                <FileText className="mr-2 h-4 w-4" />
                Update Status
              </Button>
            </CardFooter>
          </Card>
        ))
      )}
    </div>
  );
};

export default MortuaryList;
