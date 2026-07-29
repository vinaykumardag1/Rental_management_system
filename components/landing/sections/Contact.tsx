import React from "react";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface ContactProps {
  formData: {
    name: string;
    phone: string;
    email: string;
    propertyName: string;
    city: string;
    planInterest: string;
    message: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  loading: boolean;
  success: boolean;
  error: string | null;
  submit: (e: React.FormEvent) => Promise<void>;
  reset: () => void;
}

export default function Contact({
  formData,
  setFormData,
  loading,
  success,
  error,
  submit,
  reset,
}: ContactProps) {
  const { language, t } = useLanguage();

  return (
    <section
      id="contact-section"
      className="py-24 px-6 border-t border-slate-800/80 bg-slate-950 relative z-10"
    >
      <div className="mx-auto max-w-5xl">
        <div className="relative rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-8 sm:p-14 shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> {t.contactBadge}
            </span>
            <h2 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight">
              {t.contactHeading}
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              {t.contactDesc}
            </p>
          </div>

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-emerald-950/80 border border-emerald-500/40 rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto"
            >
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-bold text-white">{t.contactSuccessTitle} {formData.name}!</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {t.contactSuccessDesc}
              </p>
              <button
                onClick={reset}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors"
              >
                {t.contactSubmitAnother}
              </button>
            </motion.div>
          ) : (
            <form onSubmit={submit} className="space-y-6 max-w-3xl mx-auto">
              {error && (
                <div className="p-4 bg-rose-950/80 border border-rose-500/40 rounded-xl text-rose-200 text-xs font-medium">
                  ⚠️ {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    {t.contactFormLabelName} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.contactFormPlaceholderName}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    {t.contactFormLabelPhone} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={t.contactFormPlaceholderPhone}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    {t.contactFormLabelEmail} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder={t.contactFormPlaceholderEmail}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    {t.contactFormLabelPlan}
                  </label>
                  <select
                    value={formData.planInterest}
                    onChange={(e) => setFormData({ ...formData, planInterest: e.target.value })}
                    className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors bg-slate-950"
                  >
                    <option value="Starter Pack">{language === "hi" ? "स्टार्टर पैक (2 पीजी तक)" : language === "te" ? "స్టార్టర్ ప్యాక్ (2 పిజిల వరకు)" : "Starter Pack (Up to 2 PGs)"}</option>
                    <option value="Growth Suite">{language === "hi" ? "ग्रोथ सुइट (10 पीजी तक)" : language === "te" ? "గ్రోత్ సూట్ (10 పిజిల వరకు)" : "Growth Suite (Up to 10 PGs)"}</option>
                    <option value="Scale Ecosystem">{language === "hi" ? "स्केल इकोसिस्टम (असीमित पीजी)" : language === "te" ? "స్కేల్ ఎకోసిస్టమ్ (అపరిమిత పిజిలు)" : "Scale Ecosystem (Unlimited PGs)"}</option>
                    <option value="Custom Enterprise">{language === "hi" ? "कस्टम एंटरप्राइज / चेन" : language === "te" ? "కస్టమ్ ఎంటర్‌ప్రైజ్ / చైన్స్" : "Custom Enterprise / Chains"}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    {t.contactFormLabelPgName}
                  </label>
                  <input
                    type="text"
                    placeholder={t.contactFormPlaceholderPgName}
                    value={formData.propertyName}
                    onChange={(e) => setFormData({ ...formData, propertyName: e.target.value })}
                    className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    {t.contactFormLabelCity}
                  </label>
                  <input
                    type="text"
                    placeholder={t.contactFormPlaceholderCity}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  {t.contactFormLabelMessage}
                </label>
                <textarea
                  rows={3}
                  placeholder={t.contactFormPlaceholderMessage}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                />
              </div>

              <div className="text-center pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:shadow-emerald-500/30 text-white font-bold text-base rounded-xl shadow-xl transition-all flex items-center justify-center gap-3 mx-auto disabled:opacity-50"
                >
                  {loading ? (
                    language === "hi" ? "अनुरोध सबमिट किया जा रहा है..." : language === "te" ? "అభ్యర్థన సమర్పించబడుతోంది..." : "Submitting Request..."
                  ) : (
                    <>
                      <span>{t.contactFormSubmit}</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
