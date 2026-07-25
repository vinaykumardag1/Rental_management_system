import { useState } from "react";

export function useFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const toggleFaq = (index: number) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  return {
    openFaq,
    toggleFaq,
  };
}
