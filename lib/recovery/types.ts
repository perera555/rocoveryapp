// Shared types for the recovery engine.

export type InaccessibleBand =
  | "<30d"
  | "1-6m"
  | "6-12m"
  | "1-3y"
  | "3-5y"
  | ">5y";

export type ProfileOutcome =
  | "FOUND"
  | "NOT_FOUND"
  | "NOT_CHECKED"
  | "MULTIPLE_POSSIBLE";

export type EvidenceClass = "VERIFIED" | "USER_REPORTED" | "UNKNOWN";

export type Language = "EN" | "SI" | "TA";

export type IncidentType =
  | "PASSWORD_CHANGED"
  | "RECOVERY_EMAIL_CHANGED"
  | "PHONE_CHANGED"
  | "UNKNOWN_RECOVERY_EMAIL"
  | "CODES_TO_OTHER_EMAIL"
  | "DISABLED"
  | "LOCKED"
  | "HISTORICAL_INACCESSIBLE"
  | "STOLEN"
  | "OTHER";

/** Facts gathered from the user. Everything is user-reported unless an
 *  EmailEvidence item is VERIFIED. We never collect passwords/OTPs/codes. */
export interface RecoveryFacts {
  platform: string; // slug, e.g. "facebook"
  originalEmail?: string;
  originalEmailAccessible: boolean;
  maskedRecoveryEmail?: string; // the unfamiliar masked email FB shows
  passwordChanged: boolean;
  recoveryEmailChanged: boolean;
  phoneChanged: boolean;
  phoneAccessible: boolean;
  codesGoToOtherEmail: boolean;
  twoFactorEnabled: boolean;
  accountDisabled: boolean;
  accountLocked: boolean;
  inaccessibleBand?: InaccessibleBand;
  priorAttemptsFailed: boolean;
  securityNotificationsFound: boolean;
  profileOutcome: ProfileOutcome;
  alternativeVerificationAvailable: boolean;
}

export interface AssessmentFactor {
  label: string;
  value: string;
  classification: EvidenceClass;
}

export interface Assessment {
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  likelihood: "LOW" | "MODERATE" | "FAIR" | "UNKNOWN";
  summary: string;
  factors: AssessmentFactor[];
  /** True when the registered email and the recovery destination differ,
   *  indicating a possible unauthorised recovery-email change. */
  recoveryEmailMismatch: boolean;
}

export interface PlanStep {
  stepNumber: number;
  action: string;
  instructions: string;
  reason: string;
  officialUrl?: string;
  status: "PENDING";
  tags: string[]; // which procedures produced this step
}

export interface RecoveryPlan {
  generatedFor: string;
  steps: PlanStep[];
}
