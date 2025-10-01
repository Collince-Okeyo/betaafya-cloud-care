import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  ClipboardList,
  Thermometer,
  Award,
  CreditCard,
  Clock,
  BadgeCheck,
  Users,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { Hospital } from '@/components/hospital/HospitalTypes';
import { User } from '@/context/auth/types';
import { Button } from '@/components/ui/button';

interface HospitalOverviewProps {
  hospital: Hospital;
  user: User | null;
}

const HospitalOverview: React.FC<HospitalOverviewProps> = ({
  hospital,
  user,
}) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-primary/5 pb-3">
        <CardTitle className="text-2xl flex items-center">
          <Building2 className="mr-2 h-6 w-6" />
          {hospital.name}
        </CardTitle>
        <CardDescription>
          {hospital.hospital_type || "Hospital"} {/* • ID:{" "} */}
          {/* {hospital.id.substring(0, 8)} */}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="font-medium mb-3 text-lg flex items-center">
              <BadgeCheck className="mr-2 h-5 w-5 text-primary" />
              Hospital Information
            </h3>
            <div className="space-y-2">
              <p className="text-sm flex flex-col sm:flex-row sm:items-center gap-1">
                <span className="font-medium w-full sm:w-36">Hospital Type:</span>
                <span>{hospital.hospital_type || "Private"}</span>
              </p>
              <p className="text-sm flex flex-col sm:flex-row sm:items-center gap-1">
                <span className="font-medium w-full sm:w-36">Registration Number:</span>
                <span>{hospital.registration_number || "N/A"}</span>
              </p>
              <p className="text-sm flex flex-col sm:flex-row sm:items-center gap-1">
                <span className="font-medium w-full sm:w-36">License Number:</span>
                <span>{hospital.license_number || "N/A"}</span>
              </p>
              {hospital.license_document && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                  <span className="font-medium w-full sm:w-36">License Document:</span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex items-center gap-1 text-xs w-full sm:w-auto"
                    asChild
                  >
                    <a 
                      href={hospital.license_document} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      View License
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </Button>
                </div>
              )}
              {hospital.accreditations && hospital.accreditations.length > 0 && (
                <div className="text-sm">
                  <span className="font-medium">Accreditations:</span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {hospital.accreditations.map((accreditation, idx) => (
                      <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        <Award className="mr-1 h-3 w-3" />
                        {accreditation}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-3 text-lg flex items-center">
              <Phone className="mr-2 h-5 w-5 text-primary" />
              Contact Information
            </h3>
            <div className="space-y-3 bg-muted/20 p-4 rounded-lg">
              <p className="text-sm flex items-center">
                <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                <span>{hospital.phone || "No phone number"}</span>
              </p>
              <p className="text-sm flex items-center">
                <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                <span>{hospital.email || "No email address"}</span>
              </p>
              <p className="text-sm flex items-start">
                <MapPin className="mr-2 h-4 w-4 mt-0.5 text-muted-foreground" />
                <span>
                  {hospital.street_address ? (
                    <>
                      {hospital.street_address}
                      <br />
                      {hospital.city_town}, {hospital.state_province}{" "}
                      {hospital.postal_code}
                      <br />
                      {hospital.country}
                    </>
                  ) : (
                    hospital.address || "No address available"
                  )}
                </span>
              </p>
              {hospital.operating_hours && (
                <p className="text-sm flex items-start">
                  <Clock className="mr-2 h-4 w-4 mt-0.5 text-muted-foreground" />
                  <span className="whitespace-pre-line">
                    {hospital.operating_hours}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 border-t pt-6">
          <h3 className="font-medium mb-3 text-lg flex items-center">
            <Thermometer className="mr-2 h-5 w-5 text-primary" />
            Medical Facilities & Services
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="bg-background/50 hover:bg-background/80 transition-colors">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-base flex items-center">
                  <ClipboardList className="mr-2 h-4 w-4 text-primary" />{" "}
                  Departments
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {hospital.available_departments &&
                hospital.available_departments.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {hospital.available_departments.map((dept, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-secondary/70 text-secondary-foreground"
                      >
                        {dept}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No departments listed
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-background/50 hover:bg-background/80 transition-colors">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-base flex items-center">
                  <Thermometer className="mr-2 h-4 w-4 text-primary" />{" "}
                  Facilities
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <ul className="text-sm space-y-2">
                  <li className="flex justify-between border-b pb-1">
                    <span>Number of Beds:</span>
                    <span className="font-medium">
                      {hospital.number_of_beds || "N/A"}
                    </span>
                  </li>
                  <li className="flex justify-between border-b pb-1">
                    <span>Emergency Services:</span>
                    <span
                      className={`font-medium ${
                        hospital.emergency_services
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {hospital.emergency_services
                        ? "Available"
                        : "Not Available"}
                    </span>
                  </li>
                  <li className="flex justify-between border-b pb-1">
                    <span>Ambulance Services:</span>
                    <span
                      className={`font-medium ${
                        hospital.ambulance_services
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {hospital.ambulance_services
                        ? "Available"
                        : "Not Available"}
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span>Pharmacy:</span>
                    <span
                      className={`font-medium ${
                        hospital.pharmacy_available
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      {hospital.pharmacy_available
                        ? "Available"
                        : "Not Available"}
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-background/50 hover:bg-background/80 transition-colors">
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-base flex items-center">
                  <CreditCard className="mr-2 h-4 w-4 text-primary" /> Insurance
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {hospital.accepted_insurance &&
                hospital.accepted_insurance.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {hospital.accepted_insurance.map((insurance, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-secondary/70 text-secondary-foreground"
                      >
                        {insurance}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No insurance providers listed
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-6 border-t pt-6">
          <h3 className="font-medium mb-3 text-lg flex items-center">
            <Users className="mr-2 h-5 w-5 text-primary" />
            Administrator
          </h3>
          <div className="bg-muted/20 p-4 rounded-lg">
            <p className="text-sm mb-1">
              <span className="font-medium">Name:</span>{" "}
              {user?.name || "Not available"}
            </p>
            <p className="text-sm">
              <span className="font-medium">Email:</span> {user?.email}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HospitalOverview;
