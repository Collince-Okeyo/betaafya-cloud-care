
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, UserCog, AlertCircle, Key, ShieldCheck, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import PortalAccessForm from './PortalAccessForm';

interface PatientPortalAccess {
  id: string;
  patient_id: string;
  username: string;
  activation_status: string;
  last_login: string | null;
  created_at: string;
  updated_at: string;
  locked: boolean;
  password_reset_required: boolean;
}

const PortalAccessTab = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Fetch patient data for email
  const { data: patient } = useQuery({
    queryKey: ['patient', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_by_id', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      if (!data || data.length === 0) {
        throw new Error('Patient not found');
      }
      
      return data[0];
    },
    enabled: !!patientId && !!user,
  });
  
  // Fetch patient portal access
  const { data: portalAccess, isLoading, error, refetch } = useQuery({
    queryKey: ['patientPortalAccess', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .from('patient_portal')
        .select('*')
        .eq('patient_id', patientId)
        .single();
        
      if (error && error.code !== 'PGRST116') {
        // PGRST116 is the error code for "No rows found"
        throw error;
      }
      
      return data as PatientPortalAccess;
    },
    enabled: !!patientId && !!user,
  });

  // Create portal access mutation
  const createPortalAccessMutation = useMutation({
    mutationFn: async (values: any) => {
      if (!patientId) throw new Error('No patient ID provided');
      
      // Hash the password (in a real app, this would be done server-side)
      // Here we're just demonstrating the concept
      const passwordHash = btoa(values.password); // NOT secure, just for demo
      
      const { data, error } = await supabase
        .rpc('create_patient_portal_account', {
          input_patient_id: patientId,
          input_username: values.username,
          input_password_hash: passwordHash
        });
        
      if (error) throw error;
      
      // Send email notification if we have a valid email
      if (patient?.email) {
        try {
          await supabase.functions.invoke('send-portal-access-email', {
            body: {
              patientName: `${patient.first_name} ${patient.last_name}`,
              patientEmail: patient.email,
              username: values.username,
              password: values.password,
              portalUrl: `${window.location.origin}/patient-portal`
            }
          });
        } catch (emailError) {
          console.error('Failed to send portal access email:', emailError);
          toast({
            title: "Portal access created",
            description: "The account was created but we couldn't send an email notification.",
            variant: "default",
          });
        }
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Portal access created',
        description: 'The patient portal account has been created successfully and login credentials were sent to the patient.',
      });
      setIsDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast({
        title: 'Error creating portal access',
        description: (error as Error).message || 'Failed to create portal access',
        variant: 'destructive',
      });
    },
  });

  // Update portal access mutation
  const updatePortalAccessMutation = useMutation({
    mutationFn: async (values: any) => {
      if (!patientId || !portalAccess?.id) throw new Error('No portal access found');
      
      const updates: any = {};
      
      if (values.reset_password) {
        // Hash the password (in a real app, this would be done server-side)
        updates.password_hash = btoa(values.new_password);
        updates.password_reset_required = true;
      }
      
      if (values.status !== portalAccess.activation_status) {
        updates.activation_status = values.status;
      }
      
      if (values.locked !== portalAccess.locked) {
        updates.locked = values.locked;
      }
      
      const { data, error } = await supabase
        .from('patient_portal')
        .update(updates)
        .eq('id', portalAccess.id)
        .select()
        .single();
        
      if (error) throw error;
      
      // Send email notification if resetting password and we have a valid email
      if (values.reset_password && patient?.email) {
        try {
          await supabase.functions.invoke('send-password-reset-email', {
            body: {
              patientName: `${patient.first_name} ${patient.last_name}`,
              patientEmail: patient.email,
              username: portalAccess.username,
              newPassword: values.new_password,
              portalUrl: `${window.location.origin}/patient-portal`
            }
          });
        } catch (emailError) {
          console.error('Failed to send password reset email:', emailError);
          toast({
            title: "Password reset",
            description: "The password was reset but we couldn't send an email notification.",
            variant: "default",
          });
        }
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Portal access updated',
        description: 'The patient portal account has been updated successfully.',
      });
      setIsDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast({
        title: 'Error updating portal access',
        description: (error as Error).message || 'Failed to update portal access',
        variant: 'destructive',
      });
    },
  });

  const handleCreatePortalAccess = (values: any) => {
    createPortalAccessMutation.mutate(values);
  };

  const handleUpdatePortalAccess = (values: any) => {
    updatePortalAccessMutation.mutate(values);
  };

  // Get status badge
  const getStatusBadge = (status: string, locked: boolean) => {
    if (locked) {
      return (
        <Badge variant="destructive" className="flex items-center">
          <ShieldAlert className="h-3 w-3 mr-1" />
          Locked
        </Badge>
      );
    }
    
    switch (status.toLowerCase()) {
      case 'active':
        return (
          <Badge className="bg-green-500 flex items-center">
            <ShieldCheck className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'inactive':
        return (
          <Badge variant="outline" className="flex items-center">
            Inactive
          </Badge>
        );
      case 'suspended':
        return (
          <Badge variant="destructive" className="flex items-center">
            <ShieldAlert className="h-3 w-3 mr-1" />
            Suspended
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading portal access information...</p>
      </div>
    );
  }

  if (error && error.message !== 'No rows found') {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-destructive" />
            <p className="text-muted-foreground mb-4">{(error as Error).message}</p>
            <Button onClick={() => refetch()}>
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
        <h3 className="text-lg font-semibold">Patient Portal Access</h3>
        {!portalAccess && (
          <Button onClick={() => setIsDialogOpen(true)}>
            <Key className="mr-2 h-4 w-4" />
            Create Portal Access
          </Button>
        )}
      </div>

      {portalAccess ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Portal Account Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Account Information</h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium">Username:</p>
                    <p>{portalAccess.username}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Status:</p>
                    <div className="mt-1">
                      {getStatusBadge(portalAccess.activation_status, portalAccess.locked)}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Created:</p>
                    <p>
                      {new Date(portalAccess.created_at).toLocaleDateString()} at {new Date(portalAccess.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  {portalAccess.last_login && (
                    <div>
                      <p className="text-sm font-medium">Last Login:</p>
                      <p>
                        {new Date(portalAccess.last_login).toLocaleDateString()} at {new Date(portalAccess.last_login).toLocaleTimeString()}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium">Password Reset Required:</p>
                    <p>{portalAccess.password_reset_required ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Account Actions</h4>
                <div className="space-y-4">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setIsDialogOpen(true)}
                  >
                    <Key className="mr-2 h-4 w-4" />
                    Reset Password
                  </Button>
                  
                  <Button 
                    variant={portalAccess.locked ? "default" : "outline"} 
                    className="w-full justify-start"
                    onClick={() => updatePortalAccessMutation.mutate({
                      locked: !portalAccess.locked
                    })}
                  >
                    <ShieldAlert className="mr-2 h-4 w-4" />
                    {portalAccess.locked ? 'Unlock Account' : 'Lock Account'}
                  </Button>
                  
                  {portalAccess.activation_status !== 'active' ? (
                    <Button 
                      variant="default" 
                      className="w-full justify-start"
                      onClick={() => updatePortalAccessMutation.mutate({
                        status: 'active'
                      })}
                    >
                      <ShieldCheck className="mr-2 h-4 w-4" />
                      Activate Account
                    </Button>
                  ) : (
                    <Button 
                      variant="destructive" 
                      className="w-full justify-start"
                      onClick={() => updatePortalAccessMutation.mutate({
                        status: 'suspended'
                      })}
                    >
                      <ShieldAlert className="mr-2 h-4 w-4" />
                      Suspend Account
                    </Button>
                  )}
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Patient Email</h4>
              <p>{patient?.email || 'No email address available'}</p>
              {!patient?.email && (
                <p className="text-sm text-muted-foreground mt-1">
                  No email address is available for this patient. 
                  They will need to be informed of their portal credentials manually.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <UserCog className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">This patient does not have portal access yet.</p>
            <Button variant="outline" className="mt-4" onClick={() => setIsDialogOpen(true)}>
              Create Portal Access
            </Button>
          </CardContent>
        </Card>
      )}
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {portalAccess ? 'Update Portal Access' : 'Create Portal Access'}
            </DialogTitle>
          </DialogHeader>
          <PortalAccessForm 
            onSubmit={portalAccess ? handleUpdatePortalAccess : handleCreatePortalAccess}
            isPending={portalAccess ? updatePortalAccessMutation.isPending : createPortalAccessMutation.isPending}
            existingAccess={portalAccess}
            patientEmail={patient?.email}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PortalAccessTab;
