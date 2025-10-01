import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useAuth } from "@/context/auth";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, Search, Plus, Edit, Calendar as CalendarIcon2, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const shiftTypes = [
  { value: "morning", label: "Morning Shift" },
  { value: "afternoon", label: "Afternoon Shift" },
  { value: "night", label: "Night Shift" },
  { value: "on_call", label: "On-Call Shift" },
  { value: "weekend", label: "Weekend Shift" }
];

const departments = [
  { value: "emergency", label: "Emergency" },
  { value: "outpatient", label: "Outpatient" },
  { value: "inpatient", label: "Inpatient" },
  { value: "surgery", label: "Surgery" },
  { value: "laboratory", label: "Laboratory" },
  { value: "pharmacy", label: "Pharmacy" },
  { value: "radiology", label: "Radiology" },
  { value: "physiotherapy", label: "Physiotherapy" },
  { value: "administration", label: "Administration" }
];

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
  role: string;
  email: string;
}

interface ShiftFormValues {
  staff_id: string;
  shift_date: Date;
  shift_type: string;
  start_time: string;
  end_time: string;
  department: string;
  notes?: string;
}

interface Shift {
  id: string;
  staff_id: string;
  staff_name: string;
  shift_type: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  department: string;
  notes?: string;
  created_at: string;
}

const formSchema = z.object({
  staff_id: z.string().min(1, "Staff member is required"),
  shift_date: z.date({ required_error: "Shift date is required" }),
  shift_type: z.string().min(1, "Shift type is required"),
  start_time: z.string().min(1, "Start time is required"),
  end_time: z.string().min(1, "End time is required"),
  department: z.string().min(1, "Department is required"),
  notes: z.string().optional(),
});

