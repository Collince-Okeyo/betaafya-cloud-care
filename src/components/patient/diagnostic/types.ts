
export interface Diagnostic {
  id: string;
  patient_id: string;
  doctor_id: string;
  doctor_name: string;
  diagnosis: string;
  notes: string | null;
  test_results: string[];
  created_at: string;
  updated_at: string;
}

export interface DiagnosticFormValues {
  diagnosis: string;
  notes: string;
  test_results: string[] | string;
}

import { z } from 'zod';

// Add the diagnosticSchema that was missing
export const diagnosticSchema = z.object({
  diagnosis: z.string().min(1, { message: "Diagnosis is required" }),
  notes: z.string().optional(),
  test_results: z.string().transform((val) => 
    val ? val.split(',').map(item => item.trim()).filter(Boolean) : []
  ),
});
