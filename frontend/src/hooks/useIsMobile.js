import { useState, useEffect } from "react";

// Threshold matches typical phone viewport width.
// 600px covers all common phones in portrait orientation.
const MOBILE_BREAKPOINT = 600;

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => window.innerWidth <= MOBILE_BREAKPOINT
  );

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return isMobile;
}