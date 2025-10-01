
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building, Loader2, UploadCloud } from "lucide-react";
import { useAuth } from "@/context/auth";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/lib/supabase";
import { toast } from "@/hooks/use-toast";

// Define the available departments
const departmentOptions = [
  { id: "general-medicine", label: "General Medicine" },
  { id: "surgery", label: "Surgery" },
  { id: "pediatrics", label: "Pediatrics" },
  { id: "maternity", label: "Maternity" },
  { id: "radiology", label: "Radiology" },
  { id: "cardiology", label: "Cardiology" },
  { id: "neurology", label: "Neurology" },
  { id: "orthopedics", label: "Orthopedics" },
  { id: "emergency", label: "Emergency" },
  { id: "icu", label: "Intensive Care" },
];

// Define the insurance providers
const insuranceOptions = [
  { id: "Medicare", label: "Medicare" },
  { id: "Jubilee", label: "Jubilee Insurance" },
  { id: "AAR", label: "AAR Insurance" },
  { id: "APA", label: "APA Insurance" },
  { id: "Old-Mutual", label: "Old Mutual Insurance" },
  { id: "Liberty", label: "Liberty Health" },
  { id: "SHA", label: "Social Health Authority" },
];

// Country options
const countryOptions = [
  { value: "Kenya", label: "Kenya" },
  { value: "Uganda", label: "Uganda" },
  { value: "Tanzania", label: "Tanzania" },
  { value: "Rwanda", label: "Rwanda" },
  { value: "Burundi", label: "Burundi" },
  { value: "Somalia", label: "Somalia" },
  { value: "South Sudan", label: "South Sudan" },
];

const hospitalSchema = z.object({
  name: z
    .string()
    .min(2, { message: "Hospital name must be at least 2 characters." }),
  hospitalType: z
    .string()
    .min(1, { message: "Please select a hospital type." }),
  registrationNumber: z
    .string()
    .min(1, { message: "Registration number is required." }),
  licenseNumber: z.string().min(1, { message: "License number is required." }),

  // Location details
  country: z.string().min(1, { message: "Please select a country." }),
  stateProvince: z.string().min(1, { message: "State/Province is required." }),
  cityTown: z.string().min(1, { message: "City/Town is required." }),
  streetAddress: z.string().min(1, { message: "Street address is required." }),
  postalCode: z.string().min(1, { message: "Postal/ZIP code is required." }),

  // Contact information
  phone: z.string().min(10, { message: "Please enter a valid phone number." }),
  email: z.string().email({ message: "Please enter a valid email address." }),

  // Medical facilities & services
  availableDepartments: z
    .array(z.string())
    .min(1, { message: "Please select at least one department." }),
  numberOfBeds: z
    .number()
    .min(1, { message: "Number of beds must be at least 1." }),
  emergencyServices: z.boolean().default(false),
  ambulanceServices: z.boolean().default(false),
  pharmacyAvailable: z.boolean().default(false),

  // Operational details
  operatingHours: z
    .string()
    .min(1, { message: "Operating hours are required." }),
  acceptedInsurance: z.array(z.string()).optional(),
  accreditations: z.array(z.string()).optional(),

  // Document uploads
  licenseDocument: z.any().optional(),
});

type HospitalFormValues = z.infer<typeof hospitalSchema>;

interface HospitalRegistrationProps {
  onRegistrationSuccess?: () => void;
}

