
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';
import { Appointment, AppointmentFormValues } from './types';

export const useAppointments = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Fetch patient appointments
  const { data: appointments, isLoading, error } = useQuery({
    queryKey: ['appointments', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_appointments', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      return data as Appointment[];
    },
    enabled: !!patientId && !!user,
  });

  // Fetch patient details for email notification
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

  // Add appointment mutation
  const addAppointmentMutation = useMutation({
    mutationFn: async (values: AppointmentFormValues) => {
      if (!patientId) throw new Error('No patient ID provided');
      
      // Combine date and time
      const dateTime = new Date(values.appointment_date);
      const [hours, minutes] = values.appointment_time.split(':').map(Number);
      dateTime.setHours(hours, minutes);
      
      const { data, error } = await supabase
        .rpc('add_appointment', {
          input_patient_id: patientId,
          input_appointment_date: dateTime.toISOString(),
          input_notes: values.notes || null,
          input_status: values.status || 'scheduled',
        });
        
      if (error) throw error;
      
      // If appointment is created successfully and patient has an email, send a notification
      if (data && patient?.email) {
        try {
          // Get doctor name from user object, safely handling the properties
          const doctorName = user?.name 
            ? `Dr. ${user.name}`
            : 'Your Doctor';
          
          // Send email notification
          await supabase.functions.invoke('send-appointment-email', {
            body: {
              patientName: `${patient.first_name} ${patient.last_name}`,
              patientEmail: patient.email,
              appointmentDate: values.appointment_date.toISOString(),
              appointmentTime: values.appointment_time,
              doctorName: doctorName,
              appointmentType: values.appointment_type || 'Medical Consultation',
              location: 'Main Hospital Building, Floor 2',
              notes: values.notes
            }
          });
        } catch (emailError) {
          console.error('Failed to send appointment email:', emailError);
          // We don't throw here to avoid failing the appointment creation
          // But we do show a toast to let the user know
          toast({
            title: "Appointment scheduled",
            description: "The appointment was created but we couldn't send an email notification.",
            variant: "default",
          });
        }
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Appointment scheduled',
        description: 'The appointment has been successfully scheduled and a notification email was sent to the patient.',
      });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['appointments', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error scheduling appointment',
        description: (error as Error).message || 'Failed to schedule appointment',
        variant: 'destructive',
      });
    },
  });

  return {
    appointments,
    isLoading,
    error,
    isDialogOpen,
    setIsDialogOpen,
    addAppointmentMutation,
    patientId,
    user,
    queryClient
  };
};
