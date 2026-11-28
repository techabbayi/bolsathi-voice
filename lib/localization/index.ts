import { LanguageCode } from '@/types';

export interface TranslationStrings {
  appName: string;
  tagline: string;
  greeting: (name: string) => string;
  subtitle: string;
  tapToSpeak: string;
  listening: string;
  processing: string;
  stopListening: string;
  tryDemoCommand: string;
  whatWouldYouLike: string;
  helpHint: string;
  todaySummary: string;
  salesToday: string;
  expensesToday: string;
  netRecorded: string;
  pendingDues: string;
  confirmTitle: string;
  confirmSubtitle: string;
  confirmSave: string;
  edit: string;
  cancel: string;
  savedSuccess: string;
  tabs: {
    speak: string;
    business: string;
    customers: string;
    stock: string;
  };
  demoModeBadge: string;
  resetDemo: string;
}

export const translations: Record<LanguageCode, TranslationStrings> = {
  te: {
    appName: 'బోల్‌సాథి',
    tagline: 'మీ వ్యాపారం. మాట్లాడండి చాలు.',
    greeting: (name: string) => `నమస్తే, ${name} 👋`,
    subtitle: 'మీ దుకాణాన్ని సులభంగా నిర్వహించండి.',
    tapToSpeak: 'నొక్కి మాట్లాడండి',
    listening: 'వింటున్నాను... మాట్లాడండి',
    processing: 'అర్థం చేసుకుంటున్నాను...',
    stopListening: 'ఆపండి',
    tryDemoCommand: 'డెమో ఆదేశం ప్రయత్నించండి',
    whatWouldYouLike: 'మీరు ఏమి చేయాలనుకుంటున్నారు?',
    helpHint: 'అమ్మకాలు, ఖర్చులు, అప్పులు మరియు స్టాక్ కోసం నేను సహాయం చేయగలను.',
    todaySummary: 'ఈరోజు సారాంశం',
    salesToday: 'ఈరోజు అమ్మకాలు',
    expensesToday: 'ఈరోజు ఖర్చులు',
    netRecorded: 'రికార్డు చేసిన నికర మొత్తం',
    pendingDues: 'కస్టమర్ల నుంచి రావలసిన బకాయిలు',
    confirmTitle: 'ఇది నేను అర్థం చేసుకున్నది',
    confirmSubtitle: 'సేవ్ చేయడానికి ముందు దయచేసి సరిచూసుకోండి.',
    confirmSave: 'నిర్ధారించి సేవ్ చేయండి',
    edit: 'సవరించండి',
    cancel: 'రద్దు చేయండి',
    savedSuccess: 'విజయవంతంగా రికార్డ్ చేయబడింది!',
    tabs: {
      speak: 'మాట్లాడు',
      business: 'వ్యాపారం',
      customers: 'కస్టమర్లు',
      stock: 'స్టాక్',
    },
    demoModeBadge: 'డెమో మోడ్',
    resetDemo: 'డెమో డేటా రీసెట్ చేయండి',
  },
  hi: {
    appName: 'बोलसाथी',
    tagline: 'आपका व्यापार। बस बोलिए।',
    greeting: (name: string) => `नमस्ते, ${name} 👋`,
    subtitle: 'आइए अपनी दुकान का हिसाब रखें।',
    tapToSpeak: 'दबाकर बोलें',
    listening: 'सुन रहा हूँ... बोलिए',
    processing: 'समझ रहा हूँ...',
    stopListening: 'रोकें',
    tryDemoCommand: 'डेमो कमांड आज़माएं',
    whatWouldYouLike: 'आप क्या दर्ज करना चाहते हैं?',
    helpHint: 'मैं आपकी बिक्री, खर्च, उधारी और स्टॉक में मदद कर सकता हूँ।',
    todaySummary: 'आज का सारांश',
    salesToday: 'आज की बिक्री',
    expensesToday: 'आज का खर्च',
    netRecorded: 'दर्ज किया गया शुद्ध हिसाब',
    pendingDues: 'ग्राहकों पर बकाया',
    confirmTitle: 'मुझे यह समझ आया',
    confirmSubtitle: 'सेव करने से पहले कृपया जाँच लें।',
    confirmSave: 'पुष्टि करें और सेव करें',
    edit: 'बदलें',
    cancel: 'रद्द करें',
    savedSuccess: 'सफलतापूर्वक दर्ज हो गया!',
    tabs: {
      speak: 'बोलें',
      business: 'व्यापार',
      customers: 'ग्राहक',
      stock: 'स्टॉक',
    },
    demoModeBadge: 'डेमो मोड',
    resetDemo: 'डेमो डेटा रीसेट करें',
  },
  en: {
    appName: 'Bolsaati',
    tagline: 'Your business. Just speak.',
    greeting: (name: string) => `Namaste, ${name} 👋`,
    subtitle: "Let's manage your shop.",
    tapToSpeak: 'Tap and speak',
    listening: 'Listening... speak now',
    processing: 'Understanding...',
    stopListening: 'Stop listening',
    tryDemoCommand: 'Try a demo command',
    whatWouldYouLike: 'What would you like to do?',
    helpHint: 'I can help with your sales, expenses, customers, and stock.',
    todaySummary: "Today's summary",
    salesToday: 'Sales today',
    expensesToday: 'Expenses today',
    netRecorded: 'Net from recorded entries',
    pendingDues: 'Pending customer dues',
    confirmTitle: "Here's what I understood",
    confirmSubtitle: 'Please confirm before saving.',
    confirmSave: 'Confirm and save',
    edit: 'Edit',
    cancel: 'Cancel',
    savedSuccess: 'Successfully saved!',
    tabs: {
      speak: 'Speak',
      business: 'Business',
      customers: 'Customers',
      stock: 'Stock',
    },
    demoModeBadge: 'Demo mode',
    resetDemo: 'Reset demo data',
  },
};
