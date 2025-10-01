
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth';
import { useNavigate, useLocation } from 'react-router-dom';

export const useLoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openResetDialog, setOpenResetDialog] = useState(false);
  
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Direct redirection if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('User already authenticated in LoginForm, redirecting', user);
      redirectBasedOnRole(user.role);
    }
  }, [isAuthenticated, user]);

  const redirectBasedOnRole = (role: string) => {
    console.log('Redirecting based on role:', role);
    if (role === 'admin') {
      console.log('Navigating to /dashboard/hospital');
      navigate('/dashboard/hospital', { replace: true });
    } else {
      console.log('Navigating to /dashboard');
      navigate('/dashboard', { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      if (!email || !password) {
        setError('Email and password are required');
        setIsSubmitting(false);
        return;
      }
      
      console.log('Attempting login with:', email);
      
      // Do the login and get user data
      const { user: authUser } = await login(email, password);
      
      if (authUser) {
        // Get the role for redirection
        const userRole = authUser?.user_metadata?.role || 'staff';
        console.log('Login successful, redirecting with role:', userRole);
        
        // Immediate redirection based on role
        redirectBasedOnRole(userRole);
      }
      
    } catch (err: any) {
      console.error('Login error in component:', err);
      setError(err.message || 'Failed to login');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    role,
    setRole,
    error,
    isSubmitting,
    openResetDialog,
    setOpenResetDialog,
    handleSubmit,
    redirectBasedOnRole
  };
};
