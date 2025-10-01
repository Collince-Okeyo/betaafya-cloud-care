
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface WardDashboardHeaderProps {
  title: string;
  description: string;
}

const WardDashboardHeader: React.FC<WardDashboardHeaderProps> = ({ 
  title, 
  description 
}) => {
  const navigate = useNavigate();
  
  const handleBack = () => {
    navigate('/dashboard');
  };

  return (
    <div className="flex justify-between items-center">
      <div className="flex items-center">
        <Button variant="outline" size="icon" onClick={handleBack} className="mr-4">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground mt-1">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default WardDashboardHeader;