const HospitalRegistration: React.FC<HospitalRegistrationProps> = ({ onRegistrationSuccess }) => {
  const { createHospital } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedDocumentUrl, setUploadedDocumentUrl] = useState<string | null>(
    null
  );

  const form = useForm<HospitalFormValues>({
    resolver: zodResolver(hospitalSchema),
    defaultValues: {
      name: "",
      hospitalType: "",
      registrationNumber: "",
      licenseNumber: "",
      country: "",
      stateProvince: "",
      cityTown: "",
      streetAddress: "",
      postalCode: "",
      phone: "",
      email: "",
      availableDepartments: [],
      numberOfBeds: 0,
      emergencyServices: false,
      ambulanceServices: false,
      pharmacyAvailable: false,
      operatingHours: "",
      acceptedInsurance: [],
      accreditations: [],
    },
  });

  const handleDocumentUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setIsUploading(true);

    try {
      // Create a unique file name
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()
        .toString(36)
        .substring(2, 15)}.${fileExt}`;
      const filePath = `hospital_licenses/${fileName}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (error) throw error;

      // Get the public URL
      const { data: urlData } = supabase.storage
        .from("documents")
        .getPublicUrl(filePath);

      setUploadedDocumentUrl(urlData.publicUrl);

      toast({
        title: "Document uploaded",
        description: "Your license document has been uploaded successfully",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: HospitalFormValues) => {
    try {
      await createHospital(
        data.name,
        `${data.streetAddress}, ${data.cityTown}, ${data.stateProvince}, ${data.country} ${data.postalCode}`,
        data.phone,
        data.email,
        data.hospitalType,
        data.registrationNumber,
        data.licenseNumber,
        data.country,
        data.stateProvince,
        data.cityTown,
        data.streetAddress,
        data.postalCode,
        data.availableDepartments,
        data.numberOfBeds,
        data.emergencyServices,
        data.ambulanceServices,
        data.pharmacyAvailable,
        data.operatingHours,
        data.acceptedInsurance || [],
        data.accreditations || [],
        uploadedDocumentUrl
      );
      
      form.reset();
      
      // Call the success callback if provided
      if (onRegistrationSuccess) {
        onRegistrationSuccess();
      }
    } catch (error) {
      console.error("Error creating hospital:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Register Your Hospital
        </CardTitle>
        <CardDescription>
          Provide your hospital information to set up your account.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hospital Name</FormLabel>
                    <FormControl>
                      <Input placeholder="General Hospital" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="hospitalType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hospital Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select hospital type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Public">Public</SelectItem>
                          <SelectItem value="Private">Private</SelectItem>
                          <SelectItem value="Clinic">Clinic</SelectItem>
                          <SelectItem value="Specialty">Specialty</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="registrationNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Registration Number</FormLabel>
                      <FormControl>
                        <Input placeholder="HOS-12345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="licenseNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>License Number</FormLabel>
                    <FormControl>
                      <Input placeholder="LIC-67890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Location Details</h3>

              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {countryOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="stateProvince"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State/Province</FormLabel>
                      <FormControl>
                        <Input placeholder="Central" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cityTown"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City/Town</FormLabel>
                      <FormControl>
                        <Input placeholder="Nairobi" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="streetAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Medical Ave" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Postal/ZIP Code</FormLabel>
                    <FormControl>
                      <Input placeholder="90001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact Information</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+254 234 567 8900" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Email</FormLabel>
                      <FormControl>
                        <Input placeholder="hospital@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">
                Medical Facilities & Services
              </h3>

              <FormField
                control={form.control}
                name="availableDepartments"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-base">
                        Available Departments
                      </FormLabel>
                      <FormDescription>
                        Select all departments available at your hospital.
                      </FormDescription>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {departmentOptions.map((department) => (
                        <FormField
                          key={department.id}
                          control={form.control}
                          name="availableDepartments"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={department.id}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(
                                      department.id
                                    )}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([
                                            ...field.value,
                                            department.id,
                                          ])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== department.id
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {department.label}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="numberOfBeds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Beds</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="100"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="emergencyServices"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Emergency Services</FormLabel>
                        <FormDescription>
                          24/7 emergency care available
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ambulanceServices"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Ambulance Services</FormLabel>
                        <FormDescription>
                          Hospital operates ambulances
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pharmacyAvailable"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Pharmacy Available</FormLabel>
                        <FormDescription>
                          On-site pharmacy services
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Operational Details</h3>

              <FormField
                control={form.control}
                name="operatingHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Operating Hours</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Monday - Friday: 8 AM - 5 PM&#10;Saturday: 9 AM - 2 PM&#10;Sunday: Closed"
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="acceptedInsurance"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel className="text-base">
                        Accepted Insurance Providers
                      </FormLabel>
                      <FormDescription>
                        Select all insurance providers accepted at your
                        hospital.
                      </FormDescription>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {insuranceOptions.map((insurance) => (
                        <FormField
                          key={insurance.id}
                          control={form.control}
                          name="acceptedInsurance"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={insurance.id}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(
                                      insurance.id
                                    )}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([
                                            ...(field.value || []),
                                            insurance.id,
                                          ])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== insurance.id
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  {insurance.label}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="licenseDocument"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hospital License Document</FormLabel>
                    <FormDescription>
                      Upload a copy of your hospital license (PDF or image)
                    </FormDescription>
                    <FormControl>
                      <div className="flex items-center">
                        <Input
                          type="file"
                          id="license-document"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            handleDocumentUpload(e);
                            field.onChange(e);
                          }}
                        />
                        <label
                          htmlFor="license-document"
                          className="cursor-pointer flex items-center justify-center gap-2 border-2 border-dashed border-input rounded-md py-3 px-6 w-full bg-background transition-colors hover:bg-accent"
                        >
                          {isUploading ? (
                            <>
                              <Loader2 className="h-5 w-5 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : uploadedDocumentUrl ? (
                            <>
                              <span className="text-green-600">
                                Document uploaded successfully
                              </span>
                            </>
                          ) : (
                            <>
                              <UploadCloud className="h-5 w-5" />
                              <span>Upload license document</span>
                            </>
                          )}
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting || isUploading}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                "Register Hospital"
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
};

export default HospitalRegistration;
