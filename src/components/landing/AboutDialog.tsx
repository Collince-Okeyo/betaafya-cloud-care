import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Building2, Trophy, Users, Heart, Globe } from 'lucide-react';
import Logo from '@/components/Logo';

interface AboutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AboutDialog: React.FC<AboutDialogProps> = ({
  open,
  onOpenChange,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[95vw] sm:max-w-3xl p-2 sm:p-6 overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            About BetaAfya
          </DialogTitle>
          <DialogDescription>
            Learn more about our mission, vision, and the team behind BetaAfya
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <Logo size="lg" />
            <div>
              <h3 className="text-xl font-semibold">Our Story</h3>
              <p className="text-muted-foreground">
                BetaAfya was created with a simple mission: to
                make healthcare management more efficient, secure, and
                accessible.
              </p>
            </div>
          </div>

          <div className="border p-3 sm:p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-5 w-5 text-primary" />
              <h4 className="font-semibold">Our Mission</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              To revolutionize healthcare record management by providing a
              secure, intuitive platform that streamlines patient care and
              administrative workflows.
            </p>
          </div>

          <div className="border p-3 sm:p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h4 className="font-semibold">Our Vision</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              To become the leading healthcare management solution that
              empowers healthcare providers to deliver exceptional patient
              care across Africa and beyond.
            </p>
          </div>

          <div className="border p-3 sm:p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-5 w-5 text-primary" />
              <h4 className="font-semibold">Our Team</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              We are a passionate team of healthcare professionals, software
              engineers, and designers dedicated to transforming healthcare
              management.
            </p>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <Heart className="h-5 w-5 text-primary" />
            <h4 className="font-semibold">Our Values</h4>
          </div>
          <p className="text-sm text-muted-foreground">
            Security, innovation, accessibility, and compassion guide
            everything we do at BetaAfya.
          </p>

          <div className="border-t pt-4">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="h-5 w-5 text-primary" />
              <h4 className="font-semibold">Global Impact</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              BetaAfya currently serves healthcare providers across 5 countries,
              managing over 1 million patient records with a 99.9% uptime
              reliability.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AboutDialog;
