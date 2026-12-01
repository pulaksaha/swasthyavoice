// Comprehensive language registry, script detection, and localized UI strings for SwasthyaVoice.
// Supports major Indian languages, global languages, and code-mixed speech.
const LANGUAGES = [
  { code: "auto", bcp47: "en-IN", name: "Auto / Mixed", native: "Auto / Mixed", quick: true },
  { code: "en", bcp47: "en-IN", name: "English", native: "English", quick: true },
  { code: "hi", bcp47: "hi-IN", name: "Hindi", native: "हिन्दी", quick: true },
  { code: "kn", bcp47: "kn-IN", name: "Kannada", native: "ಕನ್ನಡ", quick: true },
  { code: "ta", bcp47: "ta-IN", name: "Tamil", native: "தமிழ்", quick: true },
  { code: "te", bcp47: "te-IN", name: "Telugu", native: "తెలుగు", quick: true },
  { code: "ml", bcp47: "ml-IN", name: "Malayalam", native: "മലയാളം", quick: true },
  { code: "bn", bcp47: "bn-IN", name: "Bengali", native: "বাংলা", quick: true },
  { code: "mr", bcp47: "mr-IN", name: "Marathi", native: "मराठी", quick: true },
  { code: "gu", bcp47: "gu-IN", name: "Gujarati", native: "ગુજરાતી", quick: true },
  { code: "pa", bcp47: "pa-IN", name: "Punjabi", native: "ਪੰਜਾਬੀ", quick: false },
  { code: "or", bcp47: "or-IN", name: "Odia", native: "ଓଡ଼ିଆ", quick: false },
  { code: "ur", bcp47: "ur-IN", name: "Urdu", native: "اردو", quick: false },
  { code: "as", bcp47: "as-IN", name: "Assamese", native: "অসমীয়া", quick: false },
  { code: "ne", bcp47: "ne-NP", name: "Nepali", native: "नेपाली", quick: false },
  { code: "si", bcp47: "si-LK", name: "Sinhala", native: "සිංහල", quick: false },
  { code: "es", bcp47: "es-ES", name: "Spanish", native: "Español", quick: false },
  { code: "fr", bcp47: "fr-FR", name: "French", native: "Français", quick: false },
  { code: "de", bcp47: "de-DE", name: "German", native: "Deutsch", quick: false },
  { code: "pt", bcp47: "pt-BR", name: "Portuguese", native: "Português", quick: false },
  { code: "ar", bcp47: "ar-SA", name: "Arabic", native: "العربية", quick: false },
  { code: "zh", bcp47: "zh-CN", name: "Chinese (Mandarin)", native: "中文", quick: false },
  { code: "ja", bcp47: "ja-JP", name: "Japanese", native: "日本語", quick: false },
  { code: "ko", bcp47: "ko-KR", name: "Korean", native: "한국어", quick: false },
  { code: "ru", bcp47: "ru-RU", name: "Russian", native: "Русский", quick: false },
  { code: "it", bcp47: "it-IT", name: "Italian", native: "Italiano", quick: false },
  { code: "tr", bcp47: "tr-TR", name: "Turkish", native: "Türkçe", quick: false },
  { code: "th", bcp47: "th-TH", name: "Thai", native: "ไทย", quick: false },
  { code: "vi", bcp47: "vi-VN", name: "Vietnamese", native: "Tiếng Việt", quick: false },
  { code: "id", bcp47: "id-ID", name: "Indonesian", native: "Bahasa Indonesia", quick: false },
  { code: "sw", bcp47: "sw-KE", name: "Swahili", native: "Kiswahili", quick: false },
];

const LANG_MAP = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]));

