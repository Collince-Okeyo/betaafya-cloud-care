
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/auth";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Microscope, Search, Plus } from "lucide-react";
import { format } from "date-fns";
import RecordLabResultDialog from "./RecordLabResultDialog";

interface LabTestsListProps {
  status: "pending" | "completed";
}

interface LabResult {
  id: string;
  patient_id: string;
  patient_name: string;
  technician_id: string;
  technician_name: string;
  test_type: string;
  result: string;
  normal_range: string | null;
  notes: string | null;
  created_at: string;
}

const LabTestsList: React.FC<LabTestsListProps> = ({ status }) => {
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchLabResults = async () => {
      if (!user?.hospital_id) return;
      
      try {
        const { data, error } = await supabase.rpc(
          'get_hospital_lab_results',
          { hospital_uuid: user.hospital_id }
        );
        
        if (error) throw error;
        
        setLabResults(data || []);
      } catch (error) {
        console.error('Error fetching lab results:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchLabResults();
  }, [user?.hospital_id, isDialogOpen]);
  
  // Filter results by search query and status
  const filteredResults = labResults.filter(result => {
    const matchesSearch = 
      searchQuery === '' || 
      result.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.test_type.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });
  
  const handleRecordResult = (patientId?: string) => {
    if (patientId) {
      setSelectedPatient({ id: patientId });
    } else {
      setSelectedPatient(null);
    }
    setIsDialogOpen(true);
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search patients or tests..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <Button onClick={() => handleRecordResult()}>
          <Plus className="mr-2 h-4 w-4" />
          Record Lab Result
        </Button>
      </div>
      
      <Card>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient Name</TableHead>
                <TableHead>Test Type</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Normal Range</TableHead>
                <TableHead>Recorded By</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <Microscope className="h-10 w-10 animate-pulse mb-2" />
                      <p>Loading lab results...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredResults.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <Microscope className="h-10 w-10 mb-2" />
                      <p>No lab results found</p>
                      <Button 
                        variant="outline" 
                        className="mt-4" 
                        onClick={() => handleRecordResult()}
                      >
                        Record New Result
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredResults.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell>{result.patient_name}</TableCell>
                    <TableCell>{result.test_type}</TableCell>
                    <TableCell>{result.result}</TableCell>
                    <TableCell>{result.normal_range || '-'}</TableCell>
                    <TableCell>{result.technician_name}</TableCell>
                    <TableCell>{format(new Date(result.created_at), 'MMM dd, yyyy HH:mm')}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
      
      <RecordLabResultDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        patientId={selectedPatient?.id} 
      />
    </div>
  );
};

export default LabTestsList;
