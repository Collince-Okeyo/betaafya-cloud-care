
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw, FileDown, Calendar } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { format, subDays, startOfMonth, endOfMonth, formatISO } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DateRange } from 'react-day-picker';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { cn } from '@/lib/utils';

interface DailyReport {
  day: string;
  total_billed: number;
  total_received: number;
  total_pending: number;
}

const FinancialReports: React.FC = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [reportData, setReportData] = useState<DailyReport[]>([]);
  const [reportType, setReportType] = useState('daily');
  const [date, setDate] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date())
  });
  
  useEffect(() => {
    if (user?.hospital_id && date?.from && date?.to) {
      fetchReportData();
    }
  }, [user?.hospital_id, date, reportType]);
  
  const fetchReportData = async () => {
    if (!user?.hospital_id || !date?.from || !date?.to) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .rpc('get_hospital_financial_report', { 
          hospital_uuid: user.hospital_id,
          start_date: formatISO(date.from),
          end_date: formatISO(date.to || date.from)
        });
        
      if (error) throw error;
      
      setReportData(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching financial report:', error);
      setReportData([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleExport = () => {
    if (reportData.length === 0) return;
    
    // Convert data to CSV
    const headers = ['Date', 'Total Billed', 'Total Received', 'Total Pending'];
    const rows = reportData.map(item => [
      item.day,
      item.total_billed.toString(),
      item.total_received.toString(),
      item.total_pending.toString()
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `financial_report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Calculate totals
  const totals = reportData.reduce(
    (acc, item) => {
      acc.totalBilled += Number(item.total_billed) || 0;
      acc.totalReceived += Number(item.total_received) || 0;
      acc.totalPending += Number(item.total_pending) || 0;
      return acc;
    },
    { totalBilled: 0, totalReceived: 0, totalPending: 0 }
  );
  
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'KES',
    });
  };
  
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Financial Reports</CardTitle>
            <CardDescription>
              View detailed financial reports and transaction summaries
            </CardDescription>
          </div>
          <div className="flex mt-4 md:mt-0 items-center space-x-2">
            <DateRangePicker 
              date={date} 
              onDateChange={setDate} 
            />
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchReportData} 
              disabled={isLoading}
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleExport} 
              disabled={reportData.length === 0}
              title="Export CSV"
            >
              <FileDown className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : reportData.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No financial data available for the selected period.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium">Total Billed</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totals.totalBilled)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium">Total Received</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(totals.totalReceived)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium">Total Pending</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{formatCurrency(totals.totalPending)}</div>
                </CardContent>
              </Card>
            </div>
            
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Billed</TableHead>
                    <TableHead className="text-right">Received</TableHead>
                    <TableHead className="text-right">Pending</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{format(new Date(item.day), 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-right">{formatCurrency(Number(item.total_billed) || 0)}</TableCell>
                      <TableCell className="text-right text-green-600">{formatCurrency(Number(item.total_received) || 0)}</TableCell>
                      <TableCell className="text-right text-yellow-600">{formatCurrency(Number(item.total_pending) || 0)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default FinancialReports;
