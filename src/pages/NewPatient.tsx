
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth";
import { supabase } from "@/lib/supabase";
import { PatientForm, PatientFormValues } from "@/components/patient/PatientForm";
import { useToast } from "@/hooks/use-toast";

export default function NewPatient() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleCreatePatient = async (data: PatientFormValues) => {
    if (!user?.hospital_id) {
      toast({
        title: "Error",
        description: "Hospital information not found. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Transform allergies from string array to proper array if needed
      const allergies = Array.isArray(data.allergies) 
        ? data.allergies 
        : data.allergies 
          ? [data.allergies] 
          : [];

      const { data: newPatient, error } = await supabase.from("patients").insert({
        hospital_id: user.hospital_id,
        first_name: data.first_name,
        last_name: data.last_name,
        id_number: data.id_number,
        date_of_birth: data.date_of_birth,
        gender: data.gender,
        contact_number: data.contact_number,
        email: data.email || null,
        address: data.address || null,
        emergency_contact_name: data.emergency_contact_name || null,
        emergency_contact_number: data.emergency_contact_number || null,
        insurance_provider: data.insurance_provider || null,
        insurance_policy_number: data.insurance_policy_number || null,
        blood_type: data.blood_type || null,
        allergies: allergies,
        created_by: user.id
      }).select().single();

      if (error) throw error;

      toast({
        title: "Patient created",
        description: `Patient ${data.first_name} ${data.last_name} has been created successfully.`,
      });

      navigate(`/dashboard/patients/${newPatient.id}`);
    } catch (error: any) {
      console.error("Error creating patient:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create patient. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Patient</h1>
        <p className="text-muted-foreground">Enter patient details to create a new record.</p>
      </div>
      
      <div className="p-6 bg-card rounded-lg border">
        <PatientForm onSubmit={handleCreatePatient} isSubmitting={isSubmitting} />
      </div>
    </div>
  );
}
