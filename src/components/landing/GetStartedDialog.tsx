import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Rocket, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface GetStartedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const GetStartedDialog: React.FC<GetStartedDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const steps = [
    {
      title: "Create an Account",
      description:
        "Sign up for BetaAfya with your email and create a secure password.",
    },
    {
      title: "Set Up Your Hospital",
      description:
        "Add your hospital details including contact information and facilities.",
    },
    {
      title: "Invite Staff",
      description:
        "Add doctors, nurses, and administrative staff to your hospital account.",
    },
    {
      title: "Start Managing Patients",
      description: "Begin adding patient records and managing appointments.",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[95vw] sm:max-w-2xl p-2 sm:p-6 overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Rocket className="h-6 w-6 text-primary" />
            Get Started with BetaAfya
          </DialogTitle>
          <DialogDescription>
            Follow these simple steps to set up and start using BetaAfya for
            your healthcare facility.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div
                key={index}
                className="flex gap-4 items-start bg-muted/30 p-4 rounded-lg"
              >
                <div className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                  {index + 1}
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4">
            <div className="space-y-2">
              <h3 className="font-semibold">
                Ready to transform your healthcare management?
              </h3>
              <p className="text-sm text-muted-foreground">
                Join thousands of healthcare providers who trust BetaAfya for
                their hospital management needs.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 mt-4">
              <Button asChild size="lg">
                <Link to="/register">
                  Create Account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              {/* <Button
                variant="outline"
                asChild
                size="lg"
                onClick={() => onOpenChange(false)}
              >
                <Link to="/setup">Setup Demo</Link>
              </Button> */}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GetStartedDialog;
