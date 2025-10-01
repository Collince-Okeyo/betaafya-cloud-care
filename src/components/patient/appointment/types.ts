
import { z } from 'zod';

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  doctor_name: string;
  appointment_date: string;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const appointmentSchema = z.object({
  appointment_date: z.date({
    required_error: 'Appointment date is required',
  }),
  appointment_time: z.string({
    required_error: 'Appointment time is required',
  }),
  status: z.string().default('scheduled'),
  appointment_type: z.string().optional(),
  notes: z.string().optional(),
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
