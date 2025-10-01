
import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import PatientSearchCommand from "@/components/patient/PatientSearchCommand";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PatientLabHistory: React.FC = () => {
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="w-full">
          <Button 
            variant="outline" 
            className="w-full justify-start"
            onClick={() => setIsSearchOpen(true)}
          >
            <Search className="mr-2 h-4 w-4" />
            {selectedPatient ? selectedPatient.name : "Search patient..."}
          </Button>
        </div>
      </div>
      
      {selectedPatient ? (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Lab History for {selectedPatient.name}</h3>
          
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">All Tests</TabsTrigger>
              <TabsTrigger value="blood">Blood Tests</TabsTrigger>
              <TabsTrigger value="urine">Urine Tests</TabsTrigger>
              <TabsTrigger value="other">Other Tests</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                No lab tests found for this patient
              </div>
            </TabsContent>
            
            <TabsContent value="blood" className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                No blood tests found for this patient
              </div>
            </TabsContent>
            
            <TabsContent value="urine" className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                No urine tests found for this patient
              </div>
            </TabsContent>
            
            <TabsContent value="other" className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                No other tests found for this patient
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      ) : (
        <Card className="p-6">
          <div className="text-center py-8 text-muted-foreground">
            Search for a patient to view their lab history
          </div>
        </Card>
      )}
      
      <PatientSearchCommand 
        onPatientSelect={(patient) => {
          setSelectedPatient(patient);
          setIsSearchOpen(false);
        }}
        placeholder="Search patient by name or ID..."
      />
    </div>
  );
};

export default PatientLabHistory;
