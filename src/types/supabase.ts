
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      hospitals: {
        Row: {
          id: string
          name: string
          address: string | null
          phone: string | null
          email: string | null
          created_at: string
          updated_at: string
          hospital_type: string | null
          registration_number: string | null
          license_number: string | null
          country: string | null
          state_province: string | null
          city_town: string | null
          street_address: string | null
          postal_code: string | null
          available_departments: string[] | null
          number_of_beds: number | null
          emergency_services: boolean | null
          ambulance_services: boolean | null
          pharmacy_available: boolean | null
          operating_hours: string | null
          accepted_insurance: string[] | null
          accreditations: string[] | null
          license_document: string | null
        }
        Insert: {
          id?: string
          name: string
          address?: string | null
          phone?: string | null
          email?: string | null
          created_at?: string
          updated_at?: string
          hospital_type?: string | null
          registration_number?: string | null
          license_number?: string | null
          country?: string | null
          state_province?: string | null
          city_town?: string | null
          street_address?: string | null
          postal_code?: string | null
          available_departments?: string[] | null
          number_of_beds?: number | null
          emergency_services?: boolean | null
          ambulance_services?: boolean | null
          pharmacy_available?: boolean | null
          operating_hours?: string | null
          accepted_insurance?: string[] | null
          accreditations?: string[] | null
          license_document?: string | null
        }
        Update: {
          id?: string
          name?: string
          address?: string | null
          phone?: string | null
          email?: string | null
          created_at?: string
          updated_at?: string
          hospital_type?: string | null
          registration_number?: string | null
          license_number?: string | null
          country?: string | null
          state_province?: string | null
          city_town?: string | null
          street_address?: string | null
          postal_code?: string | null
          available_departments?: string[] | null
          number_of_beds?: number | null
          emergency_services?: boolean | null
          ambulance_services?: boolean | null
          pharmacy_available?: boolean | null
          operating_hours?: string | null
          accepted_insurance?: string[] | null
          accreditations?: string[] | null
          license_document?: string | null
        }
      }
      profiles: {
        Row: {
          id: string
          first_name: string | null
          last_name: string | null
          email: string
          role: 'admin' | 'doctor' | 'nurse' | 'clinician' | 'receptionist' | 'pharmacist' | 'lab_technician' | 'mortician' | 'staff'
          hospital_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          first_name?: string | null
          last_name?: string | null
          email: string
          role: 'admin' | 'doctor' | 'nurse' | 'clinician' | 'receptionist' | 'pharmacist' | 'lab_technician' | 'mortician' | 'staff'
          hospital_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          first_name?: string | null
          last_name?: string | null
          email?: string
          role?: 'admin' | 'doctor' | 'nurse' | 'clinician' | 'receptionist' | 'pharmacist' | 'lab_technician' | 'mortician' | 'staff'
          hospital_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'admin' | 'doctor' | 'nurse' | 'clinician' | 'receptionist' | 'pharmacist' | 'lab_technician' | 'mortician' | 'staff'
    }
  }
}
