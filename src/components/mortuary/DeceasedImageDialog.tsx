
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Image as ImageIcon, Upload, Loader2, FilePlus } from 'lucide-react';
import { DeceasedImageValues } from './types';
import { Card, CardContent } from '@/components/ui/card';

interface DeceasedImageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: DeceasedImageValues) => void;
  isPending: boolean;
  deceasedId: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
];

const formSchema = z.object({
  takenBy: z.string().min(1, 'Photographer name is required'),
  notes: z.string().optional(),
  image: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, 'Max file size is 5MB.')
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Only .jpg, .jpeg, and .png formats are supported.'
    ),
});

const DeceasedImageDialog: React.FC<DeceasedImageDialogProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  isPending,
  deceasedId,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      takenBy: '',
      notes: '',
    },
  });

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    if (!values.image) {
      return; // Form validation should prevent this
    }
    
    onSubmit({
      deceasedId,
      image: values.image,
      takenBy: values.takenBy,
      notes: values.notes,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    form.setValue('image', file);
    
    // Create a preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Store Deceased Image</DialogTitle>
          <DialogDescription>
            Upload an identification image of the deceased
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="image"
              render={({ field: { value, onChange, ...fieldProps } }) => (
                <FormItem>
                  <FormLabel>Image Upload</FormLabel>
                  <FormControl>
                    <Card className="border-dashed">
                      <CardContent className="flex flex-col items-center justify-center p-4">
                        <div className="flex flex-col items-center justify-center w-full py-4">
                          {previewUrl ? (
                            <div className="relative mb-4">
                              <img 
                                src={previewUrl} 
                                alt="Preview" 
                                className="max-h-[200px] rounded-md" 
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                                onClick={() => {
                                  setPreviewUrl(null);
                                  form.resetField('image');
                                }}
                              >
                                ✕
                              </Button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center mb-4">
                              <FilePlus className="h-10 w-10 text-muted-foreground mb-2" />
                              <p className="text-sm text-muted-foreground text-center">
                                Drag and drop or click to upload
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                JPG, JPEG, PNG (max 5MB)
                              </p>
                            </div>
                          )}
                          
                          <Input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png"
                            onChange={handleFileChange}
                            className={previewUrl ? "hidden" : ""}
                            {...fieldProps}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="takenBy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Taken By</FormLabel>
                  <FormControl>
                    <Input placeholder="Photographer/Staff name" {...field} />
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
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Any additional information about the image" 
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="bg-amber-50 border border-amber-200 rounded p-3">
              <p className="text-xs text-amber-800">
                This image will be securely stored and will only be accessible through proper legal channels such as a court order or police request.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || !previewUrl} className="gap-1">
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                Store Image
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default DeceasedImageDialog;
