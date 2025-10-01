
import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Card, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/auth';
import Logo from '@/components/Logo';
import RegisterForm from '@/components/auth/RegisterForm';

const Register: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard/hospital');
    }
  }, [isAuthenticated, navigate]);
  
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <Button variant="outline" asChild size="sm" className="text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
            <Link to="/" className="flex items-center">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Login
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader className="space-y-2 text-center">
            <div className="flex justify-center mb-2">
              <Logo size="md" />
            </div>
            <CardTitle className="text-2xl">
              Hospital Admin Registration
            </CardTitle>
            <CardDescription>
              Create an account to register your hospital with BetaAfya
            </CardDescription>
          </CardHeader>

          <RegisterForm />
        </Card>
      </div>
    </div>
  );
};

export default Register;
