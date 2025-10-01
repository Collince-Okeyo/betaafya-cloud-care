
import React from 'react';
import AddWardForm from './AddWardForm';
import AdmissionForm from './AdmissionForm';
import DischargeForm from './DischargeForm';
import { Ward, AdmittedPatient } from './types';

interface WardFormsContainerProps {
  isAddWardFormOpen: boolean;
  isAdmissionFormOpen: boolean;
  isDischargeFormOpen: boolean;
  onCloseAddWardForm: () => void;
  onCloseAdmissionForm: () => void;
  onCloseDischargeForm: () => void;
  wards: Ward[];
  admittedPatients: AdmittedPatient[];
  selectedPatient?: AdmittedPatient | null;
  onCreateWard: (values: { name: string; capacity: number; wardType: string; description?: string }) => void;
  onAdmitPatient: (values: any) => void;
  onDischargePatient: (admissionId: string, dischargeNotes?: string) => void;
  isCreatingWard: boolean;
  isAdmittingPatient: boolean;
  isDischargingPatient: boolean;
}

const WardFormsContainer: React.FC<WardFormsContainerProps> = ({
  isAddWardFormOpen,
  isAdmissionFormOpen,
  isDischargeFormOpen,
  onCloseAddWardForm,
  onCloseAdmissionForm,
  onCloseDischargeForm,
  wards,
  admittedPatients,
  selectedPatient,
  onCreateWard,
  onAdmitPatient,
  onDischargePatient,
  isCreatingWard,
  isAdmittingPatient,
  isDischargingPatient
}) => {
  return (
    <>
      <AddWardForm 
        open={isAddWardFormOpen}
        onClose={onCloseAddWardForm}
        onSubmit={onCreateWard}
        isSubmitting={isCreatingWard}
      />
      
      <AdmissionForm 
        isOpen={isAdmissionFormOpen}
        onClose={onCloseAdmissionForm}
        onSubmit={onAdmitPatient}
        isSubmitting={isAdmittingPatient}
        wards={wards || []}
      />
      
      <DischargeForm 
        isOpen={isDischargeFormOpen}
        onClose={onCloseDischargeForm}
        onSubmit={onDischargePatient}
        isSubmitting={isDischargingPatient}
        patients={admittedPatients || []}
        selectedPatientId={selectedPatient?.id}
      />
    </>
  );
};

export default WardFormsContainer;
