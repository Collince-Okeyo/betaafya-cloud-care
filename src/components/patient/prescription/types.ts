
import { z } from 'zod';

export interface Prescription {
  id: string;
  patient_id: string;
  doctor_id: string;
  doctor_name: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string | null;
  instructions: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export const prescriptionSchema = z.object({
  medication_name: z.string().min(1, { message: "Medication name is required" }),
  dosage: z.string().min(1, { message: "Dosage is required" }),
  frequency: z.string().min(1, { message: "Frequency is required" }),
  duration: z.string().optional(),
  instructions: z.string().optional(),
});

export type PrescriptionFormValues = z.infer<typeof prescriptionSchema>;
