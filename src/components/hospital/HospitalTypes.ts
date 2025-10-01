
export interface Hospital {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  hospital_type: string | null;
  registration_number: string | null;
  license_number: string | null;
  country: string | null;
  state_province: string | null;
  city_town: string | null;
  street_address: string | null;
  postal_code: string | null;
  available_departments: string[] | null;
  number_of_beds: number | null;
  emergency_services: boolean | null;
  ambulance_services: boolean | null;
  pharmacy_available: boolean | null;
  operating_hours: string | null;
  accepted_insurance: string[] | null;
  accreditations: string[] | null;
  license_document: string | null;
}
