
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/auth";
import PatientSearchCommand from "@/components/patient/PatientSearchCommand";

const testTypes = [
  { value: "blood_count", label: "Complete Blood Count (CBC)" },
  { value: "bmp", label: "Basic Metabolic Panel" },
  { value: "lipid", label: "Lipid Panel" },
  { value: "liver", label: "Liver Function" },
  { value: "thyroid", label: "Thyroid Panel" },
  { value: "urinalysis", label: "Urinalysis" },
  { value: "hemoglobin", label: "Hemoglobin A1C" },
  { value: "glucose", label: "Glucose Test" },
  { value: "electrolytes", label: "Electrolytes" },
  { value: "kidney", label: "Kidney Function" },
  { value: "coagulation", label: "Coagulation Studies" },
  { value: "blood_type", label: "Blood Type" },
  { value: "covid", label: "COVID-19 Test" },
  { value: "pregnancy", label: "Pregnancy Test" },
  { value: "culture", label: "Microbial Culture" },
  { value: "genetic", label: "Genetic Testing" },
  { value: "other", label: "Other" }
];

const formSchema = z.object({
  patientId: z.string().min(1, "Patient is required"),
  testType: z.string().min(1, "Test type is required"),
  result: z.string().min(1, "Result is required"),
  normalRange: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  hospital_id: string;
}

interface RecordLabResultDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId?: string | null;
}

const RecordLabResultDialog: React.FC<RecordLabResultDialogProps> = ({ 
  open, 
  onOpenChange,
  patientId
}) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isPatientSearchOpen, setIsPatientSearchOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      patientId: patientId || "",
      testType: "",
      result: "",
      normalRange: "",
      notes: "",
    },
  });
  
  // Set patient ID if provided via props
  useEffect(() => {
    if (patientId) {
      form.setValue("patientId", patientId);
      fetchPatientDetails(patientId);
    }
  }, [patientId, form]);
  
  const fetchPatientDetails = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('id, first_name, last_name, hospital_id')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      if (data) {
        setSelectedPatient(data);
      }
    } catch (error) {
      console.error('Error fetching patient details:', error);
    }
  };
  
  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    form.setValue("patientId", patient.id);
    setIsPatientSearchOpen(false);
  };
  
  const onSubmit = async (values: FormValues) => {
    if (!user?.hospital_id || !user?.id) {
      toast({
        title: "Error",
        description: "User details not available.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const { data, error } = await supabase
        .from('lab_results')
        .insert({
          patient_id: values.patientId,
          technician_id: user.id,
          hospital_id: user.hospital_id,
          test_type: testTypes.find(t => t.value === values.testType)?.label || values.testType,
          result: values.result,
          normal_range: values.normalRange || null,
          notes: values.notes || null,
        })
        .select();
      
      if (error) throw error;
      
      toast({
        title: "Lab result recorded",
        description: "The lab result has been successfully recorded.",
      });
      
      form.reset();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error recording lab result:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to record lab result. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Record Lab Result</DialogTitle>
            <DialogDescription>
              {selectedPatient 
                ? `Enter lab results for ${selectedPatient.first_name} ${selectedPatient.last_name}`
                : "Select a patient and enter their lab test results"}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="patientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <div className="flex-1">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => setIsPatientSearchOpen(true)}
                          >
                            {selectedPatient
                              ? `${selectedPatient.first_name} ${selectedPatient.last_name}`
                              : "Select Patient"}
                          </Button>
                          <Input type="hidden" {...field} />
                        </div>
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="testType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Test Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select test type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {testTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="result"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Result</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="normalRange"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Normal Range</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Result"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Patient search modal */}
      <Dialog open={isPatientSearchOpen} onOpenChange={setIsPatientSearchOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Search Patient</DialogTitle>
          </DialogHeader>
          <PatientSearchCommand
            onPatientSelect={handlePatientSelect}
            placeholder="Search for a patient..."
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RecordLabResultDialog;
