
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}

// Adding the alias for backward compatibility
export const useMobile = () => {
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  
  React.useEffect(() => {
    // On mobile, sidebar starts closed by default
    if (isMobile) {
      setIsSidebarOpen(false);
    }
    
    // Try to read saved preference from localStorage
    const savedState = localStorage.getItem('sidebar-state');
    if (savedState) {
      setIsSidebarOpen(savedState === 'open');
    }
  }, [isMobile]);
  
  const toggleSidebar = React.useCallback(() => {
    setIsSidebarOpen(prevState => {
      const newState = !prevState;
      // Save preference to localStorage
      localStorage.setItem('sidebar-state', newState ? 'open' : 'closed');
      return newState;
    });
  }, []);
  
  return { isMobile, isSidebarOpen, toggleSidebar };
};
