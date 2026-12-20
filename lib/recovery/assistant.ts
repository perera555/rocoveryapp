// Rules-based recovery assistant. No paid AI keys. Classifies free-text input
// into incident signals, asks relevant follow-ups, and routes to a plan.
// Optional AI integration can be layered on later behind the same interface.

import type { Language } from "./types";

export interface Detected {
  passwordChanged: boolean;
  codesToOtherEmail: boolean;
  recoveryEmailChanged: boolean;
  originalEmailAccessible?: boolean;
  longInaccessible: boolean;
  disabled: boolean;
  phoneChanged: boolean;
  noTwoFactor: boolean;
}

const PATTERNS: { key: keyof Detected; re: RegExp; value?: boolean }[] = [
  { key: "passwordChanged", re: /password (was |got |)changed|changed my password|can'?t log ?in/i },
  { key: "codesToOtherEmail", re: /code.*(another|different|other|unknown|unfamiliar) email|sends? (the )?code/i },
  { key: "recoveryEmailChanged", re: /recovery email.*(changed|different)|changed.*recovery email/i },
  { key: "originalEmailAccessible", re: /still have (my )?(original |)email|i can access my email|have my email/i, value: true },
  { key: "originalEmailAccessible", re: /lost (my )?email|can'?t access my email|no longer have.*email/i, value: false },
  { key: "longInaccessible", re: /\b(year|years)\b|long time|\b[3-9]\s*(months|month)\b|ago/i },
  { key: "disabled", re: /disabled|suspended|deactivat/i },
  { key: "phoneChanged", re: /phone (number )?(was |)changed|changed.*phone|new (phone|number)/i },
  { key: "noTwoFactor", re: /no two.?factor|no 2fa|without 2fa|didn'?t have 2fa/i },
];

export function detect(text: string): Detected {
  const d: Detected = {
    passwordChanged: false,
    codesToOtherEmail: false,
    recoveryEmailChanged: false,
    originalEmailAccessible: undefined,
    longInaccessible: false,
    disabled: false,
    phoneChanged: false,
    noTwoFactor: false,
  };
  for (const p of PATTERNS) {
    if (p.re.test(text)) {
      if (p.key === "originalEmailAccessible") d.originalEmailAccessible = p.value;
      else (d[p.key] as boolean) = true;
    }
  }
  return d;
}

export function followUpQuestions(d: Detected, lang: Language): string[] {
  const q: Record<Language, Record<string, string>> = {
    EN: {
      email: "Can you still open your original email inbox? (yes/no)",
      platform: "Which platform is affected (Facebook, Instagram, Google, …)?",
      when: "Roughly how long have you been locked out?",
      twofa: "Was two-factor authentication turned on when you lost access?",
    },
    SI: {
      email: "ඔබට තවමත් ඔබේ මුල් ඊමේල් එක විවෘත කළ හැකිද? (ඔව්/නැහැ)",
      platform: "බලපෑමට ලක් වූ වේදිකාව කුමක්ද (Facebook, Instagram, Google, …)?",
      when: "ඔබ ප්‍රවේශය අහිමි වී කොපමණ කාලයක් වෙයිද?",
      twofa: "ප්‍රවේශය අහිමි වන විට ද්වි-සාධක සත්‍යාපනය සක්‍රීයද?",
    },
    TA: {
      email: "உங்கள் அசல் மின்னஞ்சலை இன்னும் திறக்க முடியுமா? (ஆம்/இல்லை)",
      platform: "எந்த தளம் பாதிக்கப்பட்டது (Facebook, Instagram, Google, …)?",
      when: "எவ்வளவு காலமாக அணுக முடியவில்லை?",
      twofa: "அணுகலை இழந்தபோது இரு-காரணி சரிபார்ப்பு இயக்கப்பட்டிருந்ததா?",
    },
  };
  const out: string[] = [];
  if (d.originalEmailAccessible === undefined) out.push(q[lang].email);
  if (!d.longInaccessible) out.push(q[lang].when);
  out.push(q[lang].twofa);
  return out;
}

export function classify(d: Detected, lang: Language): string {
  const en = (s: string) => s;
  if (d.codesToOtherEmail || d.recoveryEmailChanged) {
    const msg = {
      EN: "It sounds like your recovery email may have been changed and codes are going somewhere you don't control. The right path is an official identity appeal — never trying to access that other mailbox. Open the Facebook workspace to build your plan and appeal.",
      SI: "ඔබේ ප්‍රතිසාධන ඊමේල් වෙනස් වී කේත ඔබ පාලනය නොකරන තැනකට යන බව පෙනේ. නිවැරදි මාර්ගය නිල අනන්‍යතා අභියාචනයකි — එම ඊමේල් එකට ප්‍රවේශ වීමට උත්සාහ නොකරන්න. සැලැස්ම සෑදීමට Facebook වැඩබිම විවෘත කරන්න.",
      TA: "உங்கள் மீட்பு மின்னஞ்சல் மாற்றப்பட்டு, குறியீடுகள் நீங்கள் கட்டுப்படுத்தாத இடத்திற்குச் செல்வதாகத் தெரிகிறது. சரியான வழி அதிகாரப்பூர்வ அடையாள மேல்முறையீடு — அந்த மின்னஞ்சலை அணுக முயற்சிக்க வேண்டாம். திட்டத்தை உருவாக்க Facebook பணியிடத்தைத் திறக்கவும்.",
    };
    return msg[lang];
  }
  if (d.disabled) {
    return en("Your account appears disabled. That uses a separate review queue — gather ownership evidence and submit the platform's disabled-account appeal. Open the workspace to continue.");
  }
  if (d.passwordChanged) {
    return en("A changed password with the original email still in your control is a workable starting point. Open the Facebook workspace (or Smart Email Investigation for other platforms) to generate your step-by-step plan.");
  }
  return en("Tell me a bit more: which platform, whether you can still open your original email, and roughly how long you've been locked out. Then I'll build a tailored plan.");
}
