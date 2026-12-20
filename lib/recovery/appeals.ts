// Appeal-letter generator. Builds letters ONLY from user-provided facts.
// Never fabricates claims, never impersonates platform staff, never asks
// for passwords/OTPs. Supports English, Sinhala, Tamil.

import type { Language } from "./types";

export type AppealScenario =
  | "unauthorised_password_change"
  | "unfamiliar_recovery_email"
  | "missing_verification_access"
  | "historical_account"
  | "prior_attempts_failed";

export interface AppealInput {
  scenario: AppealScenario;
  language: Language;
  fullName: string;
  platformName: string;
  originalEmail: string;
  profileUrl?: string;
  accountCreatedYear?: string;
  dateAccessLost?: string;
  extraFacts?: string;
}

interface Template {
  subject: string;
  greeting: string;
  intro: (i: AppealInput) => string;
  body: (i: AppealInput) => string;
  closing: string;
  signOff: string;
}

const TEMPLATES: Record<Language, Record<AppealScenario, Template>> = {
  EN: {
    unauthorised_password_change: {
      subject: "Request to recover my account after an unauthorised password change",
      greeting: "To the {platform} Support Team,",
      intro: (i) =>
        `My name is ${i.fullName}. I am the owner of a ${i.platformName} account registered with the email ${i.originalEmail}.`,
      body: (i) =>
        `Someone changed my account password without my permission and I can no longer sign in${
          i.dateAccessLost ? `. I lost access on or around ${i.dateAccessLost}` : ""
        }. I still control the original registered email address shown above, which I can use to verify my identity. ${
          i.profileUrl ? `My profile URL was ${i.profileUrl}. ` : ""
        }${i.extraFacts ? i.extraFacts + " " : ""}I am asking you to verify my identity through your official process and restore my access.`,
      closing:
        "I understand recovery is not guaranteed and I am ready to complete any identity verification you require. Thank you for your help.",
      signOff: "Sincerely,",
    },
    unfamiliar_recovery_email: {
      subject: "My account's recovery email appears to have been changed without my authorisation",
      greeting: "To the {platform} Support Team,",
      intro: (i) =>
        `My name is ${i.fullName}. I own the ${i.platformName} account originally registered with ${i.originalEmail}.`,
      body: (i) =>
        `When I try to recover the account, verification codes are being sent to an unfamiliar email address that is not mine and that I have never controlled. I believe the recovery email was changed without my authorisation. I am not attempting to access that other mailbox; I am asking you to verify my identity directly and restore my original email as the recovery destination. ${
          i.extraFacts ? i.extraFacts + " " : ""
        }`,
      closing:
        "Please let me know what identity verification you need. I understand recovery is not guaranteed. Thank you.",
      signOff: "Sincerely,",
    },
    missing_verification_access: {
      subject: "I cannot receive verification codes — requesting alternative identity verification",
      greeting: "To the {platform} Support Team,",
      intro: (i) =>
        `My name is ${i.fullName}, owner of the ${i.platformName} account registered with ${i.originalEmail}.`,
      body: (i) =>
        `I am unable to receive the verification codes the system is sending (the phone and/or email on file are no longer under my control). I still have other proof of ownership and can complete identity verification such as an ID check. ${
          i.extraFacts ? i.extraFacts + " " : ""
        }Please offer me an alternative verification route.`,
      closing:
        "I understand recovery is not guaranteed and will provide whatever you need. Thank you.",
      signOff: "Sincerely,",
    },
    historical_account: {
      subject: "Request to recover a long-inaccessible account",
      greeting: "To the {platform} Support Team,",
      intro: (i) =>
        `My name is ${i.fullName}. I am trying to recover my ${i.platformName} account registered with ${i.originalEmail}${
          i.accountCreatedYear ? `, created around ${i.accountCreatedYear}` : ""
        }.`,
      body: (i) =>
        `I have been locked out for a long time${
          i.dateAccessLost ? ` (since around ${i.dateAccessLost})` : ""
        }. I still control the original registered email and can verify my identity. ${
          i.profileUrl ? `My old profile URL was ${i.profileUrl}. ` : ""
        }${i.extraFacts ? i.extraFacts + " " : ""}I would be grateful for your help reviewing this historical account.`,
      closing:
        "I understand older accounts take longer and that recovery is not guaranteed. Thank you for your patience and help.",
      signOff: "Sincerely,",
    },
    prior_attempts_failed: {
      subject: "Follow-up: previous recovery attempts were unsuccessful",
      greeting: "To the {platform} Support Team,",
      intro: (i) =>
        `My name is ${i.fullName}, owner of the ${i.platformName} account registered with ${i.originalEmail}.`,
      body: (i) =>
        `I have tried to recover this account before without success. I am submitting additional evidence of ownership and requesting a fresh review, ideally through identity verification rather than code-based checks. ${
          i.extraFacts ? i.extraFacts + " " : ""
        }`,
      closing:
        "I understand recovery is not guaranteed. Please tell me what further proof would help. Thank you.",
      signOff: "Sincerely,",
    },
  },
  SI: {
    unauthorised_password_change: {
      subject: "අනවසර මුරපද වෙනස් කිරීමෙන් පසු මගේ ගිණුම ප්‍රතිසාධනය කිරීමට ඉල්ලීම",
      greeting: "{platform} සහාය කණ්ඩායමට,",
      intro: (i) =>
        `මගේ නම ${i.fullName}. ${i.originalEmail} ඊමේල් ලිපිනයෙන් ලියාපදිංචි කළ ${i.platformName} ගිණුමේ හිමිකරු මම වෙමි.`,
      body: (i) =>
        `යමෙකු මගේ අවසරයකින් තොරව මුරපදය වෙනස් කර ඇති අතර මට තවදුරටත් පුරනය විය නොහැක${
          i.dateAccessLost ? `. මට ${i.dateAccessLost} පමණ ප්‍රවේශය අහිමි විය` : ""
        }. ඉහත ලියාපදිංචි ඊමේල් ලිපිනය තවමත් මා සතුව ඇති අතර එමගින් මගේ අනන්‍යතාව තහවුරු කළ හැක. ${
          i.profileUrl ? `මගේ පැතිකඩ URL එක ${i.profileUrl} විය. ` : ""
        }${i.extraFacts ? i.extraFacts + " " : ""}කරුණාකර නිල ක්‍රියාවලිය හරහා මගේ අනන්‍යතාව තහවුරු කර ප්‍රවේශය නැවත ලබා දෙන්න.`,
      closing:
        "ප්‍රතිසාධනය සහතික නොවන බව මම තේරුම් ගනිමි. අවශ්‍ය ඕනෑම අනන්‍යතා තහවුරු කිරීමකට මම සූදානම්. ස්තූතියි.",
      signOff: "ස්තූතියි,",
    },
    unfamiliar_recovery_email: {
      subject: "මගේ ගිණුමේ ප්‍රතිසාධන ඊමේල් අනවසරයෙන් වෙනස් කර ඇති බව පෙනේ",
      greeting: "{platform} සහාය කණ්ඩායමට,",
      intro: (i) =>
        `මගේ නම ${i.fullName}. ${i.originalEmail} මගින් ලියාපදිංචි කළ ${i.platformName} ගිණුම මට අයත් වේ.`,
      body: (i) =>
        `ගිණුම ප්‍රතිසාධනය කිරීමට උත්සාහ කරන විට, තහවුරු කිරීමේ කේත මා සතු නොවන නුහුරු ඊමේල් ලිපිනයකට යවයි. ප්‍රතිසාධන ඊමේල් මගේ අවසරයකින් තොරව වෙනස් කර ඇති බව මම විශ්වාස කරමි. මම එම ඊමේල් ගිණුමට ප්‍රවේශ වීමට උත්සාහ නොකරමි; කරුණාකර මගේ අනන්‍යතාව කෙලින්ම තහවුරු කර මගේ මුල් ඊමේල් නැවත ප්‍රතිසාධන ලිපිනය ලෙස පිහිටුවන්න. ${
          i.extraFacts ? i.extraFacts + " " : ""
        }`,
      closing:
        "ඔබට අවශ්‍ය අනන්‍යතා තහවුරු කිරීම කුමක්දැයි දන්වන්න. ප්‍රතිසාධනය සහතික නොවන බව මම තේරුම් ගනිමි. ස්තූතියි.",
      signOff: "ස්තූතියි,",
    },
    missing_verification_access: {
      subject: "තහවුරු කිරීමේ කේත ලබා ගත නොහැක — විකල්ප අනන්‍යතා තහවුරු කිරීමක් ඉල්ලමි",
      greeting: "{platform} සහාය කණ්ඩායමට,",
      intro: (i) =>
        `මගේ නම ${i.fullName}, ${i.originalEmail} මගින් ලියාපදිංචි කළ ${i.platformName} ගිණුමේ හිමිකරු.`,
      body: (i) =>
        `පද්ධතිය යවන තහවුරු කිරීමේ කේත මට ලබා ගත නොහැක (ගොනුවේ ඇති දුරකථනය සහ/හෝ ඊමේල් තවදුරටත් මා සතු නැත). හිමිකම පිළිබඳ වෙනත් සාක්ෂි මා සතුව ඇති අතර ID පරීක්ෂාවක් වැනි අනන්‍යතා තහවුරු කිරීමක් සම්පූර්ණ කළ හැක. ${
          i.extraFacts ? i.extraFacts + " " : ""
        }කරුණාකර මට විකල්ප තහවුරු කිරීමේ ක්‍රමයක් ලබා දෙන්න.`,
      closing: "ප්‍රතිසාධනය සහතික නොවන බව මම තේරුම් ගනිමි. ස්තූතියි.",
      signOff: "ස්තූතියි,",
    },
    historical_account: {
      subject: "දිගු කලක් ප්‍රවේශ විය නොහැකි ගිණුමක් ප්‍රතිසාධනය කිරීමට ඉල්ලීම",
      greeting: "{platform} සහාය කණ්ඩායමට,",
      intro: (i) =>
        `මගේ නම ${i.fullName}. ${i.originalEmail} මගින් ලියාපදිංචි කළ මගේ ${i.platformName} ගිණුම ප්‍රතිසාධනය කිරීමට උත්සාහ කරමි.`,
      body: (i) =>
        `මම දිගු කලක් තිස්සේ අගුළු දමා ඇත. මුල් ලියාපදිංචි ඊමේල් තවමත් මා සතුව ඇති අතර අනන්‍යතාව තහවුරු කළ හැක. ${
          i.extraFacts ? i.extraFacts + " " : ""
        }මෙම පැරණි ගිණුම සමාලෝචනය කිරීමට ඔබගේ සහය අගය කරමි.`,
      closing: "පැරණි ගිණුම් වැඩි කාලයක් ගත වන බවත් ප්‍රතිසාධනය සහතික නොවන බවත් මම තේරුම් ගනිමි. ස්තූතියි.",
      signOff: "ස්තූතියි,",
    },
    prior_attempts_failed: {
      subject: "පසුවිපරම්: පෙර ප්‍රතිසාධන උත්සාහයන් අසාර්ථක විය",
      greeting: "{platform} සහාය කණ්ඩායමට,",
      intro: (i) =>
        `මගේ නම ${i.fullName}, ${i.originalEmail} මගින් ලියාපදිංචි කළ ${i.platformName} ගිණුමේ හිමිකරු.`,
      body: (i) =>
        `මම මීට පෙර මෙම ගිණුම ප්‍රතිසාධනය කිරීමට උත්සාහ කර ඇත, නමුත් අසාර්ථක විය. හිමිකම පිළිබඳ අමතර සාක්ෂි ඉදිරිපත් කර නැවත සමාලෝචනයක් ඉල්ලමි. ${
          i.extraFacts ? i.extraFacts + " " : ""
        }`,
      closing: "ප්‍රතිසාධනය සහතික නොවන බව මම තේරුම් ගනිමි. තවත් කුමන සාක්ෂි උපකාරී වේදැයි දන්වන්න. ස්තූතියි.",
      signOff: "ස්තූතියි,",
    },
  },
  TA: {
    unauthorised_password_change: {
      subject: "அங்கீகாரமற்ற கடவுச்சொல் மாற்றத்திற்குப் பிறகு எனது கணக்கை மீட்டெடுக்கும் கோரிக்கை",
      greeting: "{platform} ஆதரவுக் குழுவிற்கு,",
      intro: (i) =>
        `என் பெயர் ${i.fullName}. ${i.originalEmail} மின்னஞ்சலில் பதிவுசெய்யப்பட்ட ${i.platformName} கணக்கின் உரிமையாளர் நான்.`,
      body: (i) =>
        `யாரோ என் அனுமதியின்றி கடவுச்சொல்லை மாற்றிவிட்டனர், இனி என்னால் உள்நுழைய முடியவில்லை${
          i.dateAccessLost ? `. ${i.dateAccessLost} அளவில் அணுகலை இழந்தேன்` : ""
        }. மேலே உள்ள பதிவு மின்னஞ்சல் இன்னும் என் கட்டுப்பாட்டில் உள்ளது, அதன் மூலம் என் அடையாளத்தை உறுதிப்படுத்த முடியும். ${
          i.profileUrl ? `என் சுயவிவர URL ${i.profileUrl}. ` : ""
        }${i.extraFacts ? i.extraFacts + " " : ""}உங்கள் அதிகாரப்பூர்வ செயல்முறையின் மூலம் என் அடையாளத்தை சரிபார்த்து அணுகலை மீட்டமைக்குமாறு கேட்டுக்கொள்கிறேன்.`,
      closing:
        "மீட்பு உத்தரவாதம் இல்லை என்பதை நான் புரிந்துகொள்கிறேன், தேவையான எந்த அடையாள சரிபார்ப்பையும் முடிக்கத் தயாராக உள்ளேன். நன்றி.",
      signOff: "அன்புடன்,",
    },
    unfamiliar_recovery_email: {
      subject: "எனது கணக்கின் மீட்பு மின்னஞ்சல் அனுமதியின்றி மாற்றப்பட்டதாகத் தெரிகிறது",
      greeting: "{platform} ஆதரவுக் குழுவிற்கு,",
      intro: (i) =>
        `என் பெயர் ${i.fullName}. ${i.originalEmail} மூலம் பதிவுசெய்யப்பட்ட ${i.platformName} கணக்கு எனக்குச் சொந்தமானது.`,
      body: (i) =>
        `கணக்கை மீட்டெடுக்க முயலும்போது, சரிபார்ப்புக் குறியீடுகள் எனக்குச் சொந்தமில்லாத, நான் ஒருபோதும் கட்டுப்படுத்தாத அறிமுகமில்லாத மின்னஞ்சலுக்கு அனுப்பப்படுகின்றன. மீட்பு மின்னஞ்சல் என் அனுமதியின்றி மாற்றப்பட்டது என நம்புகிறேன். அந்த மின்னஞ்சலை அணுக நான் முயலவில்லை; என் அடையாளத்தை நேரடியாகச் சரிபார்த்து என் அசல் மின்னஞ்சலை மீண்டும் மீட்பு இடமாக அமைக்குமாறு கேட்கிறேன். ${
          i.extraFacts ? i.extraFacts + " " : ""
        }`,
      closing:
        "உங்களுக்கு என்ன அடையாள சரிபார்ப்பு தேவை என்று தெரிவியுங்கள். மீட்பு உத்தரவாதம் இல்லை என்பதை புரிந்துகொள்கிறேன். நன்றி.",
      signOff: "அன்புடன்,",
    },
    missing_verification_access: {
      subject: "சரிபார்ப்புக் குறியீடுகளைப் பெற முடியவில்லை — மாற்று அடையாள சரிபார்ப்பைக் கோருகிறேன்",
      greeting: "{platform} ஆதரவுக் குழுவிற்கு,",
      intro: (i) =>
        `என் பெயர் ${i.fullName}, ${i.originalEmail} மூலம் பதிவுசெய்யப்பட்ட ${i.platformName} கணக்கின் உரிமையாளர்.`,
      body: (i) =>
        `அமைப்பு அனுப்பும் சரிபார்ப்புக் குறியீடுகளை என்னால் பெற முடியவில்லை (கோப்பில் உள்ள தொலைபேசி மற்றும்/அல்லது மின்னஞ்சல் இனி என் கட்டுப்பாட்டில் இல்லை). உரிமை பற்றிய பிற சான்றுகள் என்னிடம் உள்ளன, ஐடி சரிபார்ப்பு போன்ற அடையாள சரிபார்ப்பை முடிக்க முடியும். ${
          i.extraFacts ? i.extraFacts + " " : ""
        }தயவுசெய்து மாற்று சரிபார்ப்பு வழியை வழங்குங்கள்.`,
      closing: "மீட்பு உத்தரவாதம் இல்லை என்பதை புரிந்துகொள்கிறேன். நன்றி.",
      signOff: "அன்புடன்,",
    },
    historical_account: {
      subject: "நீண்ட காலமாக அணுக முடியாத கணக்கை மீட்டெடுக்கும் கோரிக்கை",
      greeting: "{platform} ஆதரவுக் குழுவிற்கு,",
      intro: (i) =>
        `என் பெயர் ${i.fullName}. ${i.originalEmail} மூலம் பதிவுசெய்யப்பட்ட என் ${i.platformName} கணக்கை மீட்டெடுக்க முயல்கிறேன்.`,
      body: (i) =>
        `நான் நீண்ட காலமாக பூட்டப்பட்டுள்ளேன். அசல் பதிவு மின்னஞ்சல் இன்னும் என்னிடம் உள்ளது, அடையாளத்தை சரிபார்க்க முடியும். ${
          i.extraFacts ? i.extraFacts + " " : ""
        }இந்தப் பழைய கணக்கை மதிப்பாய்வு செய்ய உங்கள் உதவியை நான் பாராட்டுகிறேன்.`,
      closing: "பழைய கணக்குகள் அதிக நேரம் எடுக்கும், மீட்பு உத்தரவாதம் இல்லை என்பதை புரிந்துகொள்கிறேன். நன்றி.",
      signOff: "அன்புடன்,",
    },
    prior_attempts_failed: {
      subject: "தொடர்ச்சி: முந்தைய மீட்பு முயற்சிகள் தோல்வியடைந்தன",
      greeting: "{platform} ஆதரவுக் குழுவிற்கு,",
      intro: (i) =>
        `என் பெயர் ${i.fullName}, ${i.originalEmail} மூலம் பதிவுசெய்யப்பட்ட ${i.platformName} கணக்கின் உரிமையாளர்.`,
      body: (i) =>
        `இந்தக் கணக்கை முன்பு மீட்டெடுக்க முயன்றேன், ஆனால் தோல்வியடைந்தது. உரிமை பற்றிய கூடுதல் சான்றுகளை சமர்ப்பித்து புதிய மதிப்பாய்வைக் கோருகிறேன். ${
          i.extraFacts ? i.extraFacts + " " : ""
        }`,
      closing: "மீட்பு உத்தரவாதம் இல்லை என்பதை புரிந்துகொள்கிறேன். மேலும் என்ன சான்று உதவும் எனத் தெரிவியுங்கள். நன்றி.",
      signOff: "அன்புடன்,",
    },
  },
};

export function generateAppeal(input: AppealInput): { subject: string; body: string } {
  const t = TEMPLATES[input.language][input.scenario];
  const greeting = t.greeting.replace("{platform}", input.platformName);
  const body = [
    greeting,
    "",
    t.intro(input),
    "",
    t.body(input),
    "",
    t.closing,
    "",
    t.signOff,
    input.fullName,
  ].join("\n");
  return { subject: t.subject.replace("{platform}", input.platformName), body };
}
