
import React from 'react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { File, FileText, FileImage, Download } from 'lucide-react';
import { PatientDocument } from '../health/types';

interface DocumentsListProps {
  documents: PatientDocument[];
  onOpenDocument: (document: PatientDocument) => void;
}

const DocumentsList: React.FC<DocumentsListProps> = ({ documents, onOpenDocument }) => {
  // Format category for display
  const formatCategory = (category: string | null): string => {
    if (!category) return 'Unknown';
    return category.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  // Format file size for display
  const formatFileSize = (size: number): string => {
    if (size < 1024) {
      return `${size} B`;
    } else if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    } else {
      return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    }
  };

  // Get icon based on file type
  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) {
      return <File className="h-4 w-4" />;
    } else if (fileType.includes('image')) {
      return <FileImage className="h-4 w-4" />;
    } else if (fileType.includes('word') || fileType.includes('document')) {
      return <FileText className="h-4 w-4" />;
    } else {
      return <File className="h-4 w-4" />;
    }
  };

  // Get badge color based on category
  const getBadgeVariant = (category: string | null): "default" | "secondary" | "destructive" | "outline" => {
    if (!category) return 'outline';
    
    switch (category) {
      case 'medical_record':
        return 'default';
      case 'lab_result':
        return 'secondary';
      case 'imaging':
        return 'secondary';
      case 'prescription':
        return 'default';
      case 'consent_form':
        return 'outline';
      case 'insurance':
        return 'outline';
      default:
        return 'outline';
    }
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date Uploaded</TableHead>
            <TableHead>Document</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Size</TableHead>
            <TableHead>Uploaded By</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <TableRow key={document.id}>
              <TableCell className="whitespace-nowrap">
                {format(new Date(document.uploaded_at), 'MMM d, yyyy')}
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  {getFileIcon(document.file_type)}
                  <span className="truncate max-w-[150px]">{document.filename}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={getBadgeVariant(document.category)}>
                  {formatCategory(document.category)}
                </Badge>
              </TableCell>
              <TableCell className="max-w-xs truncate">
                {document.description || "-"}
              </TableCell>
              <TableCell>{formatFileSize(document.file_size)}</TableCell>
              <TableCell>{document.uploader_name}</TableCell>
              <TableCell className="text-right">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => onOpenDocument(document)}
                >
                  <Download className="h-4 w-4 mr-1" />
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default DocumentsList;
