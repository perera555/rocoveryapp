// Official recovery resources per platform. Real, public URLs only.
// No invented endpoints. These are the entry points users navigate to themselves.

export interface PlatformLinks {
  slug: string;
  name: string;
  category: string;
  hacked?: string;
  identify?: string;
  recover?: string;
  twoFactor?: string;
}

export const PLATFORMS: PlatformLinks[] = [
  {
    slug: "facebook",
    name: "Facebook",
    category: "Social",
    hacked: "https://www.facebook.com/hacked",
    identify: "https://www.facebook.com/login/identify",
    recover: "https://www.facebook.com/login/identify",
    twoFactor: "https://www.facebook.com/security/2fac/settings",
  },
  {
    slug: "instagram",
    name: "Instagram",
    category: "Social",
    hacked: "https://www.instagram.com/hacked",
    recover: "https://www.instagram.com/accounts/password/reset/",
  },
  {
    slug: "google",
    name: "Google",
    category: "Account",
    recover: "https://accounts.google.com/signin/recovery",
    identify: "https://support.google.com/accounts/answer/7682439",
  },
  {
    slug: "gmail",
    name: "Gmail",
    category: "Email",
    recover: "https://accounts.google.com/signin/recovery",
  },
  {
    slug: "whatsapp",
    name: "WhatsApp",
    category: "Messaging",
    recover: "https://faq.whatsapp.com/1131652977717250",
  },
  {
    slug: "tiktok",
    name: "TikTok",
    category: "Social",
    recover: "https://www.tiktok.com/login",
    identify: "https://support.tiktok.com/en/log-in-troubleshoot/log-in/cant-log-in",
  },
  {
    slug: "microsoft",
    name: "Microsoft",
    category: "Account",
    recover: "https://account.live.com/acsr",
  },
  {
    slug: "outlook",
    name: "Outlook",
    category: "Email",
    recover: "https://account.live.com/acsr",
  },
  {
    slug: "apple",
    name: "Apple Account",
    category: "Account",
    recover: "https://iforgot.apple.com/",
  },
  {
    slug: "linkedin",
    name: "LinkedIn",
    category: "Social",
    recover: "https://www.linkedin.com/help/linkedin/answer/a1382499",
  },
  {
    slug: "telegram",
    name: "Telegram",
    category: "Messaging",
    recover: "https://telegram.org/faq#q-what-if-i-lost-access",
  },
  {
    slug: "snapchat",
    name: "Snapchat",
    category: "Social",
    recover: "https://accounts.snapchat.com/accounts/password_reset_request",
  },
  {
    slug: "x",
    name: "X",
    category: "Social",
    recover: "https://help.x.com/en/forms/account-access/regain-access",
  },
];

export function getPlatform(slug: string): PlatformLinks | undefined {
  return PLATFORMS.find((p) => p.slug === slug.toLowerCase());
}
