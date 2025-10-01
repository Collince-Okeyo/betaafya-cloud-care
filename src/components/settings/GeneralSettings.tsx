import React, { useEffect, useState } from 'react';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { useTheme } from '@/context/theme/ThemeContext';
import { Loader2, Moon, Sun } from 'lucide-react';
import { useSettingsForm } from '@/hooks/useSettingsForm';

// Declare the global for googleTranslateElementInit
// @ts-ignore
declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: any;
  }
}

const GOOGLE_LANG_MAP = {
  en: 'English',
  fr: 'French',
  es: 'Spanish',
  sw: 'Swahili',
  // ach: 'Luo',
};

const GeneralSettings: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { formData, handleChange, handleSwitchChange, setFormData } = useSettingsForm();
  
  // Inject Google Translate script on mount
  useEffect(() => {
    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = function () {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement({
            pageLanguage: 'en',
            includedLanguages: 'en,fr,es,sw',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
          }, 'google_translate_element');
        }
      };
      const script = document.createElement('script');
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
    // Do NOT hide the Google Translate UI
    // (Remove the style that hides .goog-te-gadget-simple etc)
    return undefined;
  }, []);

  // Google Translate language change handler
  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    handleChange(e);
    const lang = e.target.value;
    setFormData((prev: any) => ({ ...prev, language: lang }));
    // Try to trigger Google Translate
    setTimeout(() => {
      const frame = document.querySelector('iframe.goog-te-menu-frame');
      if (frame) {
        const innerDoc = (frame as HTMLIFrameElement).contentDocument || (frame as HTMLIFrameElement).contentWindow?.document;
        if (innerDoc) {
          const langElements = innerDoc.querySelectorAll('.goog-te-menu2-item span.text');
          langElements.forEach((el: any) => {
            if (el.innerText.toLowerCase().includes(GOOGLE_LANG_MAP[lang].toLowerCase())) {
              (el as HTMLElement).click();
            }
          });
        }
      }
    }, 500);
  };

  const handleSaveGeneralSettings = async () => {
    setIsSubmitting(true);
    try {
      // Theme toggle is handled immediately when the switch changes
      
      // Simulate API call for other settings
      await new Promise(resolve => setTimeout(resolve, 800));
      
      toast({
        title: "Settings saved",
        description: "Your general settings have been updated successfully."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>General Settings</CardTitle>
        <CardDescription>Manage your general account settings.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Google Translate Widget (visible) */}
        <div className="space-y-2">
          <Label htmlFor="google_translate_element">Language</Label>
          <div id="google_translate_element" />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="timezone">Timezone</Label>
          <select 
            id="timezone" 
            name="timezone"
            value={formData.timezone}
            onChange={handleChange}
            className="w-full p-2 border rounded bg-background"
          >
            <option value="UTC">UTC</option>
            <option value="EST">Eastern Time (EST)</option>
            <option value="CST">Central Time (CST)</option>
            <option value="PST">Pacific Time (PST)</option>
            <option value="EAT">East Africa Time (EAT)</option>
          </select>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="darkMode">Dark Mode</Label>
            <p className="text-sm text-muted-foreground">Enable dark mode for the application</p>
          </div>
          <div className="flex items-center space-x-2">
            <Sun className="h-4 w-4 text-muted-foreground" />
            <Switch 
              id="darkMode" 
              name="darkMode"
              checked={formData.darkMode}
              onCheckedChange={(checked) => handleSwitchChange('darkMode', checked)}
            />
            <Moon className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
        
        <Button onClick={handleSaveGeneralSettings} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : 'Save Settings'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default GeneralSettings;
