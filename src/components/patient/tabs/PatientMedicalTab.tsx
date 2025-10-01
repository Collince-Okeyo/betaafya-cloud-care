
import React from 'react';
import { PatientTabProps } from '../types';
import { Card, CardContent } from '@/components/ui/card';

const PatientMedicalTab: React.FC<PatientTabProps> = ({ patient }) => {
  // Add safe check for allergies with default to empty array
  const allergies = patient.allergies || [];
  
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Medical Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Blood Type</p>
              <p>{patient.blood_type || 'Unknown'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Gender</p>
              <p>{patient.gender || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
              <p>{patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'Not specified'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Allergies</h3>
          {allergies.length > 0 ? (
            <ul className="list-disc list-inside">
              {allergies.map((allergy, index) => (
                <li key={index}>{allergy}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No known allergies</p>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Insurance Information</h3>
          {patient.insurance_provider ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Provider</p>
                <p>{patient.insurance_provider}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Policy Number</p>
                <p>{patient.insurance_policy_number || 'Not provided'}</p>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No insurance information provided</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientMedicalTab;
