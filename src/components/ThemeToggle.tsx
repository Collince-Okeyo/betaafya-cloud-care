import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/theme/ThemeContext';
import { Moon, Sun } from 'lucide-react';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Only execute the toggle after the component has mounted
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeToggle = () => {
    if (mounted) {
      toggleTheme();
    }
  };

  // If not mounted yet, render a placeholder with the same dimensions
  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="icon"
        className="rounded-full bg-background border-border"
        aria-label="Loading theme toggle"
        disabled
      >
        <div className="h-5 w-5" />
        <span className="sr-only">Loading theme toggle</span>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleThemeToggle}
      className="rounded-full bg-background border-border"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
    >
      {theme === 'light' ? (
        <Moon className="h-5 w-5" />
      ) : (
        <Sun className="h-5 w-5" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
};

export default ThemeToggle;
