import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildAssessment,
  buildPlan,
  recommendNext,
  recoveryEmailLooksDifferent,
} from "./engine";
import { generateAppeal } from "./appeals";
import type { RecoveryFacts } from "./types";

function baseFacts(overrides: Partial<RecoveryFacts> = {}): RecoveryFacts {
  return {
    platform: "facebook",
    originalEmail: "owner@example.com",
    originalEmailAccessible: true,
    passwordChanged: false,
    recoveryEmailChanged: false,
    phoneChanged: false,
    phoneAccessible: true,
    codesGoToOtherEmail: false,
    twoFactorEnabled: false,
    accountDisabled: false,
    accountLocked: false,
    priorAttemptsFailed: false,
    securityNotificationsFound: false,
    profileOutcome: "NOT_CHECKED",
    alternativeVerificationAvailable: false,
    ...overrides,
  };
}

// --- The owner's exact scenario (the priority deliverable) ---
test("owner scenario: original email accessible, password changed, codes to unfamiliar email, 3-4 years", () => {
  const facts = baseFacts({
    passwordChanged: true,
    codesGoToOtherEmail: true,
    maskedRecoveryEmail: "x•••••@h••••l.com",
    originalEmailAccessible: true,
    twoFactorEnabled: false,
    inaccessibleBand: "3-5y",
    priorAttemptsFailed: true,
  });
  const a = buildAssessment(facts);
  assert.equal(a.recoveryEmailMismatch, true);
  assert.ok(["HIGH", "CRITICAL"].includes(a.severity));
  assert.equal(a.likelihood, "MODERATE"); // tempered by long band + prior fails
  assert.match(a.summary, /not a guarantee/i);

  const plan = buildPlan(facts);
  // Must include the lawful appeal step for unknown destination...
  assert.ok(plan.steps.some((s) => s.tags.includes("unknown_verification_destination")));
  // ...and must NEVER instruct accessing the other mailbox.
  for (const s of plan.steps) {
    assert.doesNotMatch(
      s.instructions.toLowerCase(),
      /access (the|that) (unfamiliar|other) (email|mailbox)(?! or)/
    );
  }
  // starts with inbox evidence search
  assert.ok(plan.steps[0].action.toLowerCase().includes("search your original email"));
});

// --- 14 required test cases ---

test("1. original email accessible → evidence step present", () => {
  const plan = buildPlan(baseFacts({ originalEmailAccessible: true }));
  assert.ok(plan.steps.some((s) => s.tags.includes("original_email_accessible")));
});

test("2. facebook password changed → core hacked flow + raised severity", () => {
  const facts = baseFacts({ passwordChanged: true });
  assert.notEqual(buildAssessment(facts).severity, "LOW");
  assert.ok(buildPlan(facts).steps.some((s) => s.officialUrl === "https://www.facebook.com/hacked"));
});

test("3. recovery email changed → mismatch detected", () => {
  assert.equal(buildAssessment(baseFacts({ recoveryEmailChanged: true })).recoveryEmailMismatch, true);
});

test("4. code sent to unfamiliar Gmail", () => {
  const facts = baseFacts({ codesGoToOtherEmail: true, maskedRecoveryEmail: "a••••@g•••l.com" });
  assert.ok(buildPlan(facts).steps.some((s) => s.tags.includes("unknown_verification_destination")));
});

test("5. code sent to unfamiliar Outlook", () => {
  const facts = baseFacts({ codesGoToOtherEmail: true, maskedRecoveryEmail: "a••••@o••••k.com" });
  assert.equal(buildAssessment(facts).recoveryEmailMismatch, true);
});

test("6. original email still accessible → FAIR when no mismatch", () => {
  assert.equal(buildAssessment(baseFacts({ originalEmailAccessible: true })).likelihood, "FAIR");
});

test("7. original email inaccessible → LOW likelihood + alt evidence step", () => {
  const facts = baseFacts({ originalEmailAccessible: false });
  assert.equal(buildAssessment(facts).likelihood, "LOW");
  assert.ok(buildPlan(facts).steps.some((s) => s.tags.includes("original_email_inaccessible")));
});

