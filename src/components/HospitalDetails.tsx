
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, MapPin, Phone, Mail, Building, HelpCircle, Clock, User, Shield, Award } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { downloadBinaryFile, getContentType } from '@/utils/fileUtils';
import { supabase } from '@/lib/supabase';

interface HospitalDetailsProps {
  hospital: {
    id: string;
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    hospital_type?: string;
    registration_number?: string;
    license_number?: string;
    country?: string;
    state_province?: string;
    city_town?: string;
    street_address?: string;
    postal_code?: string;
    available_departments?: string[];
    number_of_beds?: number;
    emergency_services?: boolean;
    ambulance_services?: boolean;
    pharmacy_available?: boolean;
    operating_hours?: string;
    accepted_insurance?: string[];
    accreditations?: string[];
    license_document?: string;
  };
}

const HospitalDetails: React.FC<HospitalDetailsProps> = ({ hospital }) => {
  const handleViewLicense = async () => {
    try {
      if (!hospital.license_document) {
        toast({
          title: "No license document",
          description: "No license document has been uploaded for this hospital.",
          variant: "destructive"
        });
        return;
      }

      // Get the file from the URL or base64 string
      if (hospital.license_document.startsWith('http')) {
        window.open(hospital.license_document, '_blank');
      } else {
        // If it's a base64 string or other format, use our new utility
        downloadBinaryFile(
          hospital.license_document,
          `${hospital.name.replace(/\s+/g, '_')}_license.pdf`,
          getContentType('license.pdf')
        );
      }
    } catch (error: any) {
      console.error('Error viewing license document:', error);
      toast({
        title: "Error viewing document",
        description: error.message || "Failed to open license document.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center">
            <Building className="mr-2 h-5 w-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Hospital Type</h3>
            <p>{hospital.hospital_type || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Registration Number</h3>
            <p>{hospital.registration_number || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">License Number</h3>
            <p>{hospital.license_number || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">License Document</h3>
            {hospital.license_document ? (
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-1"
                onClick={handleViewLicense}
              >
                <FileText className="mr-2 h-4 w-4" />
                View License
              </Button>
            ) : (
              <p>Not uploaded</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center">
            <MapPin className="mr-2 h-5 w-5" />
            Contact & Location
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Address</h3>
            <p>{hospital.address || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Country</h3>
            <p>{hospital.country || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">State/Province</h3>
            <p>{hospital.state_province || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">City/Town</h3>
            <p>{hospital.city_town || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Postal Code</h3>
            <p>{hospital.postal_code || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Phone</h3>
            <p>{hospital.phone || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Email</h3>
            <p>{hospital.email || 'Not specified'}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center">
            <HelpCircle className="mr-2 h-5 w-5" />
            Facilities & Services
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Number of Beds</h3>
            <p>{hospital.number_of_beds || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Departments</h3>
            {hospital.available_departments && hospital.available_departments.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1">
                {hospital.available_departments.map((dept, index) => (
                  <span key={index} className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                    {dept}
                  </span>
                ))}
              </div>
            ) : (
              <p>Not specified</p>
            )}
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Operating Hours</h3>
            <p>{hospital.operating_hours || 'Not specified'}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Services</h3>
            <div className="space-y-1 mt-1">
              <div className="flex items-center">
                <div className={`h-2 w-2 rounded-full mr-2 ${hospital.emergency_services ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm">Emergency Services</span>
              </div>
              <div className="flex items-center">
                <div className={`h-2 w-2 rounded-full mr-2 ${hospital.ambulance_services ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm">Ambulance Services</span>
              </div>
              <div className="flex items-center">
                <div className={`h-2 w-2 rounded-full mr-2 ${hospital.pharmacy_available ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm">Pharmacy</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center">
            <Shield className="mr-2 h-5 w-5" />
            Insurance & Accreditations
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Accepted Insurance</h3>
            {hospital.accepted_insurance && hospital.accepted_insurance.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1">
                {hospital.accepted_insurance.map((insurance, index) => (
                  <span key={index} className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                    {insurance}
                  </span>
                ))}
              </div>
            ) : (
              <p>Not specified</p>
            )}
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Accreditations</h3>
            {hospital.accreditations && hospital.accreditations.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1">
                {hospital.accreditations.map((accreditation, index) => (
                  <span key={index} className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                    {accreditation}
                  </span>
                ))}
              </div>
            ) : (
              <p>Not specified</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HospitalDetails;
