export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      admission_progress_notes: {
        Row: {
          admission_id: string
          content: string
          created_at: string
          created_by: string
          id: string
          note_type: string
          patient_id: string
        }
        Insert: {
          admission_id: string
          content: string
          created_at?: string
          created_by: string
          id?: string
          note_type?: string
          patient_id: string
        }
        Update: {
          admission_id?: string
          content?: string
          created_at?: string
          created_by?: string
          id?: string
          note_type?: string
          patient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admission_progress_notes_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "patient_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_progress_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_progress_notes_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      admission_test_requests: {
        Row: {
          admission_id: string
          id: string
          patient_id: string
          request_notes: string | null
          requested_at: string
          requested_by: string
          results: string | null
          results_updated_at: string | null
          results_updated_by: string | null
          status: string
          test_type: string
          urgency: string
        }
        Insert: {
          admission_id: string
          id?: string
          patient_id: string
          request_notes?: string | null
          requested_at?: string
          requested_by: string
          results?: string | null
          results_updated_at?: string | null
          results_updated_by?: string | null
          status?: string
          test_type: string
          urgency?: string
        }
        Update: {
          admission_id?: string
          id?: string
          patient_id?: string
          request_notes?: string | null
          requested_at?: string
          requested_by?: string
          results?: string | null
          results_updated_at?: string | null
          results_updated_by?: string | null
          status?: string
          test_type?: string
          urgency?: string
        }
        Relationships: [
          {
            foreignKeyName: "admission_test_requests_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "patient_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_test_requests_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_test_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admission_test_requests_results_updated_by_fkey"
            columns: ["results_updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          appointment_date: string
          created_at: string
          doctor_id: string
          id: string
          notes: string | null
          patient_id: string
          status: string
          updated_at: string
        }
        Insert: {
          appointment_date: string
          created_at?: string
          doctor_id: string
          id?: string
          notes?: string | null
          patient_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          created_at?: string
          doctor_id?: string
          id?: string
          notes?: string | null
          patient_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_records: {
        Row: {
          amount: number
          billing_date: string
          created_at: string
          created_by: string
          hospital_id: string
          id: string
          invoice_number: string | null
          notes: string | null
          patient_id: string
          payment_status: string
          service_name: string
          updated_at: string
        }
        Insert: {
          amount: number
          billing_date?: string
          created_at?: string
          created_by: string
          hospital_id: string
          id?: string
          invoice_number?: string | null
          notes?: string | null
          patient_id: string
          payment_status?: string
          service_name: string
          updated_at?: string
        }
        Update: {
          amount?: number
          billing_date?: string
          created_at?: string
          created_by?: string
          hospital_id?: string
          id?: string
          invoice_number?: string | null
          notes?: string | null
          patient_id?: string
          payment_status?: string
          service_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_records_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      deceased_patients: {
        Row: {
          body_location: string
          cause_of_death: string
          created_at: string
          date_of_death: string
          hospital_id: string
          id: string
          notes: string | null
          patient_id: string
          release_date: string | null
          released_to: string | null
          status: string
          updated_at: string
        }
        Insert: {
          body_location: string
          cause_of_death: string
          created_at?: string
          date_of_death: string
          hospital_id: string
          id?: string
          notes?: string | null
          patient_id: string
          release_date?: string | null
          released_to?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          body_location?: string
          cause_of_death?: string
          created_at?: string
          date_of_death?: string
          hospital_id?: string
          id?: string
          notes?: string | null
          patient_id?: string
          release_date?: string | null
          released_to?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deceased_patients_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deceased_patients_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      diagnostics: {
        Row: {
          created_at: string
          diagnosis: string
          doctor_id: string
          id: string
          notes: string | null
          patient_id: string
          test_results: string[] | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          diagnosis: string
          doctor_id: string
          id?: string
          notes?: string | null
          patient_id: string
          test_results?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          diagnosis?: string
          doctor_id?: string
          id?: string
          notes?: string | null
          patient_id?: string
          test_results?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diagnostics_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diagnostics_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      dispensed_drugs: {
        Row: {
          cost: number
          dispensed_at: string
          dosage: string
          hospital_id: string
          id: string
          medication_name: string
          notes: string | null
          patient_id: string
          payment_status: string
          pharmacist_id: string
          prescription_id: string | null
          quantity: number
        }
        Insert: {
          cost: number
          dispensed_at?: string
          dosage: string
          hospital_id: string
          id?: string
          medication_name: string
          notes?: string | null
          patient_id: string
          payment_status?: string
          pharmacist_id: string
          prescription_id?: string | null
          quantity: number
        }
        Update: {
          cost?: number
          dispensed_at?: string
          dosage?: string
          hospital_id?: string
          id?: string
          medication_name?: string
          notes?: string | null
          patient_id?: string
          payment_status?: string
          pharmacist_id?: string
          prescription_id?: string | null
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "dispensed_drugs_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "prescriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_patient"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_pharmacist"
            columns: ["pharmacist_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dna_matching_requests: {
        Row: {
          contact_info: string
          created_at: string
          family_name: string
          hospital_id: string
          id: string
          relationship: string
          request_notes: string | null
          requested_by: string
          sample_date: string
          sample_id: string
          status: string
          updated_at: string
        }
        Insert: {
          contact_info: string
          created_at?: string
          family_name: string
          hospital_id: string
          id?: string
          relationship: string
          request_notes?: string | null
          requested_by: string
          sample_date?: string
          sample_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          contact_info?: string
          created_at?: string
          family_name?: string
          hospital_id?: string
          id?: string
          relationship?: string
          request_notes?: string | null
          requested_by?: string
          sample_date?: string
          sample_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dna_matching_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          sender_id: string
          topic_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          sender_id: string
          topic_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          sender_id?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_messages_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "forum_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_topics: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          message_count: number
          title: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          message_count?: number
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          message_count?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_topics_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      health_metrics: {
        Row: {
          id: string
          metric_type: string
          notes: string | null
          patient_id: string
          recorded_at: string
          recorded_by: string
          unit: string | null
          value: string
        }
        Insert: {
          id?: string
          metric_type: string
          notes?: string | null
          patient_id: string
          recorded_at?: string
          recorded_by: string
          unit?: string | null
          value: string
        }
        Update: {
          id?: string
          metric_type?: string
          notes?: string | null
          patient_id?: string
          recorded_at?: string
          recorded_by?: string
          unit?: string | null
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_metrics_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      hospitals: {
        Row: {
          accepted_insurance: string[] | null
          accreditations: string[] | null
          address: string | null
          ambulance_services: boolean | null
          available_departments: string[] | null
          city_town: string | null
          country: string | null
          created_at: string
          email: string | null
          emergency_services: boolean | null
          hospital_type: string | null
          id: string
          license_document: string | null
          license_number: string | null
          name: string
          number_of_beds: number | null
          operating_hours: string | null
          pharmacy_available: boolean | null
          phone: string | null
          postal_code: string | null
          registration_number: string | null
          state_province: string | null
          street_address: string | null
          updated_at: string
        }
        Insert: {
          accepted_insurance?: string[] | null
          accreditations?: string[] | null
          address?: string | null
          ambulance_services?: boolean | null
          available_departments?: string[] | null
          city_town?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          emergency_services?: boolean | null
          hospital_type?: string | null
          id?: string
          license_document?: string | null
          license_number?: string | null
          name: string
          number_of_beds?: number | null
          operating_hours?: string | null
          pharmacy_available?: boolean | null
          phone?: string | null
          postal_code?: string | null
          registration_number?: string | null
          state_province?: string | null
          street_address?: string | null
          updated_at?: string
        }
        Update: {
          accepted_insurance?: string[] | null
          accreditations?: string[] | null
          address?: string | null
          ambulance_services?: boolean | null
          available_departments?: string[] | null
          city_town?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          emergency_services?: boolean | null
          hospital_type?: string | null
          id?: string
          license_document?: string | null
          license_number?: string | null
          name?: string
          number_of_beds?: number | null
          operating_hours?: string | null
          pharmacy_available?: boolean | null
          phone?: string | null
          postal_code?: string | null
          registration_number?: string | null
          state_province?: string | null
          street_address?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      lab_results: {
        Row: {
          created_at: string
          hospital_id: string
          id: string
          normal_range: string | null
          notes: string | null
          patient_id: string
          result: string
          technician_id: string
          test_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          hospital_id: string
          id?: string
          normal_range?: string | null
          notes?: string | null
          patient_id: string
          result: string
          technician_id: string
          test_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hospital_id?: string
          id?: string
          normal_range?: string | null
          notes?: string | null
          patient_id?: string
          result?: string
          technician_id?: string
          test_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_results_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_results_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      medication_tracking: {
        Row: {
          dosage: string
          frequency: string
          id: string
          medication_name: string
          notes: string | null
          patient_id: string
          prescription_id: string | null
          recorded_at: string
          recorded_by: string
          status: string
          taken_at: string | null
        }
        Insert: {
          dosage: string
          frequency: string
          id?: string
          medication_name: string
          notes?: string | null
          patient_id: string
          prescription_id?: string | null
          recorded_at?: string
          recorded_by: string
          status: string
          taken_at?: string | null
        }
        Update: {
          dosage?: string
          frequency?: string
          id?: string
          medication_name?: string
          notes?: string | null
          patient_id?: string
          prescription_id?: string | null
          recorded_at?: string
          recorded_by?: string
          status?: string
          taken_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medication_tracking_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_tracking_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_admissions: {
        Row: {
          admission_date: string
          admitted_by: string
          bed_id: string
          created_at: string
          diagnosis: string | null
          discharge_date: string | null
          expected_discharge_date: string | null
          id: string
          notes: string | null
          patient_id: string
          reason_for_admission: string
          status: string
          updated_at: string
          ward_id: string
        }
        Insert: {
          admission_date?: string
          admitted_by: string
          bed_id: string
          created_at?: string
          diagnosis?: string | null
          discharge_date?: string | null
          expected_discharge_date?: string | null
          id?: string
          notes?: string | null
          patient_id: string
          reason_for_admission: string
          status?: string
          updated_at?: string
          ward_id: string
        }
        Update: {
          admission_date?: string
          admitted_by?: string
          bed_id?: string
          created_at?: string
          diagnosis?: string | null
          discharge_date?: string | null
          expected_discharge_date?: string | null
          id?: string
          notes?: string | null
          patient_id?: string
          reason_for_admission?: string
          status?: string
          updated_at?: string
          ward_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_admissions_admitted_by_fkey"
            columns: ["admitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_admissions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_admissions_ward_id_fkey"
            columns: ["ward_id"]
            isOneToOne: false
            referencedRelation: "wards"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_documents: {
        Row: {
          category: string | null
          description: string | null
          file_path: string
          file_size: number
          file_type: string
          filename: string
          id: string
          patient_id: string
          uploaded_at: string
          uploaded_by: string
        }
        Insert: {
          category?: string | null
          description?: string | null
          file_path: string
          file_size: number
          file_type: string
          filename: string
          id?: string
          patient_id: string
          uploaded_at?: string
          uploaded_by: string
        }
        Update: {
          category?: string | null
          description?: string | null
          file_path?: string
          file_size?: number
          file_type?: string
          filename?: string
          id?: string
          patient_id?: string
          uploaded_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_documents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_portal: {
        Row: {
          activation_status: string
          created_at: string
          id: string
          last_login: string | null
          locked: boolean
          password_hash: string
          password_reset_required: boolean
          patient_id: string
          updated_at: string
          username: string
        }
        Insert: {
          activation_status?: string
          created_at?: string
          id?: string
          last_login?: string | null
          locked?: boolean
          password_hash: string
          password_reset_required?: boolean
          patient_id: string
          updated_at?: string
          username: string
        }
        Update: {
          activation_status?: string
          created_at?: string
          id?: string
          last_login?: string | null
          locked?: boolean
          password_hash?: string
          password_reset_required?: boolean
          patient_id?: string
          updated_at?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_portal_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_portal_access: {
        Row: {
          created_at: string
          email: string
          id: string
          last_login_at: string | null
          patient_id: string
          status: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          last_login_at?: string | null
          patient_id: string
          status?: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          last_login_at?: string | null
          patient_id?: string
          status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_portal_access_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_queue: {
        Row: {
          check_in_time: string
          created_at: string
          hospital_id: string
          id: string
          notes: string | null
          patient_id: string
          patient_name: string
          priority: string
          reason: string
          status: string
          updated_at: string
        }
        Insert: {
          check_in_time?: string
          created_at?: string
          hospital_id: string
          id?: string
          notes?: string | null
          patient_id: string
          patient_name: string
          priority?: string
          reason: string
          status?: string
          updated_at?: string
        }
        Update: {
          check_in_time?: string
          created_at?: string
          hospital_id?: string
          id?: string
          notes?: string | null
          patient_id?: string
          patient_name?: string
          priority?: string
          reason?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_queue_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_queue_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_vital_signs: {
        Row: {
          admission_id: string
          blood_pressure: string | null
          height: number | null
          id: string
          notes: string | null
          oxygen_saturation: number | null
          patient_id: string
          pulse_rate: number | null
          recorded_at: string
          recorded_by: string
          respiratory_rate: number | null
          temperature: number | null
          weight: number | null
        }
        Insert: {
          admission_id: string
          blood_pressure?: string | null
          height?: number | null
          id?: string
          notes?: string | null
          oxygen_saturation?: number | null
          patient_id: string
          pulse_rate?: number | null
          recorded_at?: string
          recorded_by: string
          respiratory_rate?: number | null
          temperature?: number | null
          weight?: number | null
        }
        Update: {
          admission_id?: string
          blood_pressure?: string | null
          height?: number | null
          id?: string
          notes?: string | null
          oxygen_saturation?: number | null
          patient_id?: string
          pulse_rate?: number | null
          recorded_at?: string
          recorded_by?: string
          respiratory_rate?: number | null
          temperature?: number | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_vital_signs_admission_id_fkey"
            columns: ["admission_id"]
            isOneToOne: false
            referencedRelation: "patient_admissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_vital_signs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_vital_signs_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          address: string | null
          allergies: string[] | null
          blood_type: string | null
          contact_number: string | null
          created_at: string
          created_by: string
          date_of_birth: string | null
          email: string | null
          emergency_contact_name: string | null
          emergency_contact_number: string | null
          first_name: string
          gender: string | null
          hospital_id: string
          id: string
          id_number: string | null
          insurance_policy_number: string | null
          insurance_provider: string | null
          last_name: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          allergies?: string[] | null
          blood_type?: string | null
          contact_number?: string | null
          created_at?: string
          created_by: string
          date_of_birth?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_number?: string | null
          first_name: string
          gender?: string | null
          hospital_id: string
          id?: string
          id_number?: string | null
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          last_name: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          allergies?: string[] | null
          blood_type?: string | null
          contact_number?: string | null
          created_at?: string
          created_by?: string
          date_of_birth?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_number?: string | null
          first_name?: string
          gender?: string | null
          hospital_id?: string
          id?: string
          id_number?: string | null
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          last_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patients_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          admin_id: string | null
          amount: number
          created_at: string
          currency: string
          description: string | null
          id: string
          initiated_by: string | null
          metadata: Json | null
          patient_id: string | null
          payment_method: string | null
          status: Database["public"]["Enums"]["payment_status"]
          transaction_id: string | null
          updated_at: string
        }
        Insert: {
          admin_id?: string | null
          amount: number
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          initiated_by?: string | null
          metadata?: Json | null
          patient_id?: string | null
          payment_method?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          admin_id?: string | null
          amount?: number
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          initiated_by?: string | null
          metadata?: Json | null
          patient_id?: string | null
          payment_method?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      prescriptions: {
        Row: {
          created_at: string
          doctor_id: string
          dosage: string
          duration: string | null
          frequency: string
          hospital_id: string | null
          id: string
          instructions: string | null
          medication_name: string
          patient_id: string
          status: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          doctor_id: string
          dosage: string
          duration?: string | null
          frequency: string
          hospital_id?: string | null
          id?: string
          instructions?: string | null
          medication_name: string
          patient_id: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          doctor_id?: string
          dosage?: string
          duration?: string | null
          frequency?: string
          hospital_id?: string | null
          id?: string
          instructions?: string | null
          medication_name?: string
          patient_id?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescriptions_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          created_at: string
          email: string
          first_name: string | null
          hospital_id: string | null
          id: string
          last_name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          email: string
          first_name?: string | null
          hospital_id?: string | null
          id: string
          last_name?: string | null
          phone?: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string
          first_name?: string | null
          hospital_id?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          additional_instructions: string | null
          created_at: string
          id: string
          patient_id: string
          patient_requirements: string | null
          receiving_hospital: string
          referral_notes: string | null
          referral_reason: string
          referral_type: string
          referring_doctor: string
          referring_hospital_id: string
          shared_diagnostics: boolean
          shared_medical_history: boolean
          shared_prescriptions: boolean
          specialty_needed: string
          status: string
          updated_at: string
          urgency: string
        }
        Insert: {
          additional_instructions?: string | null
          created_at?: string
          id?: string
          patient_id: string
          patient_requirements?: string | null
          receiving_hospital: string
          referral_notes?: string | null
          referral_reason: string
          referral_type: string
          referring_doctor: string
          referring_hospital_id: string
          shared_diagnostics?: boolean
          shared_medical_history?: boolean
          shared_prescriptions?: boolean
          specialty_needed: string
          status?: string
          updated_at?: string
          urgency?: string
        }
        Update: {
          additional_instructions?: string | null
          created_at?: string
          id?: string
          patient_id?: string
          patient_requirements?: string | null
          receiving_hospital?: string
          referral_notes?: string | null
          referral_reason?: string
          referral_type?: string
          referring_doctor?: string
          referring_hospital_id?: string
          shared_diagnostics?: boolean
          shared_medical_history?: boolean
          shared_prescriptions?: boolean
          specialty_needed?: string
          status?: string
          updated_at?: string
          urgency?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_shifts: {
        Row: {
          created_at: string
          department: string
          end_time: string
          hospital_id: string
          id: string
          notes: string | null
          shift_date: string
          shift_type: string
          staff_id: string
          start_time: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          department: string
          end_time: string
          hospital_id: string
          id?: string
          notes?: string | null
          shift_date: string
          shift_type: string
          staff_id: string
          start_time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department?: string
          end_time?: string
          hospital_id?: string
          id?: string
          notes?: string | null
          shift_date?: string
          shift_type?: string
          staff_id?: string
          start_time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_shifts_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
        ]
      }
      tokens: {
        Row: {
          admin_id: string | null
          amount: number
          created_at: string
          hospital_id: string | null
          id: string
          payment_id: string | null
          status: string
          updated_at: string
          valid_from: string
          valid_to: string
        }
        Insert: {
          admin_id?: string | null
          amount: number
          created_at?: string
          hospital_id?: string | null
          id?: string
          payment_id?: string | null
          status?: string
          updated_at?: string
          valid_from?: string
          valid_to: string
        }
        Update: {
          admin_id?: string | null
          amount?: number
          created_at?: string
          hospital_id?: string | null
          id?: string
          payment_id?: string | null
          status?: string
          updated_at?: string
          valid_from?: string
          valid_to?: string
        }
        Relationships: [
          {
            foreignKeyName: "tokens_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tokens_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tokens_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      ward_beds: {
        Row: {
          created_at: string
          id: string
          name: string
          status: string
          updated_at: string
          ward_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          status?: string
          updated_at?: string
          ward_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          status?: string
          updated_at?: string
          ward_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ward_beds_ward_id_fkey"
            columns: ["ward_id"]
            isOneToOne: false
            referencedRelation: "wards"
            referencedColumns: ["id"]
          },
        ]
      }
      wards: {
        Row: {
          capacity: number
          created_at: string
          current_occupancy: number
          description: string | null
          hospital_id: string
          id: string
          name: string
          updated_at: string
          ward_type: string
        }
        Insert: {
          capacity?: number
          created_at?: string
          current_occupancy?: number
          description?: string | null
          hospital_id: string
          id?: string
          name: string
          updated_at?: string
          ward_type: string
        }
        Update: {
          capacity?: number
          created_at?: string
          current_occupancy?: number
          description?: string | null
          hospital_id?: string
          id?: string
          name?: string
          updated_at?: string
          ward_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_appointment: {
        Args: {
          input_patient_id: string
          input_appointment_date: string
          input_notes?: string
          input_status?: string
        }
        Returns: Json
      }
      add_diagnostic: {
        Args: {
          input_patient_id: string
          input_diagnosis: string
          input_notes?: string
          input_test_results?: string[]
        }
        Returns: Json
      }
      add_health_metric: {
        Args: {
          input_patient_id: string
          input_metric_type: string
          input_value: string
          input_unit?: string
          input_notes?: string
        }
        Returns: Json
      }
      add_medication_tracking: {
        Args: {
          input_patient_id: string
          input_prescription_id: string
          input_medication_name: string
          input_dosage: string
          input_frequency: string
          input_status: string
          input_taken_at?: string
          input_notes?: string
        }
        Returns: Json
      }
      add_patient_to_queue: {
        Args: {
          patient_id: string
          hospital_id: string
          reason: string
          priority?: string
          notes?: string
        }
        Returns: Json
      }
      add_prescription: {
        Args: {
          input_patient_id: string
          input_medication_name: string
          input_dosage: string
          input_frequency: string
          input_duration?: string
          input_instructions?: string
        }
        Returns: Json
      }
      add_progress_note: {
        Args: {
          p_admission_id: string
          p_patient_id: string
          p_note_content: string
          p_note_type?: string
        }
        Returns: Json
      }
      admit_patient: {
        Args: {
          p_patient_id: string
          p_ward_id: string
          p_bed_id: string
          p_admitted_by: string
          p_admission_date?: string
          p_expected_discharge_date?: string
          p_reason_for_admission?: string
          p_diagnosis?: string
          p_initial_notes?: string
        }
        Returns: Json
      }
      check_mpesa_config: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      check_patient_hospital_access: {
        Args: { patient_uuid: string; user_uuid: string }
        Returns: boolean
      }
      check_patient_hospital_access_safely: {
        Args: { patient_uuid: string; user_uuid: string }
        Returns: boolean
      }
      check_user_hospital_match: {
        Args: { user_uuid: string; hospital_uuid: string }
        Returns: boolean
      }
      count_doctor_appointments: {
        Args: { doctor_uuid: string }
        Returns: number
      }
      count_hospital_appointments: {
        Args: { hospital_uuid: string }
        Returns: number
      }
      count_hospital_patients: {
        Args: { hospital_uuid: string }
        Returns: number
      }
      count_hospitals: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      create_billing_record: {
        Args: {
          patient_id: string
          service_name: string
          amount: number
          billing_date?: string
          payment_status?: string
          notes?: string
        }
        Returns: Json
      }
      create_hospital_with_admin: {
        Args: {
          admin_id: string
          hospital_name: string
          hospital_address: string
          hospital_phone: string
          hospital_email: string
          hospital_type: string
          registration_number?: string
          license_number?: string
          country?: string
          state_province?: string
          city_town?: string
          street_address?: string
          postal_code?: string
          available_departments?: string[]
          number_of_beds?: number
          emergency_services?: boolean
          ambulance_services?: boolean
          pharmacy_available?: boolean
          operating_hours?: string
          accepted_insurance?: string[]
          accreditations?: string[]
          license_document?: string
        }
        Returns: string
      }
      create_patient: {
        Args: { patient_data: Json }
        Returns: Json
      }
      create_patient_auth_account: {
        Args: {
          p_patient_id: string
          p_email: string
          p_first_name: string
          p_last_name: string
        }
        Returns: Json
      }
      create_patient_payment: {
        Args: {
          p_patient_id: string
          p_amount: number
          p_currency?: string
          p_description?: string
          p_payment_method?: string
        }
        Returns: Json
      }
      create_patient_portal_account: {
        Args: {
          input_patient_id: string
          input_username: string
          input_password_hash: string
        }
        Returns: Json
      }
      create_patient_referral: {
        Args: {
          p_patient_id: string
          p_referring_doctor: string
          p_receiving_hospital: string
          p_referral_reason: string
          p_urgency: string
          p_referral_type: string
          p_specialty_needed: string
          p_shared_medical_history?: boolean
          p_shared_prescriptions?: boolean
          p_shared_diagnostics?: boolean
          p_referral_notes?: string
          p_additional_instructions?: string
          p_patient_requirements?: string
        }
        Returns: Json
      }
      create_token: {
        Args: {
          p_admin_id?: string
          p_hospital_id?: string
          p_amount?: number
          p_valid_days?: number
          p_payment_id?: string
        }
        Returns: string
      }
      create_ward: {
        Args: {
          ward_name: string
          ward_capacity: number
          ward_type: string
          ward_description?: string
        }
        Returns: string
      }
      discharge_patient: {
        Args: { p_admission_id: string; p_discharge_notes?: string }
        Returns: Json
      }
      expire_tokens: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_admission_progress_notes: {
        Args: { admission_uuid: string }
        Returns: {
          id: string
          admission_id: string
          patient_id: string
          created_by: string
          created_by_name: string
          created_at: string
          note_type: string
          content: string
        }[]
      }
      get_admission_test_requests: {
        Args: { admission_uuid: string }
        Returns: {
          id: string
          admission_id: string
          patient_id: string
          requested_by: string
          requested_by_name: string
          requested_at: string
          test_type: string
          urgency: string
          status: string
          request_notes: string
          results: string
          results_updated_at: string
          results_updated_by: string
          results_updated_by_name: string
        }[]
      }
      get_admission_vital_signs: {
        Args: { admission_uuid: string }
        Returns: {
          id: string
          admission_id: string
          patient_id: string
          recorded_by: string
          recorded_by_name: string
          recorded_at: string
          temperature: number
          pulse_rate: number
          respiratory_rate: number
          blood_pressure: string
          oxygen_saturation: number
          weight: number
          height: number
          notes: string
        }[]
      }
      get_all_hospitals: {
        Args: Record<PropertyKey, never>
        Returns: {
          accepted_insurance: string[] | null
          accreditations: string[] | null
          address: string | null
          ambulance_services: boolean | null
          available_departments: string[] | null
          city_town: string | null
          country: string | null
          created_at: string
          email: string | null
          emergency_services: boolean | null
          hospital_type: string | null
          id: string
          license_document: string | null
          license_number: string | null
          name: string
          number_of_beds: number | null
          operating_hours: string | null
          pharmacy_available: boolean | null
          phone: string | null
          postal_code: string | null
          registration_number: string | null
          state_province: string | null
          street_address: string | null
          updated_at: string
        }[]
      }
      get_deceased_statistics: {
        Args: { hospital_uuid: string }
        Returns: {
          in_morgue: number
          released_today: number
          pending_documentation: number
        }[]
      }
      get_doctor_appointments: {
        Args: { doctor_uuid: string }
        Returns: {
          appointment_date: string
          created_at: string
          doctor_id: string
          id: string
          notes: string | null
          patient_id: string
          status: string
          updated_at: string
        }[]
      }
      get_hospital_admitted_patients: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          ward_id: string
          ward_name: string
          bed_id: string
          bed_name: string
          admission_date: string
          expected_discharge_date: string
          reason_for_admission: string
          diagnosis: string
          status: string
          admitted_by: string
          admitted_by_name: string
          notes: string
          created_at: string
          updated_at: string
        }[]
      }
      get_hospital_billing_analytics: {
        Args: { hospital_uuid: string; days_back?: number }
        Returns: {
          total_billed: number
          total_received: number
          payment_rate: number
          pending_amount: number
          service_category: string
          service_amount: number
        }[]
      }
      get_hospital_billing_records: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          service_name: string
          amount: number
          billing_date: string
          payment_status: string
          invoice_number: string
          created_by: string
          created_by_name: string
          notes: string
          created_at: string
          updated_at: string
        }[]
      }
      get_hospital_by_id: {
        Args: { hospital_uuid: string }
        Returns: {
          accepted_insurance: string[] | null
          accreditations: string[] | null
          address: string | null
          ambulance_services: boolean | null
          available_departments: string[] | null
          city_town: string | null
          country: string | null
          created_at: string
          email: string | null
          emergency_services: boolean | null
          hospital_type: string | null
          id: string
          license_document: string | null
          license_number: string | null
          name: string
          number_of_beds: number | null
          operating_hours: string | null
          pharmacy_available: boolean | null
          phone: string | null
          postal_code: string | null
          registration_number: string | null
          state_province: string | null
          street_address: string | null
          updated_at: string
        }[]
      }
      get_hospital_deceased_patients: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          cause_of_death: string
          date_of_death: string
          body_location: string
          status: string
          notes: string
          release_date: string
          released_to: string
          created_at: string
          updated_at: string
        }[]
      }
      get_hospital_dispensed_drugs: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          prescription_id: string
          patient_id: string
          patient_name: string
          pharmacist_id: string
          pharmacist_name: string
          medication_name: string
          dosage: string
          quantity: number
          cost: number
          dispensed_at: string
          notes: string
          payment_status: string
        }[]
      }
      get_hospital_doctors: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          first_name: string
          last_name: string
          email: string
          role: string
        }[]
      }
      get_hospital_financial_report: {
        Args: { hospital_uuid: string; start_date: string; end_date: string }
        Returns: {
          day: string
          total_billed: number
          total_received: number
          total_pending: number
        }[]
      }
      get_hospital_incoming_referrals: {
        Args: { hospital_name: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          referring_doctor: string
          referring_hospital_id: string
          receiving_hospital: string
          referral_reason: string
          urgency: string
          referral_type: string
          referral_notes: string
          specialty_needed: string
          status: string
          shared_medical_history: boolean
          shared_prescriptions: boolean
          shared_diagnostics: boolean
          additional_instructions: string
          patient_requirements: string
          created_at: string
          updated_at: string
        }[]
      }
      get_hospital_lab_results: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          technician_id: string
          technician_name: string
          test_type: string
          result: string
          normal_range: string
          notes: string
          created_at: string
        }[]
      }
      get_hospital_outgoing_referrals: {
        Args: { hospital_id: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          referring_doctor: string
          referring_hospital_id: string
          receiving_hospital: string
          referral_reason: string
          urgency: string
          referral_type: string
          referral_notes: string
          specialty_needed: string
          status: string
          shared_medical_history: boolean
          shared_prescriptions: boolean
          shared_diagnostics: boolean
          additional_instructions: string
          patient_requirements: string
          created_at: string
          updated_at: string
        }[]
      }
      get_hospital_patient_queue: {
        Args: { hospital_uuid: string }
        Returns: {
          check_in_time: string
          created_at: string
          hospital_id: string
          id: string
          notes: string | null
          patient_id: string
          patient_name: string
          priority: string
          reason: string
          status: string
          updated_at: string
        }[]
      }
      get_hospital_patients: {
        Args: { input_hospital_id: string }
        Returns: {
          address: string | null
          allergies: string[] | null
          blood_type: string | null
          contact_number: string | null
          created_at: string
          created_by: string
          date_of_birth: string | null
          email: string | null
          emergency_contact_name: string | null
          emergency_contact_number: string | null
          first_name: string
          gender: string | null
          hospital_id: string
          id: string
          id_number: string | null
          insurance_policy_number: string | null
          insurance_provider: string | null
          last_name: string
          updated_at: string
        }[]
      }
      get_hospital_payments: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          amount: number
          currency: string
          description: string
          transaction_id: string
          payment_method: string
          initiated_by: string
          initiator_name: string
          status: Database["public"]["Enums"]["payment_status"]
          created_at: string
          updated_at: string
          metadata: Json
        }[]
      }
      get_hospital_prescriptions: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          medication_name: string
          dosage: string
          frequency: string
          duration: string
          instructions: string
          status: string
          created_at: string
        }[]
      }
      get_hospital_profiles: {
        Args: { hospital_id_param: string }
        Returns: {
          address: string | null
          created_at: string
          email: string
          first_name: string | null
          hospital_id: string | null
          id: string
          last_name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }[]
      }
      get_hospital_staff_shifts: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          staff_id: string
          staff_name: string
          shift_type: string
          shift_date: string
          start_time: string
          end_time: string
          department: string
          notes: string
          created_at: string
        }[]
      }
      get_hospital_wards: {
        Args: { hospital_uuid: string }
        Returns: {
          id: string
          hospital_id: string
          name: string
          capacity: number
          current_occupancy: number
          ward_type: string
          description: string
          created_at: string
          updated_at: string
        }[]
      }
      get_patient_appointments: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          doctor_id: string
          doctor_name: string
          appointment_date: string
          status: string
          notes: string
          created_at: string
          updated_at: string
        }[]
      }
      get_patient_by_id: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          hospital_id: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: string
          contact_number: string
          email: string
          address: string
          emergency_contact_name: string
          emergency_contact_number: string
          insurance_provider: string
          insurance_policy_number: string
          blood_type: string
          allergies: string[]
          created_by: string
          created_at: string
          updated_at: string
          id_number: string
        }[]
      }
      get_patient_diagnostics: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          doctor_id: string
          doctor_name: string
          diagnosis: string
          notes: string
          test_results: string[]
          created_at: string
          updated_at: string
        }[]
      }
      get_patient_documents: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          filename: string
          file_path: string
          file_type: string
          file_size: number
          uploaded_at: string
          uploaded_by: string
          uploader_name: string
          category: string
          description: string
        }[]
      }
      get_patient_health_metrics: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          metric_type: string
          value: string
          unit: string
          recorded_at: string
          recorded_by: string
          recorder_name: string
          notes: string
        }[]
      }
      get_patient_hospital_match: {
        Args: { patient_uuid: string }
        Returns: string
      }
      get_patient_medication_tracking: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          prescription_id: string
          medication_name: string
          dosage: string
          frequency: string
          status: string
          taken_at: string
          recorded_at: string
          recorded_by: string
          recorder_name: string
          notes: string
        }[]
      }
      get_patient_payments: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          amount: number
          currency: string
          description: string
          transaction_id: string
          payment_method: string
          initiated_by: string
          initiator_name: string
          status: Database["public"]["Enums"]["payment_status"]
          created_at: string
          updated_at: string
          metadata: Json
        }[]
      }
      get_patient_prescriptions: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          doctor_id: string
          doctor_name: string
          medication_name: string
          dosage: string
          frequency: string
          duration: string
          instructions: string
          created_at: string
          updated_at: string
        }[]
      }
      get_patient_referrals: {
        Args: { input_patient_id: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          referring_doctor: string
          referring_hospital_id: string
          receiving_hospital: string
          referral_reason: string
          urgency: string
          referral_type: string
          referral_notes: string
          specialty_needed: string
          status: string
          shared_medical_history: boolean
          shared_prescriptions: boolean
          shared_diagnostics: boolean
          additional_instructions: string
          patient_requirements: string
          created_at: string
          updated_at: string
        }[]
      }
      get_profile_by_id: {
        Args: { user_id: string }
        Returns: {
          id: string
          first_name: string
          last_name: string
          email: string
          role: string
          hospital_id: string
        }[]
      }
      get_profile_role: {
        Args: { profile_id: string }
        Returns: string
      }
      get_profile_safely: {
        Args: { user_id: string }
        Returns: {
          id: string
          first_name: string
          last_name: string
          email: string
          role: string
          hospital_id: string
        }[]
      }
      get_profile_with_details: {
        Args: { user_id: string }
        Returns: {
          id: string
          first_name: string
          last_name: string
          email: string
          role: string
          hospital_id: string
          address: string
        }[]
      }
      get_user_hospital_id: {
        Args: { user_id: string }
        Returns: string
      }
      get_user_profile_for_hospital_check: {
        Args: { user_id: string }
        Returns: {
          id: string
          role: string
          hospital_id: string
        }[]
      }
      get_user_profile_for_ward_check: {
        Args: { user_id: string }
        Returns: {
          id: string
          role: string
          hospital_id: string
        }[]
      }
      get_user_profile_no_recursion: {
        Args: { user_uuid: string }
        Returns: {
          id: string
          role: string
          hospital_id: string
        }[]
      }
      get_user_profile_safely: {
        Args: { user_id: string }
        Returns: {
          id: string
          role: string
          hospital_id: string
        }[]
      }
      get_user_profile_without_recursion: {
        Args: { user_uuid: string }
        Returns: {
          id: string
          role: string
          hospital_id: string
        }[]
      }
      get_user_role: {
        Args: { user_id: string }
        Returns: string
      }
      get_user_role_safely: {
        Args: { user_id: string }
        Returns: string
      }
      get_ward_admitted_patients: {
        Args: { ward_uuid: string }
        Returns: {
          id: string
          patient_id: string
          patient_name: string
          bed_id: string
          bed_name: string
          admission_date: string
          expected_discharge_date: string
          reason_for_admission: string
          diagnosis: string
          status: string
          admitted_by: string
          admitted_by_name: string
          notes: string
          created_at: string
          updated_at: string
        }[]
      }
      get_ward_beds: {
        Args: { ward_uuid: string }
        Returns: {
          id: string
          ward_id: string
          name: string
          status: string
          patient_id: string
          patient_name: string
          created_at: string
          updated_at: string
        }[]
      }
      increment_topic_message_count: {
        Args: { topic_id: string }
        Returns: undefined
      }
      record_deceased_patient: {
        Args: {
          patient_id: string
          hospital_id: string
          cause_of_death: string
          date_of_death?: string
          body_location?: string
          notes?: string
        }
        Returns: Json
      }
      record_dispensed_drugs: {
        Args: {
          prescription_id: string
          patient_id: string
          medication_name: string
          dosage: string
          quantity: number
          cost: number
          notes?: string
        }
        Returns: Json
      }
      record_vital_signs: {
        Args: {
          p_admission_id: string
          p_patient_id: string
          p_temperature?: number
          p_pulse_rate?: number
          p_respiratory_rate?: number
          p_blood_pressure?: string
          p_oxygen_saturation?: number
          p_weight?: number
          p_height?: number
        }
        Returns: Json
      }
      request_test: {
        Args: {
          p_admission_id: string
          p_patient_id: string
          p_test_type: string
          p_urgency?: string
          p_request_notes?: string
        }
        Returns: Json
      }
      search_hospital_patients: {
        Args: { search_term: string; hospital_uuid: string }
        Returns: {
          id: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: string
        }[]
      }
      submit_dna_match_request: {
        Args: {
          sample_id: string
          family_name: string
          relationship: string
          contact_info: string
          request_notes?: string
          sample_date?: string
        }
        Returns: Json
      }
      transfer_patient: {
        Args: {
          p_admission_id: string
          p_new_ward_id: string
          p_new_bed_id: string
          p_transfer_reason: string
        }
        Returns: Json
      }
      update_deceased_status: {
        Args: {
          deceased_id: string
          new_status: string
          released_to?: string
          release_notes?: string
        }
        Returns: Json
      }
      update_hospital_safely: {
        Args: {
          hospital_id: string
          hospital_name: string
          hospital_phone: string
          hospital_email: string
          hospital_type: string
          registration_number?: string
          license_number?: string
          country?: string
          state_province?: string
          city_town?: string
          street_address?: string
          postal_code?: string
          available_departments?: string[]
          number_of_beds?: number
          emergency_services?: boolean
          ambulance_services?: boolean
          pharmacy_available?: boolean
          operating_hours?: string
          accepted_insurance?: string[]
          accreditations?: string[]
        }
        Returns: Json
      }
      update_mpesa_push_status: {
        Args: { payment_id: string; status: string; message: string }
        Returns: Json
      }
      update_patient: {
        Args: { patient_id: string; patient_data: Json }
        Returns: Json
      }
      update_prescription_status: {
        Args: {
          prescription_id: string
          new_status: string
          additional_notes?: string
        }
        Returns: boolean
      }
      update_profile_safely: {
        Args: {
          user_id: string
          first_name?: string
          last_name?: string
          email?: string
          phone?: string
          address?: string
        }
        Returns: boolean
      }
      update_queue_status: {
        Args: { queue_id: string; new_status: string }
        Returns: boolean
      }
      update_referral: {
        Args: {
          p_referral_id: string
          p_referring_doctor: string
          p_receiving_hospital: string
          p_referral_reason: string
          p_urgency: string
          p_referral_type: string
          p_referral_notes?: string
          p_specialty_needed?: string
          p_shared_medical_history?: boolean
          p_shared_prescriptions?: boolean
          p_shared_diagnostics?: boolean
          p_additional_instructions?: string
          p_patient_requirements?: string
        }
        Returns: string
      }
      update_referral_status: {
        Args: { referral_id: string; new_status: string; status_notes?: string }
        Returns: string
      }
      update_test_results: {
        Args: { p_test_id: string; p_results: string }
        Returns: Json
      }
      update_user_hospital: {
        Args: { user_id: string; new_hospital_id: string }
        Returns: boolean
      }
      update_user_profile: {
        Args: {
          user_id: string
          first_name: string
          last_name: string
          email: string
          role: string
        }
        Returns: boolean
      }
      user_belongs_to_hospital: {
        Args: { user_id: string; hospital_id: string }
        Returns: boolean
      }
      user_is_hospital_admin: {
        Args: { user_id: string; hospital_id: string }
        Returns: boolean
      }
    }
    Enums: {
      payment_status: "pending" | "completed" | "failed" | "refunded"
      user_role:
        | "admin"
        | "doctor"
        | "nurse"
        | "clinician"
        | "receptionist"
        | "lab_technician"
        | "mortician"
        | "pharmacist"
        | "staff"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      payment_status: ["pending", "completed", "failed", "refunded"],
      user_role: [
        "admin",
        "doctor",
        "nurse",
        "clinician",
        "receptionist",
        "lab_technician",
        "mortician",
        "pharmacist",
        "staff",
      ],
    },
  },
} as const
