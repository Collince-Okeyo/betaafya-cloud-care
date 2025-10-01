
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth";
import { Patient } from "./types";

interface PatientSearchProps {
  onPatientSelect?: (patient: Patient) => void;
}

export default function PatientSearch({ onPatientSelect }: PatientSearchProps = {}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<"name" | "phone" | "id">("name");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim() || !user?.hospital_id) return;

    setLoading(true);
    setSearched(true);

    try {
      let query = supabase
        .from("patients")
        .select("*")
        .eq("hospital_id", user.hospital_id);

      // Apply the appropriate filter based on search type
      if (searchType === "name") {
        query = query.or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%`);
      } else if (searchType === "phone") {
        query = query.ilike("contact_number", `%${searchQuery}%`);
      } else if (searchType === "id") {
        query = query.ilike("id_number", `%${searchQuery}%`);
      }

      const { data, error } = await query.limit(20);

      if (error) throw error;
      setPatients(data as Patient[]);
    } catch (error) {
      console.error("Error searching patients:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleViewPatient = (patientId: string) => {
    navigate(`/dashboard/patients/${patientId}`);
  };

  const handleSelectPatient = (patient: Patient) => {
    if (onPatientSelect) {
      onPatientSelect(patient);
    } else {
      handleViewPatient(patient.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder={
                  searchType === "name" ? "Search by name..." :
                  searchType === "phone" ? "Search by phone number..." :
                  "Search by ID number..."
                }
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyPress}
              />
            </div>
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Search"}
            </Button>
          </div>
        </div>
        
        <Tabs 
          defaultValue="name" 
          value={searchType}
          onValueChange={(value) => setSearchType(value as "name" | "phone" | "id")}
          className="w-full sm:w-auto"
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="name">Name</TabsTrigger>
            <TabsTrigger value="phone">Phone</TabsTrigger>
            <TabsTrigger value="id">ID Number</TabsTrigger>
          </TabsList>
        </Tabs>
        
        {!onPatientSelect && (
          <Button onClick={() => navigate("/dashboard/patients/new")} className="flex gap-2 whitespace-nowrap">
            <Plus className="h-4 w-4" /> New Patient
          </Button>
        )}
      </div>
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>ID Number</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Date of Birth</TableHead>
                <TableHead>Contact Number</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patients.length === 0 && searched ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-6">
                    No patients found. Try a different search term or
                    {!onPatientSelect && (
                      <Button variant="link" onClick={() => navigate("/dashboard/patients/new")}>
                        register a new patient
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                patients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      {patient.first_name} {patient.last_name}
                    </TableCell>
                    <TableCell>{patient.id_number || "-"}</TableCell>
                    <TableCell>{patient.gender || "-"}</TableCell>
                    <TableCell>
                      {patient.date_of_birth
                        ? new Date(patient.date_of_birth).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell>{patient.contact_number || "-"}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" onClick={() => handleSelectPatient(patient)}>
                        {onPatientSelect ? "Select" : "View"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
              {!searched && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-6">
                    Search for patients by name, phone number, or ID number
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
