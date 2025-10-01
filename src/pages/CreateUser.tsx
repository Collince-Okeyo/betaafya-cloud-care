
import React from 'react';
import UserCreationForm from '@/components/UserCreationForm';

const CreateUser: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create User</h1>
        <p className="text-muted-foreground mt-1">
          Add a new user to the system with their role and permissions.
        </p>
      </div>
      
      <UserCreationForm />
    </div>
  );
};

export default CreateUser;
