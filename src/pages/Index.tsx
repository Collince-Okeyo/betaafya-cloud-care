import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import LoginForm from '@/components/LoginForm';
import { useAuth } from '@/context/auth';
import { Button } from '@/components/ui/button';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import ThemeToggle from '@/components/ThemeToggle';
import { 
  Menu,
  CheckCircle2, 
  Shield, 
  Database, 
  HeartPulse, 
  Laptop, 
  Hospital,
  X
} from 'lucide-react';
import FeatureDialog from '@/components/landing/FeatureDialog';
import AboutDialog from '@/components/landing/AboutDialog';
import ContactDialog from '@/components/landing/ContactDialog';
import GetStartedDialog from '@/components/landing/GetStartedDialog';
import LearnMoreDialog from '@/components/landing/LearnMoreDialog';
import LanguageSwitcher from '@/components/landing/LanguageSwitcher';
import { TokenService } from '@/services/TokenService';

const Index = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isCheckingToken, setIsCheckingToken] = useState(false);
  
  // State for managing dialogs
  const [featureDialogOpen, setFeatureDialogOpen] = useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [getStartedDialogOpen, setGetStartedDialogOpen] = useState(false);
  const [learnMoreDialogOpen, setLearnMoreDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check token validity and redirect if authenticated
  useEffect(() => {
    const checkTokenAndRedirect = async () => {
      if (isAuthenticated && user) {
        console.log('Index: User authenticated, checking token validity', user);
        console.log('Current pathname:', location.pathname);
        
        // Only redirect if we're actually on the index page
        if (location.pathname === '/') {
          console.log('On index page, checking token validity');
          setIsCheckingToken(true);
          
          try {
            // Check if user has valid token (skip for admins)
            if (user.role !== 'admin') {
              const hasValidToken = await TokenService.hasValidToken();
              if (!hasValidToken) {
                console.log('No valid token found, redirecting to no-token page');
                navigate('/no-token', { replace: true });
                return;
              }
            }
            
            // Token is valid or user is admin, proceed with normal redirect
            console.log('Token valid or admin user, proceeding with redirect');
            if (user.role === 'admin') {
              console.log('Index redirect: Admin user to hospital dashboard');
              navigate('/dashboard/hospital', { replace: true });
            } else {
              console.log('Index redirect: Regular user to dashboard');
              navigate('/dashboard', { replace: true });
            }
          } catch (error) {
            console.error('Error checking token validity:', error);
            // If there's an error checking tokens, redirect to no-token page
            navigate('/no-token', { replace: true });
          } finally {
            setIsCheckingToken(false);
          }
        }
      }
    };
    
    checkTokenAndRedirect();
  }, [isAuthenticated, user, navigate, location.pathname]);

  // Define the features array for the feature section
  const features = [
    {
      icon: <Shield className="h-6 w-6 text-primary" />,
      title: 'Secure Access',
      description: 'Role-based secure access for all healthcare personnel.'
    },
    {
      icon: <Database className="h-6 w-6 text-primary" />,
      title: 'Cloud Storage',
      description: 'Store all medical records securely in the cloud.'
    },
    {
      icon: <HeartPulse className="h-6 w-6 text-primary" />,
      title: 'Patient Management',
      description: 'Comprehensive tools for managing patient information.'
    },
    {
      icon: <Hospital className="h-6 w-6 text-primary" />,
      title: 'Multi-Hospital Support',
      description: 'Seamlessly manage multiple hospital locations.'
    }
  ];

  // If checking token validity, show loading state
  if (isCheckingToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4"></div>
          <h1 className="text-xl font-semibold mb-2">Checking access...</h1>
          <p className="text-muted-foreground">Verifying your subscription status</p>
        </div>
      </div>
    );
  }

  // If authenticated and not checking token, show redirect message
  if (isAuthenticated && user && !isCheckingToken) {
    console.log('Rendering authenticated view, user role:', user.role);
    const targetPath = user.role === 'admin' ? '/dashboard/hospital' : '/dashboard';
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">You're already logged in</h1>
          <Button asChild>
            <Link to={targetPath}>Go to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  // For non-authenticated users, show the landing page with login form
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1">
        <header className="h-16 border-b px-4 flex items-center justify-between">
          <Logo size="md" />
          {/* Desktop Nav */}
          <nav className="hidden sm:flex gap-4 items-center">
            <Button variant="ghost" onClick={() => setFeatureDialogOpen(true)} className="dark:text-white">Features</Button>
            <Button variant="ghost" onClick={() => setAboutDialogOpen(true)} className="dark:text-white">About</Button>
            <Button variant="ghost" onClick={() => setContactDialogOpen(true)} className="dark:text-white">Contact</Button>
            <ThemeToggle />
            {/* <LanguageSwitcher /> */}
          </nav>
          {/* Mobile Hamburger */}
          <div className="flex sm:hidden items-center">
            <ThemeToggle />
            {/* <LanguageSwitcher /> */}
            <button
              className="ml-2 p-2 rounded-md focus:outline-none focus:ring"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
          {/* Mobile Menu Drawer/Popover */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
              <div className="bg-background w-64 h-auto max-h-[70vh] mt-16 rounded-b-2xl shadow-lg p-6 flex flex-col gap-4">
                <button className="self-end mb-4" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
                  <X className="h-6 w-6" />
                </button>
                <Button variant="ghost" className="text-foreground" onClick={() => { setFeatureDialogOpen(true); setMobileMenuOpen(false); }}>Features</Button>
                <Button variant="ghost" className="text-foreground" onClick={() => { setAboutDialogOpen(true); setMobileMenuOpen(false); }}>About</Button>
                <Button variant="ghost" className="text-foreground" onClick={() => { setContactDialogOpen(true); setMobileMenuOpen(false); }}>Contact</Button>
              </div>
            </div>
          )}
        </header>

        <main>
          <section className="py-16 md:py-24 px-4">
            <div className="max-w-screen-xl mx-auto grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6 animate-fade-in">
                <div className="inline-block bg-primary/10 px-4 py-1.5 rounded-full text-sm font-medium text-primary">
                  Cloud-Based EHR System
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                  Modern healthcare <br className="hidden md:inline" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                    record management
                  </span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-md">
                  Streamline your healthcare workflow with our secure,
                  cloud-based electronic health record system.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Button
                    className="rounded-full"
                    size="lg"
                    onClick={() => setGetStartedDialogOpen(true)}
                  >
                    Get Started
                  </Button>
                  {/* <Button
                    variant="outline"
                    className="rounded-full"
                    size="lg"
                    onClick={() => setLearnMoreDialogOpen(true)}
                  >
                    Learn More
                  </Button> */}
                </div>
                <div className="flex flex-wrap gap-6 pt-4">
                  {["Secure", "Reliable", "User-friendly", "Scalable"].map(
                    (item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-sm"
                      >
                        <CheckCircle2 className="h-4 w-4 text-secondary" />
                        <span>{item}</span>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="animate-fade-in animation-delay-200">
                <div className="bg-gradient-to-br from-primary/5 to-secondary/5 p-6 rounded-2xl border shadow-sm">
                  <LoginForm />
                </div>
              </div>
            </div>
          </section>

          <section className="py-16 bg-muted/30">
            <div className="max-w-screen-xl mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">Key Features</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Our system is designed to make healthcare record management
                  seamless, secure, and efficient.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="bg-card p-6 rounded-xl border shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-semibold mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="py-16">
            <div className="max-w-screen-xl mx-auto px-4 text-center">
              <h2 className="text-3xl font-bold mb-4">
                Ready to streamline your healthcare workflow?
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                Join hospitals across the country that are already using
                BetaAfya to transform their operations.
              </p>
              <Button
                size="lg"
                className="rounded-full"
                onClick={() => setGetStartedDialogOpen(true)}
              >
                Get Started Today
              </Button>
            </div>
          </section>
        </main>
      </div>

      {/* Dialogs */}
      <FeatureDialog
        open={featureDialogOpen}
        onOpenChange={setFeatureDialogOpen}
      />
      <AboutDialog open={aboutDialogOpen} onOpenChange={setAboutDialogOpen} />
      <ContactDialog
        open={contactDialogOpen}
        onOpenChange={setContactDialogOpen}
      />
      <GetStartedDialog
        open={getStartedDialogOpen}
        onOpenChange={setGetStartedDialogOpen}
      />
      <LearnMoreDialog
        open={learnMoreDialogOpen}
        onOpenChange={setLearnMoreDialogOpen}
      />

      <Footer />
    </div>
  );
};

export default Index;
