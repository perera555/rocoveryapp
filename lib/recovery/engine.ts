// Recovery assessment + plan generator. Pure functions, rules-based.
// No paid AI keys. Never promises guaranteed recovery. Never advises
// intercepting codes or accessing accounts the user does not control.

import type {
  RecoveryFacts,
  Assessment,
  AssessmentFactor,
  RecoveryPlan,
  PlanStep,
} from "./types";
import { getPlatform } from "./links";

/** Normalise an email for comparison (lower-case, trim). */
export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Compare the registered email with the masked recovery destination Facebook
 * shows. Masked forms look like "j••••@g•••l.com" — we compare only what is
 * visible: first char of local part and the visible domain tail. A confident
 * match requires the masked pattern to be consistent with the original.
 * Returns true when they are INCOMPATIBLE (a likely unauthorised change).
 */
export function recoveryEmailLooksDifferent(
  original?: string,
  masked?: string
): boolean {
  if (!original || !masked) return false;
  const o = normaliseEmail(original);
  const m = masked.trim().toLowerCase();
  // Extract first alnum char of each local part.
  const oFirst = o[0];
  const mFirstMatch = m.match(/[a-z0-9]/);
  const mFirst = mFirstMatch ? mFirstMatch[0] : undefined;
  if (oFirst && mFirst && oFirst !== mFirst) return true;

  // Compare domain tails after the last dot.
  const oDomain = o.split("@")[1] ?? "";
  const oTld = oDomain.split(".").slice(-1)[0];
  const mTldMatch = m.match(/\.([a-z]{2,})\b\s*$/);
  const mTld = mTldMatch ? mTldMatch[1] : undefined;
  if (oTld && mTld && oTld !== mTld) return true;

  // Compare visible first letter of the domain if present (e.g. "g•••l.com").
  const mDomainPart = m.includes("@") ? m.split("@")[1] : "";
  const mDomainFirstMatch = mDomainPart.match(/[a-z0-9]/);
  const oDomainFirst = oDomain[0];
  if (
    mDomainFirstMatch &&
    oDomainFirst &&
    mDomainFirstMatch[0] !== oDomainFirst
  ) {
    return true;
  }
  return false;
}

export function buildAssessment(facts: RecoveryFacts): Assessment {
  const factors: AssessmentFactor[] = [];

  const mismatch =
    facts.recoveryEmailChanged ||
    facts.codesGoToOtherEmail ||
    recoveryEmailLooksDifferent(facts.originalEmail, facts.maskedRecoveryEmail);

  // Build human-readable factors, clearly classified.
  factors.push({
    label: "Original email access",
    value: facts.originalEmailAccessible
      ? "You can access the original registered email"
      : "You cannot access the original registered email",
    classification: "USER_REPORTED",
  });

  if (facts.passwordChanged) {
    factors.push({
      label: "Password",
      value: "Password reported as changed by someone else",
      classification: facts.securityNotificationsFound
        ? "VERIFIED"
        : "USER_REPORTED",
    });
  }

  if (mismatch) {
    factors.push({
      label: "Recovery destination",
      value:
        "Verification codes appear to go to an unfamiliar email — possible unauthorised recovery-email change",
      classification: facts.securityNotificationsFound
        ? "VERIFIED"
        : "USER_REPORTED",
    });
  }

  if (!facts.twoFactorEnabled) {
    factors.push({
      label: "Two-factor authentication",
      value: "2FA was not enabled at the time of loss",
      classification: "USER_REPORTED",
    });
  }

  if (facts.inaccessibleBand) {
    factors.push({
      label: "Time inaccessible",
      value: `Account inaccessible: ${facts.inaccessibleBand}`,
      classification: "USER_REPORTED",
    });
  }

  if (facts.priorAttemptsFailed) {
    factors.push({
      label: "Prior attempts",
      value: "Previous official recovery attempts were unsuccessful",
      classification: "USER_REPORTED",
    });
  }

  factors.push({
    label: "Profile status",
    value: profileOutcomeLabel(facts.profileOutcome),
    classification: facts.profileOutcome === "NOT_CHECKED" ? "UNKNOWN" : "USER_REPORTED",
  });

  // Severity: compromise signals raise it.
  let severityScore = 0;
  if (facts.passwordChanged) severityScore += 2;
  if (mismatch) severityScore += 2;
  if (!facts.twoFactorEnabled) severityScore += 1;
  if (facts.accountDisabled) severityScore += 1;
  const severity =
    severityScore >= 5
      ? "CRITICAL"
      : severityScore >= 3
      ? "HIGH"
      : severityScore >= 1
      ? "MEDIUM"
      : "LOW";

  // Likelihood of recovery via official channels — honest, never guaranteed.
  let likelihood: Assessment["likelihood"] = "UNKNOWN";
  if (facts.originalEmailAccessible && !mismatch) {
    likelihood = "FAIR";
  } else if (facts.originalEmailAccessible && mismatch) {
    likelihood = "MODERATE";
  } else if (!facts.originalEmailAccessible) {
    likelihood = "LOW";
  }
  // Long inaccessibility and failed prior attempts temper likelihood.
  if (
    (facts.inaccessibleBand === "3-5y" || facts.inaccessibleBand === ">5y") &&
    likelihood === "FAIR"
  ) {
    likelihood = "MODERATE";
  }
  if (facts.priorAttemptsFailed && likelihood === "FAIR") {
    likelihood = "MODERATE";
  }

  const summary = buildSummary(facts, mismatch, likelihood);

  return {
    severity,
    likelihood,
    summary,
    factors,
    recoveryEmailMismatch: mismatch,
  };
}

