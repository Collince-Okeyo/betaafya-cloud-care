import React from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Layers, SendHorizonal, ArrowLeftRight, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/auth';
import { useReferrals } from './useReferrals';

const ReferralSetup: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { 
    incomingReferrals, 
    isLoadingIncomingReferrals,
    outgoingReferrals,
    isLoadingOutgoingReferrals,
    refetchIncomingReferrals,
    refetchOutgoingReferrals
  } = useReferrals();

  const handleRefresh = () => {
    refetchIncomingReferrals();
    refetchOutgoingReferrals();
  };

  const handleViewReferrals = () => {
    navigate('/dashboard/referrals');
  };
  
  // Count urgent referrals
  const urgentIncoming = incomingReferrals?.filter(r => r.urgency === 'urgent' || r.urgency === 'emergency')?.length || 0;
  const urgentOutgoing = outgoingReferrals?.filter(r => r.urgency === 'urgent' || r.urgency === 'emergency')?.length || 0;
  
  // Count pending referrals
  const pendingIncoming = incomingReferrals?.filter(r => r.status === 'pending')?.length || 0;
  const pendingOutgoing = outgoingReferrals?.filter(r => r.status === 'pending')?.length || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowLeftRight className="h-5 w-5" />
          Referrals Management
        </CardTitle>
        <CardDescription>
          Manage patient referrals to and from other healthcare facilities
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-md border border-blue-100 dark:border-blue-900">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-medium text-blue-800 dark:text-blue-300">Incoming Referrals</h3>
                <p className="text-blue-600 dark:text-blue-400 text-sm mt-1">
                  Patients referred to your hospital
                </p>
              </div>
              <SendHorizonal className="h-5 w-5 text-blue-600 dark:text-blue-400 transform rotate-180" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                  {isLoadingIncomingReferrals ? '...' : incomingReferrals?.length || 0}
                </p>
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  {pendingIncoming} pending • {urgentIncoming} urgent
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-indigo-50 dark:bg-indigo-950 p-4 rounded-md border border-indigo-100 dark:border-indigo-900">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-medium text-indigo-800 dark:text-indigo-300">Outgoing Referrals</h3>
                <p className="text-indigo-600 dark:text-indigo-400 text-sm mt-1">
                  Patients you've referred elsewhere
                </p>
              </div>
              <SendHorizonal className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-indigo-700 dark:text-indigo-300">
                  {isLoadingOutgoingReferrals ? '...' : outgoingReferrals?.length || 0}
                </p>
                <p className="text-sm text-indigo-600 dark:text-indigo-400">
                  {pendingOutgoing} pending • {urgentOutgoing} urgent
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row justify-between gap-4">
        <Button variant="outline" onClick={handleRefresh} className="w-full sm:w-auto">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh Data
        </Button>
        <Button onClick={handleViewReferrals} className="w-full sm:w-auto">
          <Layers className="mr-2 h-4 w-4" />
          Manage Referrals
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ReferralSetup;
