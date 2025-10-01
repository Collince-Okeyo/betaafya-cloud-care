
export interface HealthMetric {
  id: string;
  patient_id: string;
  metric_type: string;
  value: string;
  unit: string | null;
  recorded_at: string;
  recorded_by: string;
  recorder_name: string;
  notes: string | null;
}

export interface PatientDocument {
  id: string;
  patient_id: string;
  filename: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_at: string;
  uploaded_by: string;
  uploader_name: string;
  category: string | null;
  description: string | null;
}

export interface MedicationTracking {
  id: string;
  patient_id: string;
  prescription_id: string | null;
  medication_name: string;
  dosage: string;
  frequency: string;
  status: string;
  taken_at: string | null;
  recorded_at: string;
  recorded_by: string;
  recorder_name: string;
  notes: string | null;
}

export interface PatientPortalAccess {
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
