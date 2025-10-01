
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCw, UserCheck, UserPlus, Clock, Check, X } from 'lucide-react';
import { useAuth } from '@/context/auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { usePatientQueue, QueueFormValues } from '@/components/patient/queue/usePatientQueue';
import QueuePatientForm from '@/components/patient/queue/QueuePatientForm';

type QueuePatient = {
  id: string;
  patient_id: string;
  patient_name: string;
  status: 'waiting' | 'in_progress' | 'completed' | 'cancelled';
  reason: string;
  priority: 'normal' | 'urgent';
  check_in_time: string;
  notes?: string;
};

const PatientQueue: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  
  const {
    queuePatients,
    isLoading,
    error,
    refetch,
    addToQueueMutation,
    updateQueueStatusMutation,
    isAddDialogOpen,
    setIsAddDialogOpen
  } = usePatientQueue();

  const filteredPatients = queuePatients?.filter(patient => 
    patient.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.reason.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const waitingPatients = filteredPatients?.filter(p => p.status === 'waiting') || [];
  const inProgressPatients = filteredPatients?.filter(p => p.status === 'in_progress') || [];
  const completedPatients = filteredPatients?.filter(p => p.status === 'completed') || [];

  const handleUpdateStatus = (id: string, status: QueuePatient['status']) => {
    updateQueueStatusMutation.mutate({ id, status });
  };
  
  const handleAddToQueue = (values: QueueFormValues) => {
    addToQueueMutation.mutate(values);
  };

  const renderPatientCard = (patient: QueuePatient) => (
    <Card key={patient.id} className={`mb-4 ${patient.priority === 'urgent' ? 'border-red-500' : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{patient.patient_name}</CardTitle>
            <CardDescription className="truncate max-w-sm">
              {patient.reason}
            </CardDescription>
          </div>
          <Badge variant={patient.priority === 'urgent' ? 'destructive' : 'outline'}>
            {patient.priority === 'urgent' ? 'Urgent' : 'Normal'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="flex items-center text-sm text-muted-foreground mb-1">
          <Clock className="mr-1 h-3.5 w-3.5" />
          Check-in: {new Date(patient.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
        {patient.notes && <p className="text-sm">{patient.notes}</p>}
      </CardContent>
      <CardFooter className="pt-2 flex justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => navigate(`/dashboard/patients/${patient.patient_id}`)}
        >
          View Patient
        </Button>
        {patient.status === 'waiting' && (
          <Button
            size="sm"
            className="flex-1"
            onClick={() => handleUpdateStatus(patient.id, 'in_progress')}
          >
            <UserCheck className="mr-1 h-4 w-4" /> Start
          </Button>
        )}
        {patient.status === 'in_progress' && (
          <Button
            size="sm"
            className="flex-1"
            onClick={() => handleUpdateStatus(patient.id, 'completed')}
            variant="default"
          >
            <Check className="mr-1 h-4 w-4" /> Complete
          </Button>
        )}
        {(patient.status === 'waiting' || patient.status === 'in_progress') && (
          <Button
            size="sm"
            variant="destructive"
            onClick={() => handleUpdateStatus(patient.id, 'cancelled')}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );

  if (error) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-md text-red-700">
        <p className="font-semibold">Error loading patient queue</p>
        <p className="text-sm">{(error as Error).message}</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-2"
          onClick={() => refetch()}
        >
          <RefreshCw className="mr-2 h-3 w-3" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Patient Queue</h1>
        <p className="text-muted-foreground mt-1">
          Manage patients waiting to be seen, check-in new patients, and track patient flow.
        </p>
      </div>
      
      <div className="flex justify-between items-center">
        <Input 
          placeholder="Search patients..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => refetch()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add to Queue
          </Button>
        </div>
      </div>

      <Tabs defaultValue="waiting" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="waiting">
            Waiting ({waitingPatients.length})
          </TabsTrigger>
          <TabsTrigger value="in-progress">
            In Progress ({inProgressPatients.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedPatients.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="waiting" className="space-y-4">
          {waitingPatients.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No patients waiting
              </CardContent>
            </Card>
          ) : (
            waitingPatients.map(renderPatientCard)
          )}
        </TabsContent>

        <TabsContent value="in-progress" className="space-y-4">
          {inProgressPatients.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No patients in progress
              </CardContent>
            </Card>
          ) : (
            inProgressPatients.map(renderPatientCard)
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedPatients.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No completed patients today
              </CardContent>
            </Card>
          ) : (
            completedPatients.map(renderPatientCard)
          )}
        </TabsContent>
      </Tabs>

      <QueuePatientForm
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSubmit={handleAddToQueue}
        isPending={addToQueueMutation.isPending}
      />
    </div>
  );
};

export default PatientQueue;
