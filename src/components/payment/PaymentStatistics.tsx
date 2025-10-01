
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useHospitalPayments } from '../patient/payment/hooks';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

// Define the types for chart data
interface DailyTotal {
  date: string;
  total: number;
  displayDate: string;
}

interface PaymentMethodData {
  name: string;
  value: number;
  count: number;
}

const PaymentStatistics: React.FC = () => {
  const { payments, isLoading } = useHospitalPayments();

  if (isLoading) {
    return <div className="py-10 text-center text-muted-foreground">Loading payment statistics...</div>;
  }

  if (!payments || payments.length === 0) {
    return <div className="py-10 text-center text-muted-foreground">No payment data available for analysis</div>;
  }

  // Prepare data for charts - last 7 days of payments
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0]; // YYYY-MM-DD format
  }).reverse();

  const dailyTotals: DailyTotal[] = last7Days.map(date => {
    const dayPayments = payments.filter(p => 
      new Date(p.created_at).toISOString().split('T')[0] === date
    );
    const total = dayPayments.reduce((sum, p) => sum + Number(p.amount), 0);
    return {
      date,
      total,
      displayDate: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    };
  });

  // Payment method distribution
  const paymentMethodsData: Record<string, PaymentMethodData> = payments.reduce((acc: Record<string, PaymentMethodData>, payment) => {
    const method = payment.payment_method || 'Other';
    const displayMethod = method === 'mpesa' ? 'M-Pesa' : 
                          method === 'card' ? 'Card' : 
                          method === 'cash' ? 'Cash' : 
                          method === 'insurance' ? 'Insurance' : 
                          'Other';
                          
    if (!acc[displayMethod]) {
      acc[displayMethod] = {
        name: displayMethod,
        value: 0,
        count: 0
      };
    }
    acc[displayMethod].value += Number(payment.amount);
    acc[displayMethod].count += 1;
    return acc;
  }, {});
  
  const paymentMethodsChartData: PaymentMethodData[] = Object.values(paymentMethodsData);

  // Calculate totals
  const totalAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const totalTransactions = payments.length;
  const averageTransaction = totalAmount / totalTransactions || 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">KES {totalAmount.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">{totalTransactions} transactions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Average Transaction</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">KES {averageTransaction.toFixed(2)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Most Popular Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            {paymentMethodsChartData.length > 0 ? (
              <>
                <p className="text-3xl font-bold">{paymentMethodsChartData.sort((a, b) => b.count - a.count)[0].name}</p>
                <p className="text-sm text-muted-foreground">
                  {paymentMethodsChartData.sort((a, b) => b.count - a.count)[0].count} transactions
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">No data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyTotals}
                  margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="displayDate" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number) => [`KES ${value.toFixed(2)}`, 'Amount']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Bar dataKey="total" fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethodsChartData}
                    nameKey="name"
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={40}
                    label={(entry) => `${entry.name}: ${(entry.percent * 100).toFixed(0)}%`}
                  >
                    {paymentMethodsChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `KES ${value.toFixed(2)}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentStatistics;
