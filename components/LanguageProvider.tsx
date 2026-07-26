"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type AppLanguage = "en" | "hi" | "te";

export const LANGUAGE_OPTIONS: Array<{ value: AppLanguage; label: string }> = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "te", label: "తెలుగు" },
];

export const translations = {
  en: {
    dashboardOverview: "Dashboard Overview",
    stayHubCrm: "RentPGMS",
    themeSettings: "Theme Settings",
    myProfile: "My Profile",
    logout: "Logout",
    appearance: "Appearance",
    accentColor: "Accent Color",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    systemTheme: "System Theme",
    residentAt: "Resident at:",
    language: "Language",
    signIn: "Sign In",
    getStarted: "Get Started",
    registerProperties: "Register Your Properties",
    consoleLogin: "Console Login",
    heroEyebrow: "Next-Gen Enterprise Architecture",
    heroTitleLine1: "The Full-Scale CRM",
    heroTitleLine2: "For Modern Co-Living",
    heroTitleLine3: "& PG Networks.",
    heroDescription: "Consolidate multiple real-estate entities down to single-bed assignments. Sync automated billing through WhatsApp Meta infrastructure, track tenant ledgers seamlessly, and manage properties dynamically across multiple regions.",
    superAdmin: "Super Admin",
    ownerSuite: "Owner Suite",
    automation: "Automation",
    features: "Features",
    pricing: "Pricing",
    dashboard: "Dashboard",
    roomsAndBeds: "Rooms & Beds",
    tenants: "Tenants",
    rentLedger: "Rent Ledger",
    complaints: "Complaints",
    expenses: "Expenses",
    whatsapp: "WhatsApp",
    dataHub: "Data Hub",
    staff: "Staff & Workforce",
    activeProperty: "Active Property",
    allProperties: "All Properties",
    otherLocations: "Other Locations",
    signInToManage: "Sign in to manage your PG properties",
    emailAddress: "Email Address",
    password: "Password",
    forgotPassword: "Forgot Password?",
    registerPgOwner: "Register PG Owner",
    ownerSignup: "Owner Signup",
    signupSubtitle: "Get started with your trial plan on RentPGMS",
    fullName: "Full Name",
    phoneNumber: "Phone Number",
    signUp: "Sign Up",
    alreadyHaveAccount: "Already have an account?",
  },
  hi: {
    dashboardOverview: "डैशबोर्ड अवलोकन",
    stayHubCrm: "RentPGMS",
    themeSettings: "थीम सेटिंग्स",
    myProfile: "मेरा प्रोफ़ाइल",
    logout: "लॉग आउट",
    appearance: "दिखावट",
    accentColor: "एक्सेंट रंग",
    lightMode: "हल्की थीम",
    darkMode: "गहरी थीम",
    systemTheme: "सिस्टम थीम",
    residentAt: "निवासी यहाँ:",
    language: "भाषा",
    signIn: "साइन इन",
    getStarted: "शुरू करें",
    registerProperties: "अपने Properties रजिस्टर करें",
    consoleLogin: "कंसोल लॉगिन",
    heroEyebrow: "अग्रणी एंटरप्राइज़ आर्किटेक्चर",
    heroTitleLine1: "आधुनिक को-लिविंग",
    heroTitleLine2: "के लिए पूर्ण-स्केल CRM",
    heroTitleLine3: "और PG नेटवर्क।",
    heroDescription: "एकाधिक रियल-एस्टेट एंटिटीज़ को एकल-बेड असाइनमेंट्स तक समेकित करें। WhatsApp Meta इन्फ्रास्ट्रक्चर के जरिए ऑटोमेटेड बिलिंग को सिंक करें, tenant लेजर को सहजता से ट्रैक करें, और कई क्षेत्रों में प्रॉपर्टीज़ को गतिशील रूप से प्रबंधित करें।",
    superAdmin: "सुपर एडमिन",
    ownerSuite: "मालिक सूट",
    automation: "ऑटोमेशन",
    features: "विशेषताएँ",
    pricing: "मूल्य निर्धारण",
    dashboard: "डैशबोर्ड",
    roomsAndBeds: "कमरे और बिस्तर",
    tenants: "किरायेदार",
    rentLedger: "किराया खाता",
    complaints: "शिकायतें",
    expenses: "खर्च",
    whatsapp: "व्हाट्सएप",
    dataHub: "डेटा हब",
    staff: "कर्मचारी और कार्यबल",
    activeProperty: "सक्रिय प्रॉपर्टी",
    allProperties: "सभी प्रॉपर्टी",
    otherLocations: "अन्य स्थान",
    signInToManage: "अपने PG प्रॉपर्टी को प्रबंधित करने के लिए साइन इन करें",
    emailAddress: "ईमेल पता",
    password: "पासवर्ड",
    forgotPassword: "पासवर्ड भूल गए?",
    registerPgOwner: "PG मालिक पंजीकरण",
    ownerSignup: "मालिक साइनअप",
    signupSubtitle: "RentPGMS पर अपने ट्रायल प्लान के साथ शुरुआत करें",
    fullName: "पूरा नाम",
    phoneNumber: "फोन नंबर",
    signUp: "साइन अप",
    alreadyHaveAccount: "क्या आपके पास पहले से खाता है?",
  },
  te: {
    dashboardOverview: "డాష్‌బోర్డ్ అవలోకనం",
    stayHubCrm: "RentPGMS",
    themeSettings: "థీమ్ సెట్టింగ్స్",
    myProfile: "నా ప్రొఫైల్",
    logout: "లాగ్ అవుట్",
    appearance: "ప్రదర్శన",
    accentColor: "యాక్సెంట్ కలర్",
    lightMode: "లైట్ మోడ్",
    darkMode: "డార్క్ మోడ్",
    systemTheme: "సిస్టమ్ థీమ్",
    residentAt: "నివాసి यहाँ:",
    language: "భాష",
    signIn: "సైన్ ఇన్",
    getStarted: "ప్రారంభించండి",
    registerProperties: "మీ ప్రాపర్టీలను నమోదు చేయండి",
    consoleLogin: "కాన్సోల్ లాగిన్",
    heroEyebrow: "అగ్రతర ఎంటర్ప్రైజ్ ఆర్కిటెక్చర్",
    heroTitleLine1: "ఆధునిక కో-లివింగ్",
    heroTitleLine2: "కోసం పూర్తి-స్థాయి CRM",
    heroTitleLine3: "మరియు PG నెట్‌వర్క్స్.",
    heroDescription: "అనేక రియల్-ఎస్టేట్ ఎంటిటీలను ఒకే-బెడ్ అసైన్మెంట్లకు ఏకం చేయండి. WhatsApp Meta ఇన్‌ఫ్రాస్ట్రక్చర్ ద్వారా ఆటోమేటెడ్ బిల్లింగ్ని సమకాలీకరించండి, టెనెంట్ లెడ్జర్లను సులభంగా ట్రాక్ చేయండి మరియు అనేక ప్రాంతాలలో ఆస్తులను డైనమిక్గా నిర్వహించండి.",
    superAdmin: "సూపర్ అడ్మిన్",
    ownerSuite: "మాలిక్ సూట్",
    automation: "ఆటోమేషన్",
    features: "విశేషాలు",
    pricing: "ధర",
    dashboard: "డాష్‌బోర్డ్",
    roomsAndBeds: "గదులు & బెడ్‌లు",
    tenants: "అద్దెదారులు",
    rentLedger: "అద్దె లెడ్జర్",
    complaints: "ఫిర్యాదులు",
    expenses: "ఖర్చులు",
    whatsapp: "వాట్సాప్",
    dataHub: "డేటా హబ్",
    staff: "సిబ్బంది & శ్రామికశక్తి",
    activeProperty: "సక్రియ ప్రాపర్టీ",
    allProperties: "అన్ని ప్రాపర్టీలు",
    otherLocations: "ఇతర స్థలాలు",
    signInToManage: "మీ PG ప్రాపర్టీలను నిర్వహించడానికి సైన్ ఇన్ చేయండి",
    emailAddress: "ఇమెయిల్ చిరునామా",
    password: "పాస్వర్డ్",
    forgotPassword: "పాస్వర్డ్ మర్చిపోయారా?",
    registerPgOwner: "PG ఆన్లైన్ మాలిక్ నమోదు",
    ownerSignup: "మాలిక్ సైన్ అప్",
    signupSubtitle: "RentPGMS‌లో మీ ట్రయల్ ప్లాన్‌తో ప్రారంభించండి",
    fullName: "పూర్తి పేరు",
    phoneNumber: "ఫోన్ నంబర్",
    signUp: "సైన్ అప్",
    alreadyHaveAccount: "ఇప్పటికే ఖాతా ఉందా?",
  },
} as const;

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (typeof translations)[AppLanguage];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
const STORAGE_KEY = "stayhub-language";

function getStoredLanguage(): AppLanguage {
  if (typeof window === "undefined") {
    return "en";
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "hi" || stored === "te" ? stored : "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en");

  useEffect(() => {
    setLanguageState(getStoredLanguage());
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language === "hi" ? "hi" : language === "te" ? "te" : "en";
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage: (nextLanguage: AppLanguage) => setLanguageState(nextLanguage),
      t: translations[language],
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside a LanguageProvider");
  }

  return context;
}
