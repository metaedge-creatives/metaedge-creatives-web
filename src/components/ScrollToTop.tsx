import { useEffect } from "react";
import { useLocation } from "@/lib/wouter-compat";

export default function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return null;
}
