
export interface Ward {
  id: string;
  name: string;
  hospital_id: string;
  capacity: number;
  current_occupancy: number;
  ward_type: string;
  location: string;
  status: 'active' | 'maintenance' | 'closed';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Bed {
  id: string;
  ward_id: string;
  bed_number: string;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  patient_id: string | null;
  admission_date: string | null;
  expected_discharge_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdmittedPatient {
  id: string;
  patient_id: string;
  patient_name: string;
  ward_id: string;
  ward_name: string;
  bed_id: string;
  bed_number: string;
  admitted_by: string;
  admitted_by_name: string;
  admission_date: string;
  expected_discharge_date: string | null;
  actual_discharge_date: string | null;
  status: 'admitted' | 'discharged' | 'transferred';
  reason_for_admission: string;
  diagnosis: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProgressNote {
  id: string;
  admission_id: string;
  patient_id: string;
  recorded_by: string;
  recorded_by_name: string;
  note_content: string;
  note_type: 'general' | 'medication' | 'vital_signs' | 'procedure' | 'lab_result';
  created_at: string;
  updated_at: string;
}

export interface PatientVitalSigns {
  id: string;
  admission_id: string;
  patient_id: string;
  recorded_by: string;
  temperature?: number | null;
  pulse_rate?: number | null;
  respiratory_rate?: number | null;
  blood_pressure?: string | null;
  oxygen_saturation?: number | null;
  weight?: number | null;
  height?: number | null;
  created_at: string;
}

export interface TestRequest {
  id: string;
  admission_id: string;
  patient_id: string;
  requested_by: string;
  requested_by_name: string;
  test_type: string;
  urgency: 'routine' | 'urgent' | 'stat';
  status: 'requested' | 'in_progress' | 'completed' | 'cancelled';
  request_notes: string | null;
  results: string | null;
  requested_at: string;
  completed_at: string | null;
}

export interface AdmissionFormValues {
  patientId: string;
  wardId: string;
  bedId: string;
  admittedBy: string;
  admissionDate: Date;  // Date type instead of string
  expectedDischargeDate?: Date | null;  // Date type instead of string
  reasonForAdmission: string;
  diagnosis?: string;
  initialNotes?: string;
}

export interface ProgressNoteFormValues {
  admissionId: string;
  patientId: string;
  noteContent: string;
  noteType: 'general' | 'medication' | 'vital_signs' | 'procedure' | 'lab_result';
}

export interface VitalSignsFormValues {
  admissionId: string;
  patientId: string;
  temperature?: number;
  pulseRate?: number;
  respiratoryRate?: number;
  bloodPressure?: string;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
}

export interface TestRequestFormValues {
  admissionId: string;
  patientId: string;
  testType: string;
  urgency: 'routine' | 'urgent' | 'stat';
  requestNotes?: string;
}
