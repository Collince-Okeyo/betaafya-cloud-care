
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';
import { ReferralFormValues } from './useReferrals';
import { supabase } from '@/lib/supabase';

const referralSchema = z.object({
  patientId: z.string().optional(),
  referringDoctor: z.string().min(1, 'Referring doctor is required'),
  referralReason: z.string().min(1, 'Referral reason is required'),
  urgency: z.enum(['routine', 'urgent', 'emergency']),
  referralType: z.enum(['consultation', 'treatment', 'diagnostics', 'transfer']),
  referralNotes: z.string().optional(),
  specialtyNeeded: z.string().min(1, 'Specialty needed is required'),
  preferredHospital: z.string().min(1, 'Preferred hospital is required'),
  shareMedicalHistory: z.boolean(),
  sharePrescriptions: z.boolean(),
  shareDiagnostics: z.boolean(),
  additionalInstructions: z.string().optional(),
  patientRequirements: z.string().optional(),
});

interface ReferralFormProps {
  patientId?: string;
  patientName?: string;
  onSubmit: (data: ReferralFormValues) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  initialValues?: ReferralFormValues;
  isEditing?: boolean;
}

const ReferralForm: React.FC<ReferralFormProps> = ({
  patientId,
  patientName,
  onSubmit,
  onCancel,
  isSubmitting,
  initialValues,
  isEditing = false,
}) => {
  const [hospitals, setHospitals] = useState<Array<{ name: string }>>([]);
  const [patients, setPatients] = useState<Array<{ id: string; first_name: string; last_name: string }>>([]);
  
  const form = useForm<ReferralFormValues>({
    resolver: zodResolver(referralSchema),
    defaultValues: initialValues || {
      patientId: patientId || '',
      referringDoctor: '',
      referralReason: '',
      urgency: 'routine',
      referralType: 'consultation',
      referralNotes: '',
      specialtyNeeded: '',
      preferredHospital: '',
      shareMedicalHistory: false,
      sharePrescriptions: false,
      shareDiagnostics: false,
      additionalInstructions: '',
      patientRequirements: '',
    },
  });

  // Load hospitals and patients on component mount
  useEffect(() => {
    const loadData = async () => {
      // Load hospitals
      const { data: hospitalsData, error: hospitalsError } = await supabase
        .from('hospitals')
        .select('name')
        .order('name');
      
      if (hospitalsError) {
        console.error('Error loading hospitals:', hospitalsError);
      } else {
        setHospitals(hospitalsData || []);
      }

      // Load patients if not editing (for new referrals from dashboard)
      if (!isEditing && !patientId) {
        const { data: patientsData, error: patientsError } = await supabase
          .from('patients')
          .select('id, first_name, last_name')
          .order('first_name');
        
        if (patientsError) {
          console.error('Error loading patients:', patientsError);
        } else {
          setPatients(patientsData || []);
        }
      }
    };

    loadData();
  }, [isEditing, patientId]);

  // Reset form when initialValues change
  useEffect(() => {
    if (initialValues) {
      form.reset(initialValues);
    }
  }, [initialValues, form]);

  const handleSubmit = (data: ReferralFormValues) => {
    console.log('Submitting referral with patientId:', data.patientId || patientId);
    onSubmit({
      ...data,
      patientId: data.patientId || patientId,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {/* Patient Selection - only show if not editing and no patientId provided */}
        {!isEditing && !patientId && (
          <FormField
            control={form.control}
            name="patientId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Patient *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a patient" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.first_name} {patient.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Show patient name if provided */}
        {(patientName || isEditing) && (
          <div className="p-3 bg-muted rounded-md">
            <Label className="text-sm font-medium">Patient</Label>
            <p className="text-sm">{patientName}</p>
          </div>
        )}

        <FormField
          control={form.control}
          name="referringDoctor"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Referring Doctor *</FormLabel>
              <FormControl>
                <Input placeholder="Enter referring doctor name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="preferredHospital"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target Hospital *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target hospital" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {hospitals.map((hospital) => (
                    <SelectItem key={hospital.name} value={hospital.name}>
                      {hospital.name}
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
          name="specialtyNeeded"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Specialty Needed *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select specialty" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="cardiology">Cardiology</SelectItem>
                  <SelectItem value="neurology">Neurology</SelectItem>
                  <SelectItem value="orthopedics">Orthopedics</SelectItem>
                  <SelectItem value="oncology">Oncology</SelectItem>
                  <SelectItem value="pediatrics">Pediatrics</SelectItem>
                  <SelectItem value="psychiatry">Psychiatry</SelectItem>
                  <SelectItem value="surgery">Surgery</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                  <SelectItem value="general">General Medicine</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="urgency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Urgency *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select urgency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="routine">Routine</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="referralType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Referral Type *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="consultation">Consultation</SelectItem>
                    <SelectItem value="treatment">Treatment</SelectItem>
                    <SelectItem value="diagnostics">Diagnostics</SelectItem>
                    <SelectItem value="transfer">Transfer</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="referralReason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Referral Reason *</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe the reason for this referral"
                  className="min-h-20"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="referralNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Additional Notes</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Any additional notes or observations"
                  className="min-h-20"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Information Sharing Section */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Share with Receiving Hospital</Label>
          
          <FormField
            control={form.control}
            name="shareMedicalHistory"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Share Medical History</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    Include patient's medical history with the referral
                  </p>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sharePrescriptions"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Share Prescriptions</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    Include current prescriptions and medication history
                  </p>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="shareDiagnostics"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Share Diagnostic Results</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    Include lab results, imaging, and other diagnostic data
                  </p>
                </div>
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="additionalInstructions"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Additional Instructions</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Any specific instructions for the receiving hospital"
                  className="min-h-20"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="patientRequirements"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Patient Requirements</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Any special patient requirements or accommodations"
                  className="min-h-20"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              isEditing ? 'Update Referral' : 'Create Referral'
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ReferralForm;
