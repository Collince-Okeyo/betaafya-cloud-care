
export interface Patient {
  id: string;
  hospital_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  gender: string | null;
  contact_number: string | null;
  email: string | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_number: string | null;
  insurance_provider: string | null;
  insurance_policy_number: string | null;
  blood_type: string | null;
  allergies: string[] | null;
  created_at: string;
  updated_at: string;
  created_by: string;
  id_number: string | null;
  medical_records?: any[] | null;
  appointments?: any[] | null;
}

export interface PatientTabProps {
  patient: Patient;
}