const T_ALL = {
  en: {
    greet: "Hello! Please tell me what is troubling you.",
    dur: "How long have you had this?",
    sev: "How bad is it: mild, moderate or severe?",
    other: "Do you have any other problems, medications, or allergies?",
    done: "Thank you. Your details have been prepared for the doctor to review.",
    rep: "Sorry, I could not hear that clearly. Could you please say it again?",
    urg: "This may be urgent. Please seek medical help immediately or call 112.",
    conf: "I am not fully sure I understood. Please check the text and correct it if needed.",
    tapMic: "Tap the mic and speak.",
  },
  hi: {
    greet: "नमस्ते! बताइए, आपको क्या तकलीफ़ है?",
    dur: "यह कितने समय से है?",
    sev: "तकलीफ़ कितनी है: हल्की, मध्यम या बहुत तेज़?",
    other: "क्या कोई और परेशानी, दवाई या एलर्जी है?",
    done: "धन्यवाद। आपकी जानकारी डॉक्टर के देखने के लिए तैयार है।",
    rep: "माफ़ कीजिए, मुझे साफ़ सुनाई नहीं दिया। कृपया दोबारा बोलिए।",
    urg: "यह आपातकाल हो सकता है। कृपया तुरंत डॉक्टर से मिलें या 112 पर कॉल करें।",
    conf: "मुझे पूरा यकीन नहीं है कि मैंने सही समझा। कृपया लिखा हुआ जाँचें और ठीक करें।",
    tapMic: "माइक दबाकर बोलिए।",
  },
  kn: {
    greet: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಏನು ತೊಂದರೆ ಇದೆ ಎಂದು ಹೇಳಿ.",
    dur: "ಇದು ಎಷ್ಟು ದಿನಗಳಿಂದ ಇದೆ?",
    sev: "ತೊಂದರೆ ಎಷ್ಟಿದೆ: ಸ್ವಲ್ಪ, ಮಧ್ಯಮ ಅಥವಾ ತುಂಬಾ?",
    other: "ಬೇರೆ ಯಾವುದಾದರೂ ತೊಂದರೆ, ಔಷಧಿ ಅಥವಾ ಅಲರ್ಜಿ ಇದೆಯೇ?",
    done: "ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ವೈದ್ಯರ ಪರಿಶೀಲನೆಗೆ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.",
    rep: "ಕ್ಷಮಿಸಿ, ಸರಿಯಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.",
    urg: "ಇದು ತುರ್ತು ಆಗಿರಬಹುದು. ತಕ್ಷಣ ವೈದ್ಯರನ್ನು ಭೇಟಿಮಾಡಿ ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ.",
    conf: "ನಾನು ಸರಿಯಾಗಿ ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ ಎಂದು ಖಚಿತವಿಲ್ಲ. ದಯವಿಟ್ಟು ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.",
    tapMic: "ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ.",
  },
  ta: {
    greet: "வணக்கம்! உங்களுக்கு என்ன பிரச்சனை என்று சொல்லுங்கள்.",
    dur: "இது எத்தனை நாட்களாக உள்ளது?",
    sev: "இதன் தீவிரம் எப்படி உள்ளது: லேசானது, மிதமானது அல்லது கடுமையானதா?",
    other: "வேறு ஏதேனும் பிரச்சனைகள், மருந்துகள் அல்லது ஒவ்வாமை உள்ளதா?",
    done: "நன்றி. உங்கள் விவரங்கள் மருத்துவர் பார்ப்பதற்காகத் தயாரிக்கப்பட்டுள்ளன.",
    rep: "மன்னிக்கவும், தெளிவாகக் கேட்கவில்லை. தயவுசெய்து மீண்டும் சொல்லுங்கள்.",
    urg: "இது அவசர நிலையாக இருக்கலாம். உடனடியாக மருத்துவ உதவி பெறவும் அல்லது 112 ஐ அழைக்கவும்.",
    conf: "சரியாகப் புரிந்ததா என உறுதியாகத் தெரியவில்லை. உரையைச் சரிபார்க்கவும்.",
    tapMic: "மைக்கைத் தட்டிப் பேசுங்கள்.",
  },
  te: {
    greet: "నమస్కారం! మీకు ఏమి ఇబ్బందిగా ఉందో చెప్పండి.",
    dur: "ఇది ఎన్ని రోజులుగా ఉంది?",
    sev: "తీవ్రత ఎలా ఉంది: తక్కువ, మధ్యస్థం లేదా ఎక్కువగా ఉందా?",
    other: "ఇంకేమైనా సమస్యలు, మందులు లేదా అలర్జీలు ఉన్నాయా?",
    done: "ధన్యవాదాలు. మీ వివరాలు డాక్టర్ పరిశీలన కోసం సిద్ధంగా ఉన్నాయి.",
    rep: "క్షమించండి, సరిగ్గా వినిపించలేదు. దయచేసి మళ్లీ చెప్పండి.",
    urg: "ఇది అత్యవసర పరిస్థితి కావచ్చు. వెంటనే వైద్య సహాయం తీసుకోండి లేదా 112 కు కాల్ చేయండి.",
    conf: "నేను సరిగ్గా అర్థం చేసుకున్నానో లేదో ఖచ్చితంగా తెలియదు. దయచేసి టెక్స్ట్‌ను సరిచూడండి.",
    tapMic: "మైక్ నొక్కి మాట్లాడండి.",
  },
  ml: {
    greet: "നമസ്കാരം! നിങ്ങൾക്ക് എന്താണ് ബുദ്ധിമുട്ട് എന്ന് പറയൂ.",
    dur: "ഇത് എത്ര ദിവസമായിട്ടുണ്ട്?",
    sev: "ബുദ്ധിമുട്ട് എത്രത്തോളമുണ്ട്: ചെറുത്, ഇടത്തരം, അതോ കഠിനമോ?",
    other: "മറ്റെന്തെങ്കിലും പ്രശ്നങ്ങളോ മരുന്നുകളോ അലർജിയോ ഉണ്ടോ?",
    done: "നന്ദി. നിങ്ങളുടെ വിവരങ്ങൾ ഡോക്ടറുടെ പരിശോധനയ്ക്കായി തയ്യാറാക്കിയിട്ടുണ്ട്.",
    rep: "ക്ഷമിക്കണം, വ്യക്തമായി കേട്ടില്ല. ദയവായി വീണ്ടും പറയൂ.",
    urg: "ഇതൊരു അടിയന്തര സാഹചര്യമാകാം. ഉടൻ വൈദ്യസഹായം തേടുക അല്ലെങ്കിൽ 112-ൽ വിളിക്കുക.",
    conf: "ശരിയായി മനസ്സിലായോ എന്ന് ഉറപ്പില്ല. ദയവായി എഴുതിയത് പരിശോധിക്കുക.",
    tapMic: "മൈക്ക് അമർത്തി സംസാരിക്കുക.",
  },
  bn: {
    greet: "নমস্কার! আপনার কী সমস্যা হচ্ছে বলুন।",
    dur: "এটি কতদিন ধরে হচ্ছে?",
    sev: "সমস্যাটি কতটা গুরুতর: হালকা, মাঝারি না তীব্র?",
    other: "অন্য কোনো সমস্যা, ওষুধ বা অ্যালার্জি আছে কি?",
    done: "ধন্যবাদ। ডাক্তারের দেখার জন্য আপনার তথ্য প্রস্তুত করা হয়েছে।",
    rep: "দুঃখিত, স্পষ্ট শুনতে পাইনি। অনুগ্রহ করে আবার বলুন।",
    urg: "এটি জরুরি অবস্থা হতে পারে। অনুগ্রহ করে অবিলম্বে চিকিৎসা নিন অথবা 112-এ কল করুন।",
    conf: "সঠিকভাবে বুঝতে পেরেছি কিনা নিশ্চিত নই। অনুগ্রহ করে লেখাটি যাচাই করুন।",
    tapMic: "মাইকে ট্যাপ করে কথা বলুন।",
  },
  mr: {
    greet: "नमस्कार! तुम्हाला काय त्रास होत आहे ते सांगा.",
    dur: "हा त्रास किती दिवसांपासून आहे?",
    sev: "त्रास किती आहे: सौम्य, मध्यम की तीव्र?",
    other: "इतर काही त्रास, औषधे किंवा ॲलर्जी आहे का?",
    done: "धन्यवाद. तुमची माहिती डॉक्टरांच्या तपासणीसाठी तयार आहे.",
    rep: "माफ करा, स्पष्ट ऐकू आले नाही. कृपया पुन्हा सांगा.",
    urg: "ही आणीबाणी असू शकते. कृपया त्वरित वैद्यकीय मदत घ्या किंवा 112 वर कॉल करा.",
    conf: "मला नीट समजले की नाही याची खात्री नाही. कृपया मजकूर तपासा.",
    tapMic: "माइक दाबून बोला.",
  },
  gu: {
    greet: "નમસ્તે! તમને શું તકલીફ છે તે કહો.",
    dur: "આ કેટલા સમયથી છે?",
    sev: "તકલીફ કેટલી છે: હળવી, મધ્યમ કે ગંભીર?",
    other: "બીજી કોઈ તકલીફ, દવાઓ કે એલર્જી છે?",
    done: "આભાર. તમારી માહિતી ડૉક્ટરની સમીક્ષા માટે તૈયાર છે.",
    rep: "માફ કરશો, સ્પષ્ટ સંભળાયું નહીં. કૃપા કરીને ફરીથી બોલો.",
    urg: "આ કટોકટી હોઈ શકે છે. કૃપા કરીને તાત્કાલિક તબીબી મદદ લો અથવા 112 પર કૉલ કરો.",
    conf: "મને ખાતરી નથી કે હું બરાબર સમજ્યો છું. કૃપા કરીને લખાણ તપાસો.",
    tapMic: "માઇક દબાવીને બોલો.",
  },
  pa: {
    greet: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਦੱਸੋ, ਤੁਹਾਨੂੰ ਕੀ ਤਕਲੀਫ਼ ਹੈ?",
    dur: "ਇਹ ਕਿੰਨੇ ਸਮੇਂ ਤੋਂ ਹੈ?",
    sev: "ਤਕਲੀਫ਼ ਕਿੰਨੀ ਹੈ: ਹਲਕੀ, ਦਰਮਿਆਨੀ ਜਾਂ ਤੇਜ਼?",
    other: "ਕੀ ਕੋਈ ਹੋਰ ਸਮੱਸਿਆ, ਦਵਾਈ ਜਾਂ ਐਲਰਜੀ ਹੈ?",
    done: "ਧੰਨਵਾਦ। ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਡਾਕਟਰ ਦੇ ਦੇਖਣ ਲਈ ਤਿਆਰ ਹੈ।",
    rep: "ਮਾਫ਼ ਕਰਨਾ, ਸਾਫ਼ ਸੁਣਾਈ ਨਹੀਂ ਦਿੱਤਾ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਬੋਲੋ।",
    urg: "ਇਹ ਐਮਰਜੈਂਸੀ ਹੋ ਸਕਦੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਤੁਰੰਤ ਡਾਕਟਰ ਨੂੰ ਮਿਲੋ ਜਾਂ 112 ਤੇ ਕਾਲ ਕਰੋ।",
    conf: "ਮੈਨੂੰ ਪੂਰਾ ਯਕੀਨ ਨਹੀਂ ਕਿ ਮੈਂ ਸਹੀ ਸਮਝਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਲਿਖਿਆ ਹੋਇਆ ਚੈੱਕ ਕਰੋ।",
    tapMic: "ਮਾਈਕ ਦਬਾ ਕੇ ਬੋਲੋ।",
  },
  ur: {
    greet: "السلام علیکم! بتائیے، آپ کو کیا تکلیف ہے؟",
    dur: "یہ کتنے دنوں سے ہے؟",
    sev: "تکلیف کتنی ہے: ہلکی، درمیانی یا شدید؟",
    other: "کیا کوئی اور مسئلہ، دوا یا الرجی ہے؟",
    done: "شکریہ۔ آپ کی تفصیلات ڈاکٹر کے جائزے کے لیے تیار ہیں۔",
    rep: "معذرت، صاف سنائی نہیں دیا۔ براہ کرم دوبارہ بولیں۔",
    urg: "یہ ایمرجنسی ہو سکتی ہے۔ براہ کرم فوری طبی مدد لیں یا 112 پر کال کریں۔",
    conf: "مجھے پورا یقین نہیں کہ میں نے صحیح سمجھا۔ براہ کرم متن چیک کریں۔",
    tapMic: "مائیک دبا کر بولیں۔",
  },
  es: {
    greet: "¡Hola! Por favor dígame qué le molesta.",
    dur: "¿Desde cuándo tiene esto?",
    sev: "¿Qué tan fuerte es: leve, moderado o grave?",
    other: "¿Tiene otros síntomas, medicamentos o alergias?",
    done: "Gracias. Sus datos están listos para que los revise el médico.",
    rep: "Disculpe, no pude escucharlo bien. ¿Podría repetirlo?",
    urg: "Esto puede ser urgente. Busque ayuda médica de inmediato o llame al 112.",
    conf: "No estoy seguro de haber entendido bien. Por favor revise el texto.",
    tapMic: "Toque el micrófono y hable.",
  },
  fr: {
    greet: "Bonjour ! Dites-moi ce qui vous préoccupe.",
    dur: "Depuis combien de temps avez-vous cela ?",
    sev: "Quelle est l'intensité : légère, modérée ou sévère ?",
    other: "Avez-vous d'autres symptômes, traitements ou allergies ?",
    done: "Merci. Vos informations sont prêtes pour le médecin.",
    rep: "Désolé, je n'ai pas bien entendu. Pouvez-vous répéter ?",
    urg: "Cela peut être urgent. Consultez immédiatement un médecin ou appelez le 112.",
    conf: "Je ne suis pas certain d'avoir bien compris. Veuillez vérifier le texte.",
    tapMic: "Appuyez sur le micro et parlez.",
  },
  ar: {
    greet: "مرحباً! أخبرني ما الذي يزعجك.",
    dur: "منذ متى وأنت تعاني من هذا؟",
    sev: "ما مدى شدته: خفيف، متوسط أم شديد؟",
    other: "هل لديك أي مشاكل أخرى أو أدوية أو حساسية؟",
    done: "شكراً لك. تم تجهيز معلوماتك لمراجعة الطبيب.",
    rep: "عذراً، لم أسمع بوضوح. هل يمكنك الإعادة؟",
    urg: "قد تكون هذه حالة طارئة. يرجى طلب المساعدة الطبية فوراً أو الاتصال بـ 112.",
    conf: "لست متأكداً تماماً من فهمي. يرجى مراجعة النص وتصحيحه.",
    tapMic: "اضغط على الميكروفون وتحدث.",
  },
};

