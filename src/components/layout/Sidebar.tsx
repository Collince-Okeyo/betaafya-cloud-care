
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  FileText, 
  BarChart2, 
  Settings, 
  CreditCard, 
  UserPlus, 
  Building2, 
  Bed, 
  MessageSquare, 
  Activity, 
  ArrowLeftRight
} from 'lucide-react';
import { useAuth } from '@/context/auth';

interface SidebarLinkProps {
  to: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  active?: boolean;
  collapsed?: boolean;
  onClick?: () => void;
}

interface SidebarSectionProps {
  title: string;
  collapsed?: boolean;
  children: React.ReactNode;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ 
  to, icon, children, active, collapsed, onClick 
}) => {
  return (
    <Button
      asChild
      variant="ghost"
      className={cn(
        "w-full justify-start",
        collapsed ? "px-2" : "px-4",
        active && "bg-muted"
      )}
      onClick={onClick}
    >
      <Link to={to} className={cn("flex items-center", collapsed && "justify-center")}>
        {icon}
        {!collapsed && <span className="ml-2">{children}</span>}
      </Link>
    </Button>
  );
};

const SidebarSection: React.FC<SidebarSectionProps> = ({ 
  title, children, collapsed 
}) => {
  return (
    <div className="space-y-2">
      {!collapsed && (
        <div className="px-4 py-2">
          <h3 className="text-xs font-semibold text-muted-foreground">{title}</h3>
        </div>
      )}
      <div className="space-y-1">{children}</div>
    </div>
  );
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  
  const isAdmin = user?.role === 'admin';
  const isDoctor = user?.role === 'doctor';
  const isNurse = user?.role === 'nurse';
  const isPharmacist = user?.role === 'pharmacist';
  const isMortician = user?.role === 'mortician';
  
  const canManageWards = isAdmin || isDoctor || isNurse;
  const canAccessPatients = isAdmin || isDoctor || isNurse || isPharmacist;
  const canManageReferrals = isAdmin || isDoctor;
  
  const toggleCollapsed = () => {
    setCollapsed(prev => !prev);
  };
  
  return (
    <div className={cn(
      "border-r bg-background flex flex-col h-screen transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="h-14 flex items-center px-4 border-b justify-between">
        {!collapsed && <span className="font-semibold">BetaAfya</span>}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleCollapsed}
          className="ml-auto"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="py-4 space-y-4">
          <SidebarSection title="Overview" collapsed={collapsed}>
            <SidebarLink 
              to="/dashboard" 
              icon={<Home className="h-4 w-4" />}
              active={location.pathname === '/dashboard'}
              collapsed={collapsed}
            >
              Dashboard
            </SidebarLink>
            
            <SidebarLink 
              to="/dashboard/hospital" 
              icon={<Building2 className="h-4 w-4" />}
              active={location.pathname === '/dashboard/hospital'}
              collapsed={collapsed}
            >
              Hospital
            </SidebarLink>
          </SidebarSection>
          
          <Separator />
          
          {canAccessPatients && (
            <SidebarSection title="Patient Management" collapsed={collapsed}>
              <SidebarLink 
                to="/dashboard/patients" 
                icon={<Users className="h-4 w-4" />}
                active={location.pathname.includes('/dashboard/patients')}
                collapsed={collapsed}
              >
                Patients
              </SidebarLink>
              
              {canManageWards && (
                <SidebarLink 
                  to="/dashboard/wards" 
                  icon={<Bed className="h-4 w-4" />}
                  active={location.pathname.includes('/dashboard/wards')}
                  collapsed={collapsed}
                >
                  Ward Management
                </SidebarLink>
              )}
              
              {canManageReferrals && (
                <SidebarLink 
                  to="/dashboard/referrals" 
                  icon={<ArrowLeftRight className="h-4 w-4" />}
                  active={location.pathname.includes('/dashboard/referrals')}
                  collapsed={collapsed}
                >
                  Referrals
                </SidebarLink>
              )}
              
              <SidebarLink 
                to="/dashboard/queue" 
                icon={<Users className="h-4 w-4" />}
                active={location.pathname.includes('/dashboard/queue')}
                collapsed={collapsed}
              >
                Patient Queue
              </SidebarLink>
            </SidebarSection>
          )}
          
          <Separator />
          
          <SidebarSection title="Administration" collapsed={collapsed}>
            {isAdmin && (
              <SidebarLink 
                to="/dashboard/users" 
                icon={<UserPlus className="h-4 w-4" />}
                active={location.pathname.includes('/dashboard/users')}
                collapsed={collapsed}
              >
                User Management
              </SidebarLink>
            )}
            
            <SidebarLink 
              to="/dashboard/billing" 
              icon={<CreditCard className="h-4 w-4" />}
              active={location.pathname.includes('/dashboard/billing')}
              collapsed={collapsed}
            >
              Billing & Finance
            </SidebarLink>
            
            {isPharmacist && (
              <SidebarLink 
                to="/dashboard/pharmacy" 
                icon={<FileText className="h-4 w-4" />}
                active={location.pathname.includes('/dashboard/pharmacy')}
                collapsed={collapsed}
              >
                Pharmacy
              </SidebarLink>
            )}
            
            {isMortician && (
              <SidebarLink 
                to="/dashboard/mortuary" 
                icon={<FileText className="h-4 w-4" />}
                active={location.pathname.includes('/dashboard/mortuary')}
                collapsed={collapsed}
              >
                Mortuary
              </SidebarLink>
            )}
          </SidebarSection>
          
          <Separator />
          
          <SidebarSection title="Tools" collapsed={collapsed}>
            <SidebarLink 
              to="/dashboard/community" 
              icon={<MessageSquare className="h-4 w-4" />}
              active={location.pathname.includes('/dashboard/community')}
              collapsed={collapsed}
            >
              Doctor Community
            </SidebarLink>
            
            <SidebarLink 
              to="/dashboard/analytics" 
              icon={<BarChart2 className="h-4 w-4" />}
              active={location.pathname.includes('/dashboard/analytics')}
              collapsed={collapsed}
            >
              Analytics
            </SidebarLink>
            
            <SidebarLink 
              to="/dashboard/vitals" 
              icon={<Activity className="h-4 w-4" />}
              active={location.pathname.includes('/dashboard/vitals')}
              collapsed={collapsed}
            >
              Vital Signs
            </SidebarLink>
          </SidebarSection>
          
          <Separator />
          
          <SidebarSection title="System" collapsed={collapsed}>
            <SidebarLink 
              to="/dashboard/settings" 
              icon={<Settings className="h-4 w-4" />}
              active={location.pathname.includes('/dashboard/settings')}
              collapsed={collapsed}
            >
              Settings
            </SidebarLink>
          </SidebarSection>
        </div>
      </ScrollArea>
    </div>
  );
};

export default Sidebar;
