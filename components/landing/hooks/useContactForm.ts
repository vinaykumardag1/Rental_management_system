import { useState } from "react";

export function useContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    propertyName: "",
    city: "",
    planInterest: "Growth Suite",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectPlan = (planTitle: string) => {
    setFormData((prev) => ({ ...prev, planInterest: planTitle }));
    const contactElem = document.getElementById("contact-section");
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: "smooth" });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!formData.name.trim() || !formData.phone.trim() || !formData.email.trim()) {
      setError("Please complete all required fields (Full Name, Phone Number, and Email).");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request.");
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSuccess(false);
    setError(null);
    setFormData({
      name: "",
      phone: "",
      email: "",
      propertyName: "",
      city: "",
      planInterest: "Growth Suite",
      message: "",
    });
  };

  return {
    formData,
    setFormData,
    loading,
    success,
    setSuccess,
    error,
    selectPlan,
    submit,
    reset,
  };
}
