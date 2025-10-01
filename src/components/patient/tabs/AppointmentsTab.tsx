
import React from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAppointments } from '../appointment/useAppointments';
import AppointmentDialog from '../appointment/AppointmentDialog';
import AppointmentsList from '../appointment/AppointmentsList';

const AppointmentsTab = () => {
  const {
    appointments,
    isLoading,
    error,
    isDialogOpen,
    setIsDialogOpen,
    addAppointmentMutation,
    user,
    queryClient,
    patientId
  } = useAppointments();

  // Check if the user is a doctor or nurse (can schedule appointments)
  const canSchedule = user?.role === 'doctor' || user?.role === 'nurse';

  const handleSubmit = (values: any) => {
    addAppointmentMutation.mutate(values);
  };

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading appointments...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">{(error as Error).message}</p>
            <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['appointments', patientId] })}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Appointments</h3>
        {canSchedule && (
          <Button onClick={() => setIsDialogOpen(true)}>
            Schedule Appointment
          </Button>
        )}
      </div>

      <AppointmentsList
        appointments={appointments}
        onSchedule={() => setIsDialogOpen(true)}
      />
      
      {canSchedule && (
        <AppointmentDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSubmit={handleSubmit}
          isPending={addAppointmentMutation.isPending}
        />
      )}
    </div>
  );
};

export default AppointmentsTab;
