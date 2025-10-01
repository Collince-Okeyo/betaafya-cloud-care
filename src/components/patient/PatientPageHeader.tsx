
import React from 'react';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Patient } from './types';

interface PatientPageHeaderProps {
  patient: Patient;
  isEditing: boolean;
  onBackToList: () => void;
  onEditToggle: () => void;
  onDelete: () => void;
  canDelete: boolean;
}

const PatientPageHeader: React.FC<PatientPageHeaderProps> = ({
  patient,
  isEditing,
  onBackToList,
  onEditToggle,
  onDelete,
  canDelete
}) => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <Button variant="outline" size="icon" onClick={onBackToList}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold">
          {patient.first_name} {patient.last_name}
        </h1>
      </div>
      <div className="flex space-x-2">
        <Button 
          variant={isEditing ? "default" : "outline"} 
          onClick={onEditToggle}
        >
          <Edit className="mr-2 h-4 w-4" />
          {isEditing ? "View Details" : "Edit Patient"}
        </Button>
        {canDelete && (
          <Button variant="destructive" onClick={onDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        )}
      </div>
    </div>
  );
};

export default PatientPageHeader;