function detectScriptLanguage(text) {
  const t = String(text || "");
  if (/[\u0C80-\u0CFF]/.test(t)) return "kn";
  if (/[\u0B80-\u0BFF]/.test(t)) return "ta";
  if (/[\u0C00-\u0C7F]/.test(t)) return "te";
  if (/[\u0D00-\u0D7F]/.test(t)) return "ml";
  if (/[\u0980-\u09FF]/.test(t)) return "bn";
  if (/[\u0A80-\u0AFF]/.test(t)) return "gu";
  if (/[\u0A00-\u0A7F]/.test(t)) return "pa";
  if (/[\u0B00-\u0B7F]/.test(t)) return "or";
  if (/[\u0600-\u06FF]/.test(t)) {
    // Distinguish Urdu-specific characters (ٹ ڈ ڑ ں ہ ے) from Arabic
    return /[ٹڈڑںہۓےپچژگ]/.test(t) ? "ur" : "ar";
  }
  if (/[\u0900-\u097F]/.test(t)) {
    // Distinguish Marathi common words from Hindi/Nepali
    if (/(आहे|नाही|मला|त्रास|दुखत|पासून|काय)/.test(t)) return "mr";
    return "hi";
  }
  if (/[\u0D80-\u0DFF]/.test(t)) return "si";
  if (/[\u0E00-\u0E7F]/.test(t)) return "th";
  if (/[\u4E00-\u9FFF]/.test(t)) return "zh";
  if (/[\u3040-\u30FF]/.test(t)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(t)) return "ko";
  if (/[\u0400-\u04FF]/.test(t)) return "ru";
  return null;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { LANGUAGES, LANG_MAP, T_ALL, detectScriptLanguage };
}
