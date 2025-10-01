import React from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { LoaderIcon } from 'lucide-react';
import { Hospital } from '@/components/hospital/HospitalTypes';

// Import the new form components
import HospitalBasicInfoForm from '@/components/hospital/form/HospitalBasicInfoForm';
import HospitalContactForm from '@/components/hospital/form/HospitalContactForm';
import HospitalAddressForm from '@/components/hospital/form/HospitalAddressForm';
import HospitalFacilitiesForm from '@/components/hospital/form/HospitalFacilitiesForm';
import HospitalOtherInfoForm from '@/components/hospital/form/HospitalOtherInfoForm';

interface HospitalEditFormProps {
  hospital: Hospital;
  onSubmit: (data: any) => void;
  isSubmitting: boolean;
  onCancel: () => void;
}

const HospitalEditForm: React.FC<HospitalEditFormProps> = ({
  hospital,
  onSubmit,
  isSubmitting,
  onCancel,
}) => {
  const form = useForm({
    defaultValues: {
      name: hospital.name,
      phone: hospital.phone || '',
      email: hospital.email || '',
      hospitalType: hospital.hospital_type || 'Private',
      registrationNumber: hospital.registration_number || '',
      licenseNumber: hospital.license_number || '',
      country: hospital.country || '',
      stateProvince: hospital.state_province || '',
      city: hospital.city_town || '',
      streetAddress: hospital.street_address || '',
      postalCode: hospital.postal_code || '',
      departments: hospital.available_departments || [],
      beds: hospital.number_of_beds?.toString() || '',
      emergencyServices: hospital.emergency_services || false,
      ambulanceServices: hospital.ambulance_services || false,
      pharmacyAvailable: hospital.pharmacy_available || false,
      operatingHours: hospital.operating_hours || '',
      acceptedInsurance: hospital.accepted_insurance || [],
      accreditations: hospital.accreditations || [],
    },
  });

  const handleSubmit = form.handleSubmit(onSubmit);

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <HospitalBasicInfoForm form={form} />
        <HospitalContactForm form={form} />
        <HospitalAddressForm form={form} />
        <HospitalFacilitiesForm form={form} />
        <HospitalOtherInfoForm form={form} />

        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
            {isSubmitting && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default HospitalEditForm;
