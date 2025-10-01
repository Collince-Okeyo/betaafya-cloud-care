import React from 'react';
import { Button } from '@/components/ui/button';
import Logo from '@/components/Logo';
import { Link } from 'react-router-dom';
import PasswordResetDialog from '@/components/auth/PasswordResetDialog';
import LoginFormFields from '@/components/auth/LoginFormFields';
import { useLoginForm } from '@/hooks/useLoginForm';

const LoginForm = () => {
  const {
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
    handleSubmit
  } = useLoginForm();

  return (
    <div className="w-full max-w-md mx-auto bg-transparent p-8 rounded-lg shadow-none animate-fade-in">
      <div className="space-y-2 text-center mb-6">
        <div className="flex justify-center mb-6">
          <Logo size="lg" />
        </div>
        <h2 className="text-2xl font-semibold">Welcome to BetaAfya</h2>
        <p className="text-muted-foreground">
          Enter your credentials to access your account
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <LoginFormFields 
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          role={role}
          setRole={setRole}
          error={error}
          onForgotPasswordClick={() => setOpenResetDialog(true)}
        />
        <div className="flex flex-col space-y-4 mt-4">
          <Button 
            type="submit" 
            className="w-full transition-smooth" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
          <div className="text-center text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:underline">
              Register as Hospital Admin
            </Link>
          </div>
        </div>
      </form>
      <PasswordResetDialog 
        open={openResetDialog}
        onOpenChange={setOpenResetDialog}
      />
    </div>
  );
};

export default LoginForm;
