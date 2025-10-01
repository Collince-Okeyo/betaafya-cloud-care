
import React, { useState } from 'react';
import { useAuth } from '@/context/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, CreditCard, BarChart4, FileText, Receipt } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import BillingForm from '@/components/billing/BillingForm';
import BillingList from '@/components/billing/BillingList';
import FinancialReports from '@/components/billing/FinancialReports';
import BillingAnalytics from '@/components/billing/BillingAnalytics';

const BillingDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('billing');
  
  // Only allow admins and accountants to access this page
  if (user?.role !== 'admin' && user?.role !== 'accountant') {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You do not have permission to access this page.
          </AlertDescription>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate('/dashboard')}
          >
            Return to Dashboard
          </Button>
        </Alert>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing & Finance</h1>
        <p className="text-muted-foreground mt-1">
          Manage billing, financial reports, and payment transactions
        </p>
      </div>
      
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="billing" className="flex items-center">
            <Receipt className="mr-2 h-4 w-4" />
            Billing
          </TabsTrigger>
          <TabsTrigger value="payments" className="flex items-center">
            <CreditCard className="mr-2 h-4 w-4" />
            Payments
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center">
            <FileText className="mr-2 h-4 w-4" />
            Reports
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center">
            <BarChart4 className="mr-2 h-4 w-4" />
            Financial Analytics
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="billing" className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <BillingForm />
            <BillingList />
          </div>
        </TabsContent>
        
        <TabsContent value="payments" className="mt-6 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment Transactions</CardTitle>
              <CardDescription>
                View and manage payment transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center p-8">
                <Button onClick={() => navigate('/dashboard/payments')}>
                  Go to Payments Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reports" className="mt-6 space-y-4">
          <FinancialReports />
        </TabsContent>
        
        <TabsContent value="analytics" className="mt-6 space-y-4">
          <BillingAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BillingDashboard;
