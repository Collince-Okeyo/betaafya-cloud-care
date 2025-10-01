
import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { Facebook, Github, Heart, Linkedin, Twitter } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="border-t border-border bg-muted/20 py-6 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-4 md:mb-0">
            <Logo size="md" />
            <p className="text-sm text-muted-foreground ml-4 max-w-xs">
              Streamlining healthcare management with secure records.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end space-y-2">
            <p className="text-sm text-muted-foreground">
              &copy; {currentYear} BetaAfya. All rights reserved.<br />
              <span className="inline-flex items-center ml-2">
                <Heart size={24} className="inline text-destructive mr-1" /> for a better
                healthcare
              </span>
            </p>
            
            <div className="flex items-center space-x-4">
              <a 
                href="https://github.com/Collince-Okeyo" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Github size={20} />
              </a>
              <a 
                href="https://www.linkedin.com/in/collince-okeyo/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin size={20} />
              </a>
              <a 
                href="https://x.com/_collinceokeyo" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Twitter size={20} />
              </a>
            </div>
            
            <p className="text-xs text-muted-foreground">
              Powered by Ramg Technologies
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
