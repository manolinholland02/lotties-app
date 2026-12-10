import type { OnboardingAnswers, OnboardingAnswersInput } from '@/domain/types';
import { validateOnboardingAnswers } from '@/domain/validation';

import { requireConsent } from './consent';
import { apiError, validationFailed, type ApiError } from './errors';
import { oneAtATime, readJson, storageKeys, writeJson } from './storage';

// GET and PUT /api/onboarding (docs/api-contract.md): the answers to questions 1 to 5. They're health
// data, so they need consent (Decision 15), with the details of Decisions 24 and 25.

// GET /api/onboarding: the saved answers, or NOT_FOUND when none are saved.
export async function getOnboarding(): Promise<OnboardingAnswers | ApiError> {
  const consentError = await requireConsent();
  if (consentError) {
    return consentError;
  }
  const answers = await readJson<OnboardingAnswers>(storageKeys.onboardingAnswers);
  return answers ?? apiError('NOT_FOUND', 'No onboarding answers have been saved yet');
}

// PUT /api/onboarding: saves the answers in place of any saved before. A skipped question is null
// (Decision 6).
export async function putOnboarding(
  input: OnboardingAnswersInput,
): Promise<OnboardingAnswers | ApiError> {
  return oneAtATime(async () => {
    // Consent first, in this save's turn, so a withdrawal can't come between the check and the save.
    const consentError = await requireConsent();
    if (consentError) {
      return consentError;
    }
    const validation = validateOnboardingAnswers(input);
    if (!validation.valid) {
      return validationFailed(validation.field, validation.rule);
    }
    // Only the fields the contract names. TypeScript's types are gone when the app runs, so an extra
    // field from a screen would otherwise be saved too.
    const answers: OnboardingAnswers = {
      cycleRegularity: input.cycleRegularity,
      hormonalContraception: input.hormonalContraception,
      usualFlow: input.usualFlow,
      usualComplaints: input.usualComplaints,
      conditions: input.conditions,
      completedAt: new Date().toISOString(),
    };
    await writeJson(storageKeys.onboardingAnswers, answers);
    return answers;
  });
}
