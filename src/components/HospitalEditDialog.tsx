import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { Edit } from 'lucide-react';
import HospitalEditForm from './HospitalEditForm';
import { Hospital } from '@/components/hospital/HospitalTypes';

interface HospitalEditDialogProps {
  hospital: Hospital;
  onUpdate: () => void;
}

const HospitalEditDialog: React.FC<HospitalEditDialogProps> = ({ hospital, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  console.log('Rendering HospitalEditDialog with hospital:', hospital);

  const handleSubmit = async (formData: any) => {
    console.log('Submitting edit form with data:', formData);
    setIsSubmitting(true);
    try {
      // Using the secure RPC function instead of direct update
      const { data, error } = await supabase.rpc('update_hospital_safely', {
        hospital_id: hospital.id,
        hospital_name: formData.name,
        hospital_phone: formData.phone,
        hospital_email: formData.email,
        hospital_type: formData.hospitalType,
        registration_number: formData.registrationNumber,
        license_number: formData.licenseNumber,
        country: formData.country,
        state_province: formData.stateProvince,
        city_town: formData.city,
        street_address: formData.streetAddress,
        postal_code: formData.postalCode,
        available_departments: formData.departments,
        number_of_beds: formData.beds ? parseInt(formData.beds) : null,
        emergency_services: formData.emergencyServices,
        ambulance_services: formData.ambulanceServices,
        pharmacy_available: formData.pharmacyAvailable,
        operating_hours: formData.operatingHours,
        accepted_insurance: formData.acceptedInsurance,
        accreditations: formData.accreditations
      });

      if (error) throw error;

      console.log('Hospital updated successfully');
      toast({
        title: 'Hospital updated',
        description: 'Hospital information has been successfully updated',
      });
      setOpen(false);
      onUpdate();
    } catch (error: any) {
      console.error('Error updating hospital:', error);
      toast({
        title: 'Failed to update hospital',
        description: error.message || 'An error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button 
        onClick={() => {
          console.log('Edit button clicked');
          setOpen(true);
        }} 
        variant="outline" 
        className="flex items-center gap-1 w-full sm:w-auto"
      >
        <Edit className="h-4 w-4" />
        <span className="whitespace-nowrap">Edit Hospital Information</span>
      </Button>

      <Dialog open={open} onOpenChange={(isOpen) => {
        console.log('Dialog open state changing to:', isOpen);
        setOpen(isOpen);
      }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle>Edit Hospital Information</DialogTitle>
            <DialogDescription>
              Update your hospital details. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <HospitalEditForm
              hospital={hospital}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              onCancel={() => setOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HospitalEditDialog;
