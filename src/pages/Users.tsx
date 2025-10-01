
import React, { useState } from 'react';
import UserManagement from '@/components/UserManagement';
import StaffShiftManagement from '@/components/staff/StaffShiftManagement';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Users: React.FC = () => {
  const [activeTab, setActiveTab] = useState('users');
  
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage users, roles, permissions, and staff schedules.
        </p>
      </div>
      
      <Tabs defaultValue="users" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="users">User Accounts</TabsTrigger>
          <TabsTrigger value="shifts">Staff Shifts</TabsTrigger>
        </TabsList>
        
        <TabsContent value="users" className="mt-4">
          <UserManagement />
        </TabsContent>
        
        <TabsContent value="shifts" className="mt-4">
          <StaffShiftManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Users;
