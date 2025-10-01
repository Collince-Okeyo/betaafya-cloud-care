
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Search, Plus, Eye, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { format } from 'date-fns';
import RecordLabResultDialog from '@/components/lab/RecordLabResultDialog';
import LabResultDetailsDialog from '@/components/lab/LabResultDetailsDialog';

interface LabResult {
  id: string;
  patient_id: string;
  test_type: string;
  result: string;
  normal_range?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  technician_id: string;
  hospital_id: string;
  patient_name?: string;
  technician_name?: string;
}

const LabDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecordDialogOpen, setIsRecordDialogOpen] = useState(false);
  const [selectedLabResult, setSelectedLabResult] = useState<LabResult | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  // Fetch lab results
  const { data: labResults, isLoading, refetch } = useQuery({
    queryKey: ['lab-results', user?.hospital_id],
    queryFn: async () => {
      if (!user?.hospital_id) return [];
      
      const { data, error } = await supabase
        .from('lab_results')
        .select(`
          *,
          patients!inner(first_name, last_name),
          profiles!lab_results_technician_id_fkey(first_name, last_name)
        `)
        .eq('hospital_id', user.hospital_id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      return data?.map(result => ({
        ...result,
        patient_name: `${result.patients.first_name} ${result.patients.last_name}`,
        technician_name: result.profiles ? `${result.profiles.first_name || ''} ${result.profiles.last_name || ''}`.trim() : undefined
      })) || [];
    },
    enabled: !!user?.hospital_id,
  });

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleViewDetails = (labResult: LabResult) => {
    setSelectedLabResult(labResult);
    setIsDetailsDialogOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    setIsRecordDialogOpen(open);
    // Refetch data when dialog closes to show new results
    if (!open) {
      refetch();
    }
  };

  // Filter results based on search
  const filteredResults = labResults?.filter(result =>
    result.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    result.test_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    result.result.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const pendingResults = filteredResults.filter(r => !r.result || r.result.trim() === '');
  const completedResults = filteredResults.filter(r => r.result && r.result.trim() !== '');
  const abnormalResults = completedResults.filter(r => r.normal_range && !isResultNormal(r.result, r.normal_range));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <Button variant="outline" size="icon" onClick={handleBack} className="mr-4">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Laboratory</h1>
            <p className="text-muted-foreground mt-1">
              Manage lab tests and results
            </p>
          </div>
        </div>
        <Button onClick={() => setIsRecordDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Record Result
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Total Results</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{filteredResults.length}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-orange-600">{pendingResults.length}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{completedResults.length}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Abnormal</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{abnormalResults.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search results..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Results Table */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Results ({filteredResults.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pendingResults.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedResults.length})</TabsTrigger>
          <TabsTrigger value="abnormal">Abnormal ({abnormalResults.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <LabResultsTable 
            results={filteredResults} 
            isLoading={isLoading} 
            onViewDetails={handleViewDetails} 
          />
        </TabsContent>

        <TabsContent value="pending">
          <LabResultsTable 
            results={pendingResults} 
            isLoading={isLoading} 
            onViewDetails={handleViewDetails} 
          />
        </TabsContent>

        <TabsContent value="completed">
          <LabResultsTable 
            results={completedResults} 
            isLoading={isLoading} 
            onViewDetails={handleViewDetails} 
          />
        </TabsContent>

        <TabsContent value="abnormal">
          <LabResultsTable 
            results={abnormalResults} 
            isLoading={isLoading} 
            onViewDetails={handleViewDetails} 
          />
        </TabsContent>
      </Tabs>

      <RecordLabResultDialog
        open={isRecordDialogOpen}
        onOpenChange={handleDialogClose}
      />

      <LabResultDetailsDialog
        isOpen={isDetailsDialogOpen}
        onClose={() => setIsDetailsDialogOpen(false)}
        labResult={selectedLabResult}
      />
    </div>
  );
};

// Lab Results Table Component
interface LabResultsTableProps {
  results: LabResult[];
  isLoading: boolean;
  onViewDetails: (result: LabResult) => void;
}

const LabResultsTable: React.FC<LabResultsTableProps> = ({ results, isLoading, onViewDetails }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center p-8 border rounded-md">
        <p className="text-muted-foreground">No lab results found</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Test Type</TableHead>
            <TableHead>Result</TableHead>
            <TableHead>Normal Range</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Technician</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((result) => (
            <TableRow key={result.id}>
              <TableCell>{result.patient_name}</TableCell>
              <TableCell>{result.test_type}</TableCell>
              <TableCell>{result.result || 'Pending'}</TableCell>
              <TableCell>{result.normal_range || 'N/A'}</TableCell>
              <TableCell>
                {result.result ? (
                  result.normal_range && !isResultNormal(result.result, result.normal_range) ? (
                    <Badge variant="destructive">Abnormal</Badge>
                  ) : (
                    <Badge variant="default" className="bg-green-500">Normal</Badge>
                  )
                ) : (
                  <Badge variant="outline">Pending</Badge>
                )}
              </TableCell>
              <TableCell>{format(new Date(result.created_at), 'MMM dd, yyyy')}</TableCell>
              <TableCell>{result.technician_name || 'Unknown'}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewDetails(result)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

// Helper function to determine if a result is normal
function isResultNormal(result: string, normalRange: string): boolean {
  const numericResult = parseFloat(result);
  if (isNaN(numericResult)) return true;
  
  const rangePattern = /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/;
  const match = normalRange.match(rangePattern);
  
  if (match) {
    const min = parseFloat(match[1]);
    const max = parseFloat(match[2]);
    return numericResult >= min && numericResult <= max;
  }
  
  return true;
}

export default LabDashboard;
