
import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/auth';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { toast } from '@/hooks/use-toast';
import { useMobile } from '@/hooks/use-mobile';

const DashboardLayout: React.FC = () => {
  const { isAuthenticated, isLoading, user, session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [authChecked, setAuthChecked] = useState(false);
  const { toggleSidebar } = useMobile();

  useEffect(() => {
    if (!isLoading) {
      const hasSession = !!session;

      if (!isAuthenticated && !hasSession) {
        console.log("No authentication detected, will redirect to login page");
      } else if (
        user &&
        user.role === "admin" &&
        location.pathname === "/dashboard"
      ) {
        console.log("Redirecting admin to hospital dashboard");
        navigate("/dashboard/hospital", { replace: true });
      } else if (
        user &&
        (user.role === "doctor" || user.role === "nurse") &&
        location.pathname === "/dashboard"
      ) {
        console.log("Redirecting medical staff to patients dashboard");
        navigate("/dashboard/patients", { replace: true });
      } else if (
        user &&
        user.role !== "admin" &&
        (location.pathname.includes("/dashboard/create-user") ||
          location.pathname.includes("/dashboard/hospital"))
      ) {
        toast({
          title: "Access Denied",
          description: "You don't have permission to access this page",
          variant: "destructive",
        });
        navigate("/dashboard", { replace: true });
      } else if (
        location.pathname === "/dashboard/settings" &&
        !location.pathname.includes("/dashboard/settings")
      ) {
        // Make sure settings route works properly
        navigate("/dashboard/settings", { replace: false });
      }

      setAuthChecked(true);
    }
  }, [isLoading, isAuthenticated, user, session, navigate, location.pathname]);

  if (isLoading && !session && !authChecked) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  const hasAuth = isAuthenticated || !!session;

  if (!hasAuth) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar toggleSidebar={toggleSidebar} />
        <div className="flex-1 flex flex-col overflow-auto">
          <main className="flex-1 p-6">
            {isLoading && (
              <div className="absolute top-16 right-4 bg-primary/10 text-primary text-sm py-1 px-3 rounded-full">
                Refreshing data...
              </div>
            )}
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
