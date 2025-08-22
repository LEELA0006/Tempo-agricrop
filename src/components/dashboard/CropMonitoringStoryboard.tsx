import React from "react";
import CropMonitoring from "./modules/CropMonitoring";
import { AuthProvider } from "@/contexts/AuthContext";

const CropMonitoringStoryboard = () => {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50 p-6">
        <CropMonitoring />
      </div>
    </AuthProvider>
  );
};

export default CropMonitoringStoryboard;