export default function StaffShiftManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentShift, setCurrentShift] = useState<Shift | null>(null);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDate, setFilterDate] = useState<Date | null>(null);
  const [filterRole, setFilterRole] = useState<string>("");
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [roles, setRoles] = useState<string[]>([]);
  
  const form = useForm<ShiftFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      staff_id: "",
      shift_date: new Date(),
      shift_type: "",
      start_time: "",
      end_time: "",
      department: "",
      notes: "",
    },
  });
  
  useEffect(() => {
    if (user?.hospital_id) {
      fetchStaffMembers();
      fetchShifts();
    }
  }, [user?.hospital_id]);
  
  useEffect(() => {
    if (currentShift && isEditMode) {
      form.setValue("staff_id", currentShift.staff_id);
      form.setValue("shift_date", new Date(currentShift.shift_date));
      form.setValue("shift_type", currentShift.shift_type);
      form.setValue("start_time", currentShift.start_time);
      form.setValue("end_time", currentShift.end_time);
      form.setValue("department", currentShift.department);
      form.setValue("notes", currentShift.notes || "");
    }
  }, [currentShift, isEditMode, form]);

  const fetchStaffMembers = async () => {
    if (!user?.hospital_id) return;
    
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, role, email")
        .eq("hospital_id", user.hospital_id);
      
      if (error) throw error;
      
      setStaffMembers(data || []);
      
      // Extract unique roles for filter, ensure no undefined or empty values
      const uniqueRoles = [...new Set(
        data?.map(staff => staff.role).filter(role => role && role.trim() !== '') || []
      )];
      setRoles(uniqueRoles);
      
    } catch (error) {
      console.error("Error fetching staff members:", error);
      toast({
        title: "Error",
        description: "Failed to load staff members.",
        variant: "destructive",
      });
    }
  };
  
  const fetchShifts = async () => {
    if (!user?.hospital_id) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .rpc("get_hospital_staff_shifts", { hospital_uuid: user.hospital_id });
      
      if (error) throw error;
      
      setShifts(data || []);
    } catch (error) {
      console.error("Error fetching shifts:", error);
      toast({
        title: "Error",
        description: "Failed to load staff shifts.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpenDialog = () => {
    form.reset();
    setIsEditMode(false);
    setCurrentShift(null);
    setIsDialogOpen(true);
  };
  
  const handleEdit = (shift: Shift) => {
    setCurrentShift(shift);
    setIsEditMode(true);
    setIsDialogOpen(true);
  };
  
  const onSubmit = async (values: ShiftFormValues) => {
    if (!user?.hospital_id) return;
    
    try {
      const shiftData = {
        staff_id: values.staff_id,
        hospital_id: user.hospital_id,
        shift_date: format(values.shift_date, "yyyy-MM-dd"),
        shift_type: values.shift_type,
        start_time: values.start_time,
        end_time: values.end_time,
        department: values.department,
        notes: values.notes || null,
      };
      
      let result;
      
      if (isEditMode && currentShift) {
        // Update existing shift
        result = await supabase
          .from("staff_shifts")
          .update(shiftData)
          .eq("id", currentShift.id)
          .select();
          
        toast({
          title: "Success",
          description: "Shift has been updated successfully.",
        });
      } else {
        // Create new shift
        result = await supabase
          .from("staff_shifts")
          .insert(shiftData)
          .select();
          
        toast({
          title: "Success",
          description: "Shift has been scheduled successfully.",
        });
      }
      
      if (result.error) throw result.error;
      
      fetchShifts();
      setIsDialogOpen(false);
    } catch (error: any) {
      console.error("Error saving shift:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save shift.",
        variant: "destructive",
      });
    }
  };
  
  const filteredShifts = shifts.filter(shift => {
    // Filter by search query (staff name)
    const matchesSearch = searchQuery === '' || 
      shift.staff_name.toLowerCase().includes(searchQuery.toLowerCase());
      
    // Filter by date
    const matchesDate = !filterDate || 
      new Date(shift.shift_date).toDateString() === filterDate.toDateString();
    
    // Filter by role
    const matchesRole = !filterRole || 
      staffMembers.find(staff => staff.id === shift.staff_id)?.role === filterRole;
    
    return matchesSearch && matchesDate && matchesRole;
  });
  
  const getStaffRole = (staffId: string) => {
    const staff = staffMembers.find(s => s.id === staffId);
    return staff?.role || "Unknown";
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Staff Shift Management</CardTitle>
          <div className="flex space-x-2">
            <Button onClick={() => setIsFilterDialogOpen(true)} variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button onClick={handleOpenDialog} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Shift
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search staff..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-fit gap-2">
                  <CalendarIcon2 className="h-4 w-4" />
                  {filterDate ? format(filterDate, "PPP") : "All Dates"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={filterDate || undefined}
                  onSelect={setFilterDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {roles.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {(filterDate || filterRole) && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setFilterDate(null);
                  setFilterRole("");
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Shift Type</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10">
                      Loading shifts...
                    </TableCell>
                  </TableRow>
                ) : filteredShifts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10">
                      No shifts found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredShifts.map((shift) => (
                    <TableRow key={shift.id}>
                      <TableCell>{shift.staff_name}</TableCell>
                      <TableCell>{getStaffRole(shift.staff_id)}</TableCell>
                      <TableCell>{format(new Date(shift.shift_date), "MMM dd, yyyy")}</TableCell>
                      <TableCell>
                        {shiftTypes.find(t => t.value === shift.shift_type)?.label || shift.shift_type}
                      </TableCell>
                      <TableCell>
                        {shift.start_time} - {shift.end_time}
                      </TableCell>
                      <TableCell>
                        {departments.find(d => d.value === shift.department)?.label || shift.department}
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleEdit(shift)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Edit Shift" : "Schedule New Shift"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="staff_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Staff Member</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value || ""} 
                        disabled={isEditMode}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select staff" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {staffMembers.map((staff) => (
                            <SelectItem key={staff.id} value={staff.id}>
                              {staff.first_name} {staff.last_name} - {staff.role || "No Role"}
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
                  name="shift_date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={`pl-3 text-left font-normal ${!field.value && "text-muted-foreground"}`}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Select date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="shift_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Shift Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select shift type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {shiftTypes.map((type) => (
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
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {departments.map((dept) => (
                            <SelectItem key={dept.value} value={dept.value}>
                              {dept.label}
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
                  name="start_time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="end_time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any additional information about this shift" 
                        {...field} 
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {isEditMode ? "Update Shift" : "Schedule Shift"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
