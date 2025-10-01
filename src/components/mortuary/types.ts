
export interface DeceasedPatient {
  id: string;
  patient_id: string;
  patient_name: string;
  cause_of_death: string;
  date_of_death: string;
  body_location: string;
  status: 'in_morgue' | 'released' | 'pending_documentation';
  notes: string | null;
  release_date: string | null;
  released_to: string | null;
  created_at: string;
  updated_at: string;
  final_medical_records?: string | null;
  autopsy_report?: string | null;
  dna_collected?: boolean;
  dna_storage_location?: string | null;
  has_deceased_image?: boolean;
  is_record_closed?: boolean;
}

export interface DeceasedStatistics {
  in_morgue: number;
  released_today: number;
  pending_documentation: number;
  autopsy_pending?: number;
  dna_samples_stored?: number;
}

export interface StatusUpdateValues {
  deceasedId: string;
  status: DeceasedPatient['status'];
  releasedTo?: string;
  releaseNotes?: string;
  closeRecord?: boolean;
}

export interface AutopsyReportValues {
  deceasedId: string;
  report: string;
  findings: string;
  performedBy: string;
  performedDate: string;
}

export interface DNACollectionValues {
  deceasedId: string;
  collectedBy: string;
  storageLocation: string;
  collectionDate: string;
  notes?: string;
}

export interface DeceasedImageValues {
  deceasedId: string;
  image: File;
  takenBy: string;
  notes?: string;
}

export interface FinalMedicalRecordValues {
  deceasedId: string;
  records: string;
  recordedBy: string;
  recordDate: string;
}

export interface DNAMatchRequest {
  sampleId: string;
  familyName: string;
  contactInformation: string;
  relationship: string;
  sampleCollectionDate: string;
  notes?: string;
}