function profileOutcomeLabel(o: RecoveryFacts["profileOutcome"]): string {
  switch (o) {
    case "FOUND":
      return "Old profile appears to be findable";
    case "NOT_FOUND":
      return "Old profile not found in searches so far";
    case "MULTIPLE_POSSIBLE":
      return "Multiple possible matching profiles found";
    default:
      return "Profile searchability not yet checked";
  }
}

function buildSummary(
  facts: RecoveryFacts,
  mismatch: boolean,
  likelihood: Assessment["likelihood"]
): string {
  const parts: string[] = [];
  parts.push(
    `This is an assessment based on the information you provided. It is not a guarantee of recovery — only ${
      getPlatform(facts.platform)?.name ?? "the platform"
    } can decide the outcome.`
  );
  if (facts.originalEmailAccessible) {
    parts.push(
      "Because you still control the original registered email, you have a meaningful starting point: that email is strong evidence of ownership in an official identity check."
    );
  } else {
    parts.push(
      "You reported that you cannot access the original registered email, which makes official verification harder but not impossible."
    );
  }
  if (mismatch) {
    parts.push(
      "The verification codes appear to be going to an unfamiliar address, which is consistent with an unauthorised recovery-email change. The correct response is an official identity appeal — never attempting to access that other mailbox or redirect its codes."
    );
  }
  parts.push(
    `Estimated path difficulty via official channels: ${likelihood}.`
  );
  return parts.join(" ");
}

// ---------------- Plan generator ----------------

interface StepSeed {
  action: string;
  instructions: string;
  reason: string;
  officialUrl?: string;
  tags: string[];
}

