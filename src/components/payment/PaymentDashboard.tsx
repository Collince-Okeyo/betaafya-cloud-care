import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Download, Search } from 'lucide-react';
import { useHospitalPayments } from '../patient/payment/hooks';
import { Payment } from '../patient/payment/types';

const PaymentDashboard: React.FC = () => {
  const { payments, isLoading, error, refetch } = useHospitalPayments();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPayments = payments?.filter(payment => 
    payment.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.payment_method?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.initiator_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'refunded':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const generateCSV = () => {
    if (!payments || payments.length === 0) return;

    const headers = ['Date', 'Patient', 'Amount', 'Currency', 'Payment Method', 'Status', 'Initiated By', 'Description'];
    
    const csvRows = [
      headers.join(','),
      ...payments.map(payment => [
        format(new Date(payment.created_at), 'yyyy-MM-dd'),
        payment.patient_name,
        payment.amount,
        payment.currency,
        payment.payment_method || 'N/A',
        payment.status,
        payment.initiator_name,
        `"${(payment.description || 'N/A').replace(/"/g, '""')}"`
      ].join(','))
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `payments_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const calculateStatistics = (payments: Payment[]) => {
    const totalAmount = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    const completedPayments = payments.filter(p => p.status === 'completed');
    const pendingPayments = payments.filter(p => p.status === 'pending');
    const completedAmount = completedPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    
    return {
      totalTransactions: payments.length,
      totalAmount,
      completedTransactions: completedPayments.length,
      completedAmount,
      pendingTransactions: pendingPayments.length,
    };
  };

  const stats = payments ? calculateStatistics(payments) : null;

  if (error) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-md text-red-700">
        <p className="font-semibold">Error loading payment dashboard</p>
        <p className="text-sm">{(error as Error).message}</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-2"
          onClick={() => refetch()}
        >
          <RefreshCw className="mr-2 h-3 w-3" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Payment Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateCSV} disabled={!payments || payments.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Total Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.totalTransactions}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Total Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">KES {stats.totalAmount.toFixed(2)}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Completed Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.completedTransactions}</p>
              <p className="text-sm text-muted-foreground">KES {stats.completedAmount.toFixed(2)}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Pending Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.pendingTransactions}</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="overflow-hidden">
        <CardHeader className="bg-background pb-3">
          <CardTitle>Payment Transactions</CardTitle>
          <CardDescription>
            View and filter all payment transactions
          </CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search transactions..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">Loading payment transactions...</p>
            </div>
          ) : filteredPayments && filteredPayments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Initiated By</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      {format(new Date(payment.created_at), 'PPP')}
                    </TableCell>
                    <TableCell className="font-medium">
                      {payment.patient_name}
                    </TableCell>
                    <TableCell>
                      {payment.currency} {payment.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {payment.payment_method ? (
                        payment.payment_method === 'mpesa' ? 'M-Pesa' : 
                        payment.payment_method === 'airtel_money' ? 'Airtel Money' : 
                        payment.payment_method === 'card' ? 'Card' : 
                        payment.payment_method
                      ) : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(payment.status)}>
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>{payment.initiator_name}</TableCell>
                    <TableCell>{payment.description || 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                {searchTerm 
                  ? 'No payments matching your search' 
                  : 'No payment transactions found'}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between border-t py-3 px-6">
          <div className="text-sm text-muted-foreground">
            {filteredPayments?.length || 0} transaction{(filteredPayments?.length || 0) !== 1 ? 's' : ''}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default PaymentDashboard;
