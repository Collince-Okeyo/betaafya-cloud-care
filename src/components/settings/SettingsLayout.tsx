import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GeneralSettings from './GeneralSettings';
import AccountSettings from './AccountSettings';
import NotificationSettings from './NotificationSettings';
import SecuritySettings from './SecuritySettings';
import TokensTab from './TokensTab';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Globe, UserCog, Bell, Lock, KeyRound } from 'lucide-react';

const settingsTabs = [
  { key: 'general', label: 'General', icon: <Globe className="h-5 w-5 mr-2" />, Component: GeneralSettings },
  { key: 'account', label: 'Account', icon: <UserCog className="h-5 w-5 mr-2" />, Component: AccountSettings },
  { key: 'notifications', label: 'Notifications', icon: <Bell className="h-5 w-5 mr-2" />, Component: NotificationSettings },
  { key: 'security', label: 'Security', icon: <Lock className="h-5 w-5 mr-2" />, Component: SecuritySettings },
  { key: 'tokens', label: 'Tokens & Subscription', icon: <KeyRound className="h-5 w-5 mr-2" />, Component: TokensTab },
];

const SettingsLayout = ({ defaultTab = "general" }) => (
  <div>
    <h1 className="text-2xl font-bold tracking-tight mb-6">Settings</h1>
    <Tabs defaultValue={defaultTab} className="space-y-4">
      <TabsList>
        {settingsTabs.map(tab => (
          <TabsTrigger key={tab.key} value={tab.key}>
            {tab.icon}
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {settingsTabs.map(tab => (
        <TabsContent key={tab.key} value={tab.key}>
          <tab.Component />
        </TabsContent>
      ))}
    </Tabs>
  </div>
);

export default SettingsLayout;
