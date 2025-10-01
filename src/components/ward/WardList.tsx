import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Loader2, MoreVertical, Edit, Trash } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Ward } from './types';

interface WardListProps {
  wards: Ward[];
  isLoading: boolean;
  onRefresh: () => void;
}

const WardList: React.FC<WardListProps> = ({ wards, isLoading, onRefresh }) => {
  const [deleteWardId, setDeleteWardId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!wards.length) {
    return (
      <div className="text-center p-4">
        <p className="text-muted-foreground">No wards have been created yet.</p>
      </div>
    );
  }

  const getWardTypeColor = (wardType: string) => {
    switch (wardType.toLowerCase()) {
      case 'general': return 'bg-blue-100 text-blue-800';
      case 'icu': return 'bg-red-100 text-red-800';
      case 'pediatric': return 'bg-green-100 text-green-800';
      case 'maternity': return 'bg-purple-100 text-purple-800';
      case 'psychiatric': return 'bg-yellow-100 text-yellow-800';
      case 'emergency': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOccupancyColor = (current: number, capacity: number) => {
    const ratio = current / capacity;
    if (ratio >= 0.9) return 'bg-red-100 text-red-800';
    if (ratio >= 0.7) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const handleDeleteWard = async () => {
    if (!deleteWardId) return;
    
    setIsDeleting(true);
    try {
      const { data: wardPatients, error: checkError } = await supabase
        .from('patient_admissions')
        .select('id')
        .eq('ward_id', deleteWardId)
        .eq('status', 'admitted');
      
      if (checkError) throw checkError;
      
      if (wardPatients && wardPatients.length > 0) {
        toast({
          title: "Cannot delete ward",
          description: "This ward currently has admitted patients. Discharge all patients before deleting.",
          variant: "destructive",
        });
        return;
      }
      
      const { error: bedError } = await supabase
        .from('ward_beds')
        .delete()
        .eq('ward_id', deleteWardId);
      
      if (bedError) throw bedError;
      
      const { error: wardError } = await supabase
        .from('wards')
        .delete()
        .eq('id', deleteWardId);
      
      if (wardError) throw wardError;
      
      toast({
        title: "Ward deleted",
        description: "The ward and all its beds have been successfully deleted",
      });
      
      onRefresh();
    } catch (error) {
      console.error('Error deleting ward:', error);
      toast({
        title: "Error",
        description: "Failed to delete ward. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteWardId(null);
    }
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ward Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Capacity</TableHead>
            <TableHead>Occupancy</TableHead>
            <TableHead>Notes</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {wards.map((ward) => (
            <TableRow key={ward.id}>
              <TableCell className="font-medium">{ward.name}</TableCell>
              <TableCell>
                <Badge variant="outline" className={getWardTypeColor(ward.ward_type)}>
                  {ward.ward_type}
                </Badge>
              </TableCell>
              <TableCell>{ward.capacity} beds</TableCell>
              <TableCell>
                <Badge variant="outline" className={getOccupancyColor(ward.current_occupancy, ward.capacity)}>
                  {ward.current_occupancy}/{ward.capacity}
                </Badge>
              </TableCell>
              <TableCell className="max-w-[300px] truncate">{ward.notes || 'N/A'}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                      <span className="sr-only">Open menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => console.log('Edit ward:', ward.id)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Ward
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-red-600" 
                      onClick={() => setDeleteWardId(ward.id)}
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      Delete Ward
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={!!deleteWardId} onOpenChange={(open) => !open && setDeleteWardId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the ward and all its beds. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteWard} 
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Ward'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default WardList;
