import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email().max(254),
  password: z
    .string()
    .min(10, "At least 10 characters")
    .regex(/[a-z]/, "Needs a lowercase letter")
    .regex(/[A-Z]/, "Needs an uppercase letter")
    .regex(/\d/, "Needs a number"),
  name: z.string().min(1).max(120).optional(),
});

export const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

export const inaccessibleBand = z.enum(["<30d", "1-6m", "6-12m", "1-3y", "3-5y", ">5y"]);
export const profileOutcome = z.enum(["FOUND", "NOT_FOUND", "NOT_CHECKED", "MULTIPLE_POSSIBLE"]);
export const language = z.enum(["EN", "SI", "TA"]);

export const investigationSchema = z.object({
  platform: z.string().min(1).max(40),
  originalEmail: z.string().email().max(254).optional(),
  originalEmailAccessible: z.boolean(),
  maskedRecoveryEmail: z.string().max(254).optional(),
  passwordChanged: z.boolean(),
  recoveryEmailChanged: z.boolean(),
  phoneChanged: z.boolean(),
  phoneAccessible: z.boolean(),
  codesGoToOtherEmail: z.boolean(),
  twoFactorEnabled: z.boolean(),
  accountDisabled: z.boolean(),
  accountLocked: z.boolean(),
  inaccessibleBand: inaccessibleBand.optional(),
  priorAttemptsFailed: z.boolean(),
  securityNotificationsFound: z.boolean(),
  profileOutcome,
  alternativeVerificationAvailable: z.boolean(),
});

export const appealSchema = z.object({
  scenario: z.enum([
    "unauthorised_password_change",
    "unfamiliar_recovery_email",
    "missing_verification_access",
    "historical_account",
    "prior_attempts_failed",
  ]),
  language,
  fullName: z.string().min(1).max(120),
  platformName: z.string().min(1).max(60),
  originalEmail: z.string().email().max(254),
  profileUrl: z.string().max(300).optional(),
  accountCreatedYear: z.string().max(10).optional(),
  dateAccessLost: z.string().max(40).optional(),
  extraFacts: z.string().max(1500).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type InvestigationInput = z.infer<typeof investigationSchema>;
export type AppealFormInput = z.infer<typeof appealSchema>;
