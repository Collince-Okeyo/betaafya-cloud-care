
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableHead, 
  TableCell 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { FilePlus, Search, RefreshCw, Skull } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

interface Patient {
  id: string;
  hospital_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  gender: string | null;
  contact_number: string | null;
  email: string | null;
  id_number: string | null;
  created_at: string;
  is_deceased?: boolean;
  date_of_death?: string | null;
  deceased_id?: string | null;
}

const Patients: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('name');
  
  // Fetch patients for the current hospital with deceased status
  const { data: patients, isLoading, error, refetch } = useQuery({
    queryKey: ['patients', user?.hospital_id],
    queryFn: async () => {
      if (!user?.hospital_id) {
        throw new Error('No hospital ID found');
      }
      
      // Get patients with deceased status from mortuary records
      const { data, error } = await supabase
        .from('patients')
        .select(`
          *,
          deceased_patients!left (
            id,
            date_of_death,
            status
          )
        `)
        .eq('hospital_id', user.hospital_id);
        
      if (error) {
        console.error('Error fetching patients:', error);
        throw error;
      }
      
      // Transform data to include deceased status
      const patientsWithDeceasedStatus = data?.map(patient => ({
        ...patient,
        is_deceased: patient.deceased_patients && patient.deceased_patients.length > 0,
        date_of_death: patient.deceased_patients?.[0]?.date_of_death || null,
        deceased_id: patient.deceased_patients?.[0]?.id || null
      })) || [];
      
      return patientsWithDeceasedStatus as Patient[];
    },
    enabled: !!user?.hospital_id,
  });

  // Filter patients based on search term and search type
  const filteredPatients = patients?.filter(patient => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    switch(searchType) {
      case 'name':
        return `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(searchLower);
      case 'phone':
        return patient.contact_number?.toLowerCase().includes(searchLower);
      case 'id':
        return patient.id_number?.toLowerCase().includes(searchLower);
      case 'email':
        return patient.email?.toLowerCase().includes(searchLower);
      default:
        return true;
    }
  });

  const handleViewPatient = (patientId: string) => {
    navigate(`/dashboard/patients/${patientId}`);
  };

  const handleAddPatient = () => {
    navigate('/dashboard/patients/new');
  };

  const handleSearchTypeChange = (type: string) => {
    setSearchType(type);
    setSearchTerm('');
  };

  if (error) {
    return (
      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-destructive mb-4">Error loading patients: {(error as Error).message}</p>
            <Button variant="outline" onClick={() => refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Patients</h1>
        <Button onClick={handleAddPatient}>
          <FilePlus className="mr-2 h-4 w-4" />
          Add Patient
        </Button>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="bg-background pb-3">
          <CardTitle>Patient Records</CardTitle>
          <CardDescription>
            Manage and access your hospital's patient records
          </CardDescription>
          <div className="mt-4 space-y-2">
            <div className="flex gap-2">
              <Button 
                variant={searchType === 'name' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => handleSearchTypeChange('name')}
              >
                Name
              </Button>
              <Button 
                variant={searchType === 'phone' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => handleSearchTypeChange('phone')}
              >
                Phone
              </Button>
              <Button 
                variant={searchType === 'id' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => handleSearchTypeChange('id')}
              >
                ID Number
              </Button>
              <Button 
                variant={searchType === 'email' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => handleSearchTypeChange('email')}
              >
                Email
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={`Search by ${searchType}...`}
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">Loading patients...</p>
            </div>
          ) : filteredPatients && filteredPatients.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Date of Birth</TableHead>
                  <TableHead>ID Number</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.map((patient) => (
                  <TableRow 
                    key={patient.id} 
                    className={`hover:cursor-pointer ${patient.is_deceased ? 'bg-muted/30 hover:bg-muted/50 dark:bg-muted/20 dark:hover:bg-muted/30' : ''}`} 
                    onClick={() => handleViewPatient(patient.id)}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {patient.is_deceased && <Skull className="h-4 w-4 text-muted-foreground" />}
                        {patient.first_name} {patient.last_name}
                      </div>
                    </TableCell>
                    <TableCell>
                      {patient.is_deceased ? (
                        <Badge variant="secondary" className="bg-muted text-muted-foreground">
                          <Skull className="h-3 w-3 mr-1" />
                          Deceased
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-green-700 border-green-300">
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{patient.gender || 'N/A'}</TableCell>
                    <TableCell>
                      {patient.date_of_birth 
                        ? new Date(patient.date_of_birth).toLocaleDateString() 
                        : 'N/A'}
                    </TableCell>
                    <TableCell>{patient.id_number || 'N/A'}</TableCell>
                    <TableCell>
                      {patient.contact_number || patient.email || 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" onClick={(e) => {
                        e.stopPropagation();
                        handleViewPatient(patient.id);
                      }}>
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                {searchTerm 
                  ? 'No patients matching your search' 
                  : 'No patients found. Add your first patient!'}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t py-3 px-6">
          <div className="text-sm text-muted-foreground">
            {filteredPatients?.length || 0} patient{(filteredPatients?.length || 0) !== 1 ? 's' : ''}
            {filteredPatients && (
              <span className="ml-2">
                ({filteredPatients.filter(p => p.is_deceased).length} deceased)
              </span>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-3 w-3" />
            Refresh
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Patients;
