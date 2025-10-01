
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

export const createNewHospital = async (
  name: string, 
  address: string, 
  phone: string, 
  email: string,
  hospitalType: string,
  userId?: string,
  registrationNumber?: string,
  licenseNumber?: string,
  country?: string,
  stateProvince?: string,
  cityTown?: string,
  streetAddress?: string,
  postalCode?: string,
  availableDepartments?: string[],
  numberOfBeds?: number,
  emergencyServices?: boolean,
  ambulanceServices?: boolean,
  pharmacyAvailable?: boolean,
  operatingHours?: string,
  acceptedInsurance?: string[],
  accreditations?: string[],
  licenseDocument?: string | null
) => {
  try {
    console.log('Creating hospital with name:', name);
    
    if (!userId) {
      throw new Error('User ID is required to create a hospital');
    }
    
    // Use the security definer function to create the hospital and link it to the admin
    const { data, error } = await supabase.rpc(
      'create_hospital_with_admin',
      {
        admin_id: userId,
        hospital_name: name,
        hospital_address: address,
        hospital_phone: phone,
        hospital_email: email,
        hospital_type: hospitalType,
        registration_number: registrationNumber,
        license_number: licenseNumber,
        country,
        state_province: stateProvince,
        city_town: cityTown,
        street_address: streetAddress,
        postal_code: postalCode,
        available_departments: availableDepartments,
        number_of_beds: numberOfBeds,
        emergency_services: emergencyServices,
        ambulance_services: ambulanceServices,
        pharmacy_available: pharmacyAvailable,
        operating_hours: operatingHours,
        accepted_insurance: acceptedInsurance,
        accreditations,
        license_document: licenseDocument
      }
    );

    if (error) {
      console.error('Error creating hospital record:', error);
      throw error;
    }

    console.log('Hospital created successfully with ID:', data);

    // Verify that the user profile was updated with the hospital ID
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('hospital_id')
      .eq('id', userId)
      .single();
      
    if (profileError) {
      console.error('Error verifying profile update:', profileError);
    } else {
      console.log('Profile updated with hospital ID:', profileData.hospital_id);
    }

    toast({
      title: 'Hospital created',
      description: `${name} has been successfully registered`,
    });

    return { id: data };
  } catch (error: any) {
    console.error('Hospital creation error:', error);
    toast({
      title: 'Failed to create hospital',
      description: error.message || 'An error occurred',
      variant: 'destructive',
    });
    
    throw error;
  }
};

export const fetchHospitalById = async (hospitalId: string) => {
  try {
    console.log(`Fetching hospital with ID: ${hospitalId}`);
    
    // Use the security definer RPC function instead of direct query
    const { data, error } = await supabase
      .rpc('get_hospital_by_id', { hospital_uuid: hospitalId });
    
    console.log(`Query executed for hospital ID: ${hospitalId}`);
    
    if (error) {
      console.error('Error fetching hospital:', error);
      throw error;
    }
    
    console.log('Hospital data retrieved:', data);
    
    // The RPC function returns data as an array, so we need to get the first item
    if (Array.isArray(data) && data.length > 0) {
      return data[0];
    }
    
    return null;
  } catch (error: any) {
    console.error('Error fetching hospital details:', error);
    toast({
      title: 'Failed to load hospital details',
      description: error.message || 'An error occurred',
      variant: 'destructive',
    });
    return null;
  }
};

export const updateHospital = async (
  hospitalId: string,
  updates: Partial<{
    name: string;
    address: string;
    phone: string;
    email: string;
    hospital_type: string;
    registration_number: string;
    license_number: string;
    country: string;
    state_province: string;
    city_town: string;
    street_address: string;
    postal_code: string;
    available_departments: string[];
    number_of_beds: number;
    emergency_services: boolean;
    ambulance_services: boolean;
    pharmacy_available: boolean;
    operating_hours: string;
    accepted_insurance: string[];
    accreditations: string[];
  }>
) => {
  try {
    const { error } = await supabase
      .from('hospitals')
      .update(updates)
      .eq('id', hospitalId);
    
    if (error) {
      console.error('Error updating hospital:', error);
      throw error;
    }
    
    toast({
      title: 'Hospital updated',
      description: 'Hospital information has been successfully updated',
    });
    
    return true;
  } catch (error: any) {
    console.error('Error updating hospital details:', error);
    toast({
      title: 'Failed to update hospital',
      description: error.message || 'An error occurred',
      variant: 'destructive',
    });
    return false;
  }
};
