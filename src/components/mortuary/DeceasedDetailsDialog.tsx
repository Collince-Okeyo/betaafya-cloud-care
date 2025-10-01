
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DeceasedPatient } from './types';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Calendar, FileText, Dna, Image, AlertCircle, CheckCircle } from 'lucide-react';

interface DeceasedDetailsDialogProps {
  patient: DeceasedPatient | null;
  isOpen: boolean;
  onClose: () => void;
  onAutopsyReport: (patient: DeceasedPatient) => void;
  onFinalMedicalRecord: (patient: DeceasedPatient) => void;
  onDNACollection: (patientId: string) => void;
  onDeceasedImage: (patientId: string) => void;
}

const DeceasedDetailsDialog: React.FC<DeceasedDetailsDialogProps> = ({
  patient,
  isOpen,
  onClose,
  onAutopsyReport,
  onFinalMedicalRecord,
  onDNACollection,
  onDeceasedImage,
}) => {
  if (!patient) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_morgue':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">In Morgue</Badge>;
      case 'released':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Released</Badge>;
      case 'pending_documentation':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending Docs</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return 'Not recorded';
    try {
      return new Date(dateString).toLocaleString();
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Deceased Patient Details</span>
            {getStatusBadge(patient.status)}
          </DialogTitle>
          <DialogDescription>
            Review and manage records for {patient.patient_name}
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="overview" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="mb-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="medical">Medical Records</TabsTrigger>
            <TabsTrigger value="autopsy">Autopsy</TabsTrigger>
            <TabsTrigger value="dna">DNA & Image</TabsTrigger>
          </TabsList>
          
          <ScrollArea className="flex-1">
            <TabsContent value="overview" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Patient Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Name</p>
                      <p>{patient.patient_name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Deceased Date</p>
                      <p className="flex items-center">
                        <Calendar className="mr-1 h-4 w-4" />
                        {formatDate(patient.date_of_death)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Cause of Death</p>
                      <p>{patient.cause_of_death}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Body Location</p>
                      <p>{patient.body_location}</p>
                    </div>
                    {patient.status === 'released' && (
                      <>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Released To</p>
                          <p>{patient.released_to || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Release Date</p>
                          <p>{formatDate(patient.release_date)}</p>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {patient.notes && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                        <p className="text-sm whitespace-pre-line">{patient.notes}</p>
                      </div>
                    </>
                  )}
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      <span>Record status: </span>
                      {patient.is_record_closed ? (
                        <span className="text-green-600 font-semibold flex items-center">
                          <CheckCircle className="h-4 w-4 mr-1" /> Closed
                        </span>
                      ) : (
                        <span className="text-blue-600 font-semibold flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" /> Active
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Created: {formatDate(patient.created_at)}<br />
                      Last updated: {formatDate(patient.updated_at)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="medical" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Final Medical Records</CardTitle>
                  <CardDescription>
                    Final medical documentation for the deceased
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {patient.final_medical_records ? (
                    <div className="border rounded-md p-4 bg-muted/20">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="h-5 w-5 text-primary" />
                        <h4 className="font-medium">Medical Records Documentation</h4>
                      </div>
                      <p className="text-sm whitespace-pre-line">{patient.final_medical_records}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <FileText className="h-12 w-12 text-muted-foreground" />
                      <p className="mt-4 text-muted-foreground">No final medical records have been added yet</p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => onFinalMedicalRecord(patient)}
                        disabled={patient.is_record_closed}
                      >
                        Add Final Medical Record
                      </Button>
                    </div>
                  )}
                  
                  {patient.is_record_closed && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-4">
                      <p className="text-sm text-yellow-800 flex items-center">
                        <AlertCircle className="mr-2 h-4 w-4" />
                        This record has been closed and cannot be modified.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="autopsy" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Autopsy Report</CardTitle>
                  <CardDescription>
                    Post-mortem examination details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {patient.autopsy_report ? (
                    <div className="border rounded-md p-4 bg-muted/20">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="h-5 w-5 text-primary" />
                        <h4 className="font-medium">Autopsy Report</h4>
                      </div>
                      <p className="text-sm whitespace-pre-line">{patient.autopsy_report}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <FileText className="h-12 w-12 text-muted-foreground" />
                      <p className="mt-4 text-muted-foreground">No autopsy report has been added yet</p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => onAutopsyReport(patient)}
                        disabled={patient.is_record_closed}
                      >
                        Add Autopsy Report
                      </Button>
                    </div>
                  )}
                  
                  {patient.is_record_closed && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-4">
                      <p className="text-sm text-yellow-800 flex items-center">
                        <AlertCircle className="mr-2 h-4 w-4" />
                        This record has been closed and cannot be modified.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="dna" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">DNA & Identification</CardTitle>
                  <CardDescription>
                    DNA samples and deceased identification
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="border rounded-md p-4">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center">
                        <Dna className="h-5 w-5 mr-2 text-primary" />
                        <h4 className="font-medium">DNA Sample</h4>
                      </div>
                      {patient.dna_collected ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700">Collected</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Not Collected</Badge>
                      )}
                    </div>
                    
                    {patient.dna_collected ? (
                      <div className="space-y-2">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Storage Location</p>
                          <p>{patient.dna_storage_location || 'Not specified'}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground mb-3">No DNA sample has been collected</p>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => onDNACollection(patient.id)}
                          disabled={patient.is_record_closed}
                        >
                          Record DNA Collection
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  <div className="border rounded-md p-4">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center">
                        <Image className="h-5 w-5 mr-2 text-primary" />
                        <h4 className="font-medium">Deceased Image</h4>
                      </div>
                      {patient.has_deceased_image ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700">Image Stored</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">No Image</Badge>
                      )}
                    </div>
                    
                    {patient.has_deceased_image ? (
                      <div className="text-center py-2">
                        <p className="text-sm">
                          Deceased image has been securely stored and is accessible only via official request.
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground mb-3">No deceased image has been stored</p>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => onDeceasedImage(patient.id)}
                          disabled={patient.is_record_closed}
                        >
                          Store Deceased Image
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  {patient.is_record_closed && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-4">
                      <p className="text-sm text-yellow-800 flex items-center">
                        <AlertCircle className="mr-2 h-4 w-4" />
                        This record has been closed and cannot be modified.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </ScrollArea>
        </Tabs>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeceasedDetailsDialog;
