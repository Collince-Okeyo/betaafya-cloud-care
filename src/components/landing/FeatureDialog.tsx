import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle, Shield, Database, HeartPulse, Laptop, Hospital } from 'lucide-react';

interface FeatureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FeatureDialog: React.FC<FeatureDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const features = [
    {
      icon: <Shield className="h-6 w-6 text-primary" />,
      title: 'Secure Access',
      description: 'Role-based secure access for all healthcare personnel with end-to-end encryption for sensitive patient data. Compliance with MoH and other healthcare regulations.'
    },
    {
      icon: <Database className="h-6 w-6 text-primary" />,
      title: 'Cloud Storage',
      description: 'Store all medical records securely in the cloud with automated backups and disaster recovery options. Access your data from anywhere, anytime.'
    },
    {
      icon: <HeartPulse className="h-6 w-6 text-primary" />,
      title: 'Patient Management',
      description: 'Comprehensive tools for managing patient information including medical history, appointments, prescriptions, and billing in one unified platform.'
    },
    {
      icon: <Hospital className="h-6 w-6 text-primary" />,
      title: 'Multi-Hospital Support',
      description: 'Seamlessly manage multiple hospital locations with centralized administration and customized dashboards for each facility.'
    },
    {
      icon: <Laptop className="h-6 w-6 text-primary" />,
      title: 'Mobile Access',
      description: 'Access patient records and hospital data on the go with our responsive web interface and dedicated mobile applications.'
    },
    {
      icon: <CheckCircle className="h-6 w-6 text-primary" />,
      title: 'Advanced Analytics',
      description: 'Make data-driven decisions with comprehensive analytics and reporting tools that provide insights into hospital operations and patient care.'
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[95vw] sm:max-w-3xl p-2 sm:p-6 overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Key Features</DialogTitle>
          <DialogDescription>
            Explore the powerful features that make BetaAfya the leading
            healthcare management solution.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-4">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-card border rounded-xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FeatureDialog;
