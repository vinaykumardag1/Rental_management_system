import { useState } from "react";

export function usePricing() {
  const [isAnnual, setIsAnnual] = useState(false);
  const toggleBilling = () => setIsAnnual((prev) => !prev);

  return {
    isAnnual,
    setIsAnnual,
    toggleBilling,
  };
}