test("8. old profile searchable (FOUND) → no 'locate profile' step forced", () => {
  const plan = buildPlan(baseFacts({ profileOutcome: "FOUND" }));
  assert.ok(!plan.steps.some((s) => s.tags.includes("profile_not_searchable")));
});

test("9. old profile not found → locate step present", () => {
  const plan = buildPlan(baseFacts({ profileOutcome: "NOT_FOUND" }));
  assert.ok(plan.steps.some((s) => s.tags.includes("profile_not_searchable")));
});

test("10. no historical notifications → broaden-search step", () => {
  const plan = buildPlan(baseFacts({ securityNotificationsFound: false }));
  assert.ok(plan.steps.some((s) => s.tags.includes("no_notifications")));
});

test("11. account inaccessible 3-4 years → historical step", () => {
  const plan = buildPlan(baseFacts({ inaccessibleBand: "3-5y" }));
  assert.ok(plan.steps.some((s) => s.tags.includes("account_inaccessible_3_4_years")));
});

test("12. previous recovery attempts failed → change-approach step", () => {
  const plan = buildPlan(baseFacts({ priorAttemptsFailed: true }));
  assert.ok(plan.steps.some((s) => s.tags.includes("prior_attempts_failed")));
});

test("13. no 2FA enabled → reflected in factors", () => {
  const a = buildAssessment(baseFacts({ twoFactorEnabled: false }));
  assert.ok(a.factors.some((f) => f.label === "Two-factor authentication"));
});

test("14. alternative verification available → ID-upload step", () => {
  const plan = buildPlan(baseFacts({ alternativeVerificationAvailable: true }));
  assert.ok(plan.steps.some((s) => s.tags.includes("alternative_verification")));
});

// --- Email comparison helper ---
test("recoveryEmailLooksDifferent: different first letter", () => {
  assert.equal(recoveryEmailLooksDifferent("owner@example.com", "x•••@e•••••e.com"), true);
});
test("recoveryEmailLooksDifferent: compatible masked", () => {
  assert.equal(recoveryEmailLooksDifferent("owner@example.com", "o•••@e••••e.com"), false);
});
test("recoveryEmailLooksDifferent: missing data is not a mismatch", () => {
  assert.equal(recoveryEmailLooksDifferent("owner@example.com", undefined), false);
});

// --- recommendNext ---
test("recommendNext returns first incomplete step", () => {
  const plan = buildPlan(baseFacts());
  assert.equal(recommendNext(plan, [])!.stepNumber, 1);
  assert.equal(recommendNext(plan, [1])!.stepNumber, 2);
});

// --- Appeal generator ---
test("appeal: EN unfamiliar recovery email never asks to access other mailbox", () => {
  const { body, subject } = generateAppeal({
    scenario: "unfamiliar_recovery_email",
    language: "EN",
    fullName: "Jane Owner",
    platformName: "Facebook",
    originalEmail: "owner@example.com",
  });
  assert.match(subject, /recovery email/i);
  assert.match(body, /not attempting to access that other mailbox/i);
  assert.match(body, /Jane Owner/);
});

test("appeal: all three languages produce non-empty bodies", () => {
  for (const language of ["EN", "SI", "TA"] as const) {
    const { body } = generateAppeal({
      scenario: "unauthorised_password_change",
      language,
      fullName: "Test User",
      platformName: "Facebook",
      originalEmail: "owner@example.com",
    });
    assert.ok(body.length > 40);
    assert.match(body, /Test User/);
  }
});

test("no plan step ever promises guaranteed recovery", () => {
  const plan = buildPlan(baseFacts({ passwordChanged: true, codesGoToOtherEmail: true }));
  for (const s of plan.steps) {
    assert.doesNotMatch(s.reason + s.instructions, /guarantee(d)? (recovery|success|to recover)/i);
  }
});
