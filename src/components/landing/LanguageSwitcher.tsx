import React, { useState, useRef, useEffect } from 'react';
import { Globe } from 'lucide-react';

const GOOGLE_LANG_MAP = {
  en: 'English',
  sw: 'Swahili',
};

const languages = [
  { code: 'sw', label: 'Swahili', flag: '🇰🇪' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];

export default function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Inject Google Translate script on mount
  useEffect(() => {
    if (!window.googleTranslateElementInit) {
      window.googleTranslateElementInit = function () {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement({
            pageLanguage: 'en',
            includedLanguages: 'en,sw',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
          }, 'google_translate_element');
        }
      };
      const script = document.createElement('script');
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Google Translate language change handler
  const handleLanguageChange = (lang: string) => {
    setOpen(false);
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

  return (
    <div ref={ref} className="relative inline-block text-left">
      {/* Google Translate widget, visually hidden but NOT display:none. */}
      {/* Add the following CSS to your global styles (e.g., index.css) to hide the Google Translate top bar:
      .goog-te-banner-frame.skiptranslate { display: none !important; }
      body { top: 0px !important; }
      */}
      <div id="google_translate_element" style={{ position: 'absolute', left: '-9999px', top: 'auto', width: 0, height: 0, overflow: 'hidden' }} />
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-center w-10 h-10 rounded-full bg-muted hover:bg-accent focus:outline-none transition-colors"
        aria-label="Select language"
        type="button"
      >
        <Globe className="w-5 h-5 text-primary" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-background border border-border rounded-lg shadow-lg z-10">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className="flex items-center w-full px-4 py-2 hover:bg-accent text-left"
            >
              <span className="mr-2 text-lg">{lang.flag}</span>
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
} 