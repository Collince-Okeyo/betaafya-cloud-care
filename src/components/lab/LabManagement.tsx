
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LabTestsList from "./LabTestsList";
import PatientLabHistory from "./PatientLabHistory";

const LabManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState("pending");
  
  return (
    <Tabs defaultValue="pending" className="space-y-4" onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="pending">Pending Tests</TabsTrigger>
        <TabsTrigger value="completed">Completed Tests</TabsTrigger>
        <TabsTrigger value="patient-history">Patient History</TabsTrigger>
      </TabsList>
      
      <TabsContent value="pending" className="space-y-4">
        <LabTestsList status="pending" />
      </TabsContent>
      
      <TabsContent value="completed" className="space-y-4">
        <LabTestsList status="completed" />
      </TabsContent>
      
      <TabsContent value="patient-history" className="space-y-4">
        <PatientLabHistory />
      </TabsContent>
    </Tabs>
  );
};

export default LabManagement;
