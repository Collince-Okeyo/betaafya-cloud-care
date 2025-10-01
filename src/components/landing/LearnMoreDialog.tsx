import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { BookOpen, FileText, BarChart3, Users2, PlayCircle, Download } from 'lucide-react';

interface LearnMoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LearnMoreDialog: React.FC<LearnMoreDialogProps> = ({
  open,
  onOpenChange,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[95vw] sm:max-w-3xl p-2 sm:p-6 overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Learn More About BetaAfya
          </DialogTitle>
          <DialogDescription>
            Discover how BetaAfya can transform your healthcare facility's
            operations.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="mt-4">
          <TabsList className="grid grid-cols-3 md:grid-cols-5 overflow-x-auto gap-1">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="benefits">Benefits</TabsTrigger>
            <TabsTrigger value="usecases">Use Cases</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="faq">FAQ</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="aspect-video rounded-lg overflow-hidden bg-muted/50 flex items-center justify-center">
              <div className="text-center p-4 sm:p-6">
                <PlayCircle className="h-12 w-12 text-primary mx-auto mb-3" />
                <h3 className="font-medium mb-1">Product Overview Video</h3>
                <p className="text-sm text-muted-foreground">
                  Click to watch a comprehensive overview of BetaAfya
                </p>
              </div>
            </div>

            <p className="text-muted-foreground">
              BetaAfya is a comprehensive hospital management system designed to
              streamline all aspects of healthcare delivery and administration.
              Our platform integrates patient records, appointments, billing,
              pharmacy, and more in one unified system.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
              <Button variant="outline" className="bg-muted/30 justify-start">
                <FileText className="mr-2 h-4 w-4" />
                Product Brochure
              </Button>

              <Button variant="outline" className="bg-muted/30 justify-start">
                <BarChart3 className="mr-2 h-4 w-4" />
                Case Studies
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="benefits" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Improved Efficiency</h3>
                <p className="text-sm text-muted-foreground">
                  Reduce administrative workload by up to 40% with automated
                  workflows and streamlined processes.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Enhanced Patient Care</h3>
                <p className="text-sm text-muted-foreground">
                  Provide better care with complete patient history access and
                  reduced wait times.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Cost Reduction</h3>
                <p className="text-sm text-muted-foreground">
                  Lower operational costs by 25-30% through digitized records
                  and optimized resource allocation.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Data Security</h3>
                <p className="text-sm text-muted-foreground">
                  Protect sensitive patient information with enterprise-grade
                  security and compliance features.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="usecases" className="mt-4">
            <div className="space-y-4">
              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Primary Care Clinics</h3>
                <p className="text-sm text-muted-foreground">
                  Manage patient records, appointments, and follow-ups
                  efficiently in busy primary care settings.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-2">
                  Multi-Specialty Hospitals
                </h3>
                <p className="text-sm text-muted-foreground">
                  Coordinate care across departments with integrated records and
                  communication tools.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Rural Health Centers</h3>
                <p className="text-sm text-muted-foreground">
                  Provide quality care with limited resources through efficient
                  patient management and telemedicine options.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="resources" className="mt-4">
            <div className="grid grid-cols-1 gap-2 sm:gap-4">
              <Button variant="outline" className="bg-muted/30 justify-start">
                <Download className="mr-2 h-4 w-4" />
                Download Whitepaper
              </Button>
              <Button variant="outline" className="bg-muted/30 justify-start">
                <FileText className="mr-2 h-4 w-4" />
                API Documentation
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="faq" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-1">
                  How long does implementation take?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Typical implementation takes 2-4 weeks depending on the size
                  of your facility and integration requirements.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-1">
                  Is BetaAfya Pharmacy and Poisons Board (PPB) compliant?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Yes, BetaAfya is fully Pharmacy and Poisons Board (PPB)
                  compliant and follows all major healthcare data security
                  regulations.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-1">
                  Can I migrate data from my existing system?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Yes, we provide comprehensive data migration services to
                  ensure a smooth transition from your current system.
                </p>
              </div>

              <div className="border p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold mb-1">
                  Is training provided with implementation?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Yes, all packages include comprehensive training for your
                  staff and ongoing technical support.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default LearnMoreDialog;