export function buildPlan(facts: RecoveryFacts): RecoveryPlan {
  const platform = getPlatform(facts.platform);
  const seeds: StepSeed[] = [];
  const mismatch =
    facts.recoveryEmailChanged ||
    facts.codesGoToOtherEmail ||
    recoveryEmailLooksDifferent(facts.originalEmail, facts.maskedRecoveryEmail);

  // 1. Always start with evidence from the inbox the user controls.
  if (facts.originalEmailAccessible) {
    seeds.push({
      action: "Search your original email inbox for account notifications",
      instructions:
        "In your original email, search for messages from facebookmail.com and facebook.com. Use search terms: \"password changed\", \"email changed\", \"security alert\", \"new login\", \"account recovery\". Check Inbox, Spam, Junk, Archive and All Mail. Save or screenshot anything you find — these are your ownership evidence.",
      reason:
        "Historical security notifications are the strongest proof that the account was yours and show when it was taken.",
      officialUrl: undefined,
      tags: ["original_email_accessible", "evidence"],
    });
  } else {
    seeds.push({
      action: "Gather any other proof of ownership you still have",
      instructions:
        "Since the original email is not accessible, collect other evidence: old devices still logged in, saved messages, friends who can confirm the profile, old profile URL, approximate creation date, and any screenshots from when you had access.",
      reason:
        "Official identity verification can still succeed with alternative ownership evidence.",
      tags: ["original_email_inaccessible", "evidence"],
    });
  }

  // 2. Confirm whether the profile is findable.
  if (facts.profileOutcome === "NOT_CHECKED" || facts.profileOutcome === "NOT_FOUND") {
    seeds.push({
      action: "Locate the old profile",
      instructions:
        "Search for your old profile by name, old username, old profile URL and old phone number — while logged out and from a different account. Record the result as Found / Not found / Multiple possible.",
      reason:
        "The recovery route differs depending on whether the profile is still searchable, disabled, or deleted.",
      officialUrl: platform?.identify,
      tags: ["profile_not_searchable", "investigation"],
    });
  }

  // 3. Core: start the official hacked/identify flow.
  if (facts.platform === "facebook") {
    seeds.push({
      action: "Start Facebook's official compromised-account flow",
      instructions:
        "Go to facebook.com/hacked and follow the prompts. If that stalls, use facebook.com/login/identify to find the account by email, phone or name. Enter your ORIGINAL registered email first.",
      reason:
        "This is the only sanctioned entry point; it routes you to identity verification where your email evidence counts.",
      officialUrl: platform?.hacked,
      tags: ["password_stolen", "core"],
    });
  } else {
    seeds.push({
      action: `Start ${platform?.name ?? "the platform"}'s official recovery flow`,
      instructions:
        "Open the official recovery link and enter your original registered email or phone. Follow the identity-verification prompts.",
      reason: "Official channels are the only route that can restore access.",
      officialUrl: platform?.recover,
      tags: ["core"],
    });
  }

  // 4. Unknown/unfamiliar recovery destination.
  if (mismatch) {
    seeds.push({
      action: "Request restoration of your original recovery email (official appeal)",
      instructions:
        "When the flow offers 'No longer have access to these?' or 'Try another way', choose it. Explain that the recovery email was changed without your authorisation and ask to verify your identity directly. Attach your evidence. Do NOT attempt to access the unfamiliar email or its codes — only the platform can move the recovery destination back.",
      reason:
        "Codes going to an unfamiliar address signal an unauthorised recovery-email change; the lawful fix is an identity appeal, which is also the only one that lasts.",
      officialUrl: platform?.identify,
      tags: ["unknown_verification_destination", "recovery_email_changed"],
    });
  }

  // 5. No phone access.
  if (facts.phoneChanged || !facts.phoneAccessible) {
    seeds.push({
      action: "Use the 'no longer have access to my phone' option",
      instructions:
        "If prompted for an SMS code you cannot receive, pick the alternative-verification option (email, trusted contacts, ID upload). Never buy or borrow access to the attacker's number.",
      reason:
        "Phone number was changed or is unavailable; platforms provide alternative verification for exactly this case.",
      officialUrl: platform?.identify,
      tags: ["no_phone_access"],
    });
  }

  // 6. Identity document upload if alternative verification is available.
  if (facts.alternativeVerificationAvailable) {
    seeds.push({
      action: "Complete identity verification (ID upload) if offered",
      instructions:
        "If the platform offers to verify you with a government ID, upload it through the official page only. Hide any fields the platform does not require. This proves ownership without needing codes.",
      reason:
        "ID verification is the strongest path when email/phone routes are blocked.",
      officialUrl: platform?.identify,
      tags: ["alternative_verification"],
    });
  }

  // 7. Disabled / locked account.
  if (facts.accountDisabled) {
    seeds.push({
      action: "Submit a disabled-account review request",
      instructions:
        "If the account shows as disabled, use the platform's disabled-account appeal form and state your case with evidence. Keep the reference number.",
      reason: "Disabled accounts use a separate review queue from hacked accounts.",
      officialUrl: platform?.hacked,
      tags: ["account_disabled"],
    });
  }

  // 8. Historical / long inaccessibility.
  if (
    facts.inaccessibleBand === "1-3y" ||
    facts.inaccessibleBand === "3-5y" ||
    facts.inaccessibleBand === ">5y"
  ) {
    seeds.push({
      action: "Note the long inaccessibility in your appeal",
      instructions:
        "State clearly how long you have been locked out and that earlier attempts failed. Provide the oldest evidence you have (creation year, early contacts). Expect slower handling for historical accounts.",
      reason:
        "Older cases need extra ownership context; setting expectations avoids repeating failed steps.",
      tags: ["account_inaccessible_3_4_years", "no_notifications"],
    });
  }

  // 9. Prior attempts failed.
  if (facts.priorAttemptsFailed) {
    seeds.push({
      action: "Change your approach from previous attempts",
      instructions:
        "If prior attempts failed, do not simply repeat them. Use a different verified route (ID upload if available), add any new evidence, and keep a record of each submission and response.",
      reason:
        "Repeating an identical failed request rarely changes the outcome; adding evidence or switching route can.",
      tags: ["prior_attempts_failed"],
    });
  }

  // 10. No security notifications found.
  if (!facts.securityNotificationsFound && facts.originalEmailAccessible) {
    seeds.push({
      action: "Broaden your notification search and check other inboxes",
      instructions:
        "If nothing is found, search All Mail and Trash, check any secondary emails you used, and look for app notifications on old phones. Absence of notifications is itself worth noting in the appeal.",
      reason:
        "Notifications may be archived, deleted, or sent to a different inbox; a thorough search strengthens the case.",
      tags: ["no_notifications"],
    });
  }

  // 11. Post-recovery security (always last).
  seeds.push({
    action: "Prepare post-recovery security steps",
    instructions:
      "Once access is restored: set a new unique password, enable two-factor authentication, review active sessions and linked apps, and confirm the recovery email and phone are yours.",
    reason: "Prevents immediate re-compromise after a successful recovery.",
    officialUrl: platform?.twoFactor,
    tags: ["post_recovery", "security"],
  });

  const steps: PlanStep[] = seeds.map((s, i) => ({
    stepNumber: i + 1,
    action: s.action,
    instructions: s.instructions,
    reason: s.reason,
    officialUrl: s.officialUrl,
    status: "PENDING",
    tags: s.tags,
  }));

  return {
    generatedFor: facts.platform,
    steps,
  };
}

/** Recommend the next action given which step numbers are completed. */
export function recommendNext(
  plan: RecoveryPlan,
  completedStepNumbers: number[]
): PlanStep | null {
  const done = new Set(completedStepNumbers);
  return plan.steps.find((s) => !done.has(s.stepNumber)) ?? null;
}
