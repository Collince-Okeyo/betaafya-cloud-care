
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { format } from 'date-fns';

interface BillingRecord {
  id: string;
  patient_id: string;
  patient_name: string;
  service_name: string;
  amount: number;
  billing_date: string;
  payment_status: string;
  invoice_number: string | null;
  created_at: string;
}

const BillingList: React.FC = () => {
  const { user } = useAuth();
  const [billingRecords, setBillingRecords] = useState<BillingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    if (user?.hospital_id) {
      fetchBillingRecords();
    }
  }, [user?.hospital_id]);
  
  const fetchBillingRecords = async () => {
    if (!user?.hospital_id) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .rpc('get_hospital_billing_records', { hospital_uuid: user.hospital_id });
        
      if (error) throw error;
      
      setBillingRecords(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching billing records:', error);
      setBillingRecords([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const filteredRecords = billingRecords.filter(record => {
    const searchTerm = searchQuery.toLowerCase();
    return (
      record.patient_name.toLowerCase().includes(searchTerm) ||
      record.service_name.toLowerCase().includes(searchTerm) ||
      record.payment_status.toLowerCase().includes(searchTerm)
    );
  });
  
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'cancelled': return 'bg-red-500';
      case 'refunded': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };
  
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Billing Records</CardTitle>
            <CardDescription>View and manage billing records</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchBillingRecords} disabled={isLoading}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search records..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchQuery ? 'No records match your search.' : 'No billing records found.'}
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.slice(0, 10).map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.patient_name}</TableCell>
                    <TableCell>{record.service_name}</TableCell>
                    <TableCell className="text-right">{record.amount.toLocaleString('en-US', { 
                      style: 'currency',
                      currency: 'KES'
                    })}</TableCell>
                    <TableCell>{format(new Date(record.billing_date), 'MMM dd, yyyy')}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(record.payment_status)}>
                        {record.payment_status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BillingList;
