
import { useState, useEffect } from "react";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth";

export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  hospital_id: string;
  id_number?: string;
  contact_number?: string;
}

interface PatientSearchCommandProps {
  onPatientSelect: (patient: Patient) => void;
  placeholder?: string;
  className?: string;
}

const PatientSearchCommand: React.FC<PatientSearchCommandProps> = ({ 
  onPatientSelect, 
  placeholder = "Search patients...", 
  className
}) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const searchPatients = async () => {
      if (searchQuery.length < 2 || !user?.hospital_id) return;

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("patients")
          .select("id, first_name, last_name, hospital_id, id_number, contact_number")
          .eq("hospital_id", user.hospital_id)
          .or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%,id_number.ilike.%${searchQuery}%,contact_number.ilike.%${searchQuery}%`)
          .limit(10);

        if (error) throw error;
        setPatients(data || []);
      } catch (error) {
        console.error("Error searching patients:", error);
        setPatients([]);
      } finally {
        setLoading(false);
      }
    };

    // Use a debounce to avoid too many requests
    const timeoutId = setTimeout(searchPatients, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, user?.hospital_id]);

  const handleSelect = (patient: Patient) => {
    onPatientSelect(patient);
    setSearchQuery("");
  };

  return (
    <Command className={className}>
      <CommandInput 
        placeholder={placeholder} 
        value={searchQuery} 
        onValueChange={setSearchQuery} 
      />
      <CommandList>
        <CommandEmpty>
          {loading ? "Searching..." : "No patients found. Try a different search."}
        </CommandEmpty>
        {patients.length > 0 && (
          <CommandGroup heading="Patients">
            {patients.map((patient) => (
              <CommandItem
                key={patient.id}
                value={`${patient.first_name} ${patient.last_name} ${patient.id_number || ''}`}
                onSelect={() => handleSelect(patient)}
              >
                <div>
                  <div className="font-medium">
                    {patient.first_name} {patient.last_name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {patient.id_number ? `ID: ${patient.id_number}` : ''} 
                    {patient.contact_number ? ` • Phone: ${patient.contact_number}` : ''}
                  </div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  );
};

export default PatientSearchCommand;
