
import React from 'react';
import { PatientTabProps } from '../types';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Phone, Mail, User } from 'lucide-react';

const PatientContactTab: React.FC<PatientTabProps> = ({ patient }) => {
  // Ensure patient object is defined with proper default values
  const safePatient = patient || {
    id: '',
    hospital_id: '',
    first_name: '',
    last_name: '',
    date_of_birth: null,
    gender: null,
    contact_number: null,
    email: null,
    address: null,
    emergency_contact_name: null,
    emergency_contact_number: null,
    insurance_provider: null,
    insurance_policy_number: null,
    blood_type: null,
    allergies: [],
    created_at: '',
    updated_at: '',
    created_by: '',
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
          <div className="space-y-4">
            <div className="flex items-start">
              <Phone className="h-5 w-5 text-muted-foreground mr-3 mt-0.5" />
              <div>
                <p className="font-medium">Phone</p>
                <p className="text-muted-foreground">{safePatient.contact_number || 'Not provided'}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <Mail className="h-5 w-5 text-muted-foreground mr-3 mt-0.5" />
              <div>
                <p className="font-medium">Email</p>
                <p className="text-muted-foreground">{safePatient.email || 'Not provided'}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <MapPin className="h-5 w-5 text-muted-foreground mr-3 mt-0.5" />
              <div>
                <p className="font-medium">Address</p>
                <p className="text-muted-foreground">{safePatient.address || 'Not provided'}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Emergency Contact</h3>
          {safePatient.emergency_contact_name ? (
            <div className="space-y-4">
              <div className="flex items-start">
                <User className="h-5 w-5 text-muted-foreground mr-3 mt-0.5" />
                <div>
                  <p className="font-medium">Name</p>
                  <p className="text-muted-foreground">{safePatient.emergency_contact_name}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <Phone className="h-5 w-5 text-muted-foreground mr-3 mt-0.5" />
                <div>
                  <p className="font-medium">Phone</p>
                  <p className="text-muted-foreground">{safePatient.emergency_contact_number || 'Not provided'}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No emergency contact provided</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientContactTab;
