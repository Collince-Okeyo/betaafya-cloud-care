
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, File, FilePlus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PatientDocument } from '../health/types';
import DocumentUploadForm from './DocumentUploadForm';
import DocumentsList from './DocumentsList';

const DocumentsTab = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<PatientDocument | null>(null);
  
  // Fetch patient documents
  const { data: documents, isLoading, error } = useQuery({
    queryKey: ['patientDocuments', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_documents', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      return data as PatientDocument[];
    },
    enabled: !!patientId && !!user,
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async (values: any) => {
      if (!patientId || !user?.id) throw new Error('No patient ID provided');
      
      const file = values.file;
      
      // Create a unique file path
      const fileExt = file.name.split('.').pop();
      const filePath = `${patientId}/${Date.now()}_${file.name}`;
      
      // Upload to storage bucket
      const { error: uploadError } = await supabase.storage
        .from('patient_documents')
        .upload(filePath, file);
        
      if (uploadError) throw uploadError;
      
      // Record in database
      const { data, error: dbError } = await supabase
        .from('patient_documents')
        .insert({
          patient_id: patientId,
          filename: file.name,
          file_path: filePath,
          file_type: file.type,
          file_size: file.size,
          uploaded_by: user.id,
          category: values.category || null,
          description: values.description || null
        })
        .select()
        .single();
        
      if (dbError) throw dbError;
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Document uploaded',
        description: 'The document has been successfully uploaded.',
      });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['patientDocuments', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error uploading document',
        description: (error as Error).message || 'Failed to upload document',
        variant: 'destructive',
      });
    },
  });

  const handleUploadDocument = (values: any) => {
    uploadDocumentMutation.mutate(values);
  };

  const handleOpenDocument = async (document: PatientDocument) => {
    setSelectedDocument(document);
    
    try {
      const { data, error } = await supabase.storage
        .from('patient_documents')
        .createSignedUrl(document.file_path, 60); // URL valid for 60 seconds
        
      if (error) throw error;
      
      window.open(data.signedUrl, '_blank');
    } catch (error) {
      toast({
        title: 'Error opening document',
        description: (error as Error).message || 'Failed to open document',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-destructive" />
            <p className="text-muted-foreground mb-4">{(error as Error).message}</p>
            <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['patientDocuments', patientId] })}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Patient Documents</h3>
        <Button onClick={() => setIsDialogOpen(true)}>
          <FilePlus className="mr-2 h-4 w-4" />
          Upload Document
        </Button>
      </div>

      {documents && documents.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Document History</CardTitle>
          </CardHeader>
          <CardContent>
            <DocumentsList documents={documents} onOpenDocument={handleOpenDocument} />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <File className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No documents uploaded for this patient.</p>
            <Button variant="outline" className="mt-4" onClick={() => setIsDialogOpen(true)}>
              Upload First Document
            </Button>
          </CardContent>
        </Card>
      )}
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <DocumentUploadForm onSubmit={handleUploadDocument} isPending={uploadDocumentMutation.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DocumentsTab;
