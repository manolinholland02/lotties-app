import { randomUUID } from 'expo-crypto';

import type { ConsentInput, ConsentRecord } from '@/domain/types';
import { validateConsent } from '@/domain/validation';

import { apiError, type ApiError } from './errors';
import { oneAtATime, readJson, remove, storageKeys, writeJson } from './storage';

// GET and PUT /api/consent, and the consent rules of the API contract (docs/api-contract.md), with the
// details of Decisions 15 and 24.

// GET /api/consent: the newest consent record, or NOT_FOUND before the first choice.
export async function getConsent(): Promise<ConsentRecord | ApiError> {
  const newest = await newestRecord();
  return newest ?? apiError('NOT_FOUND', 'No consent choice has been saved yet');
}

// PUT /api/consent: adds a record to the history, which proves when consent was given or withdrawn, and
// for which version of the privacy statement (Decision 15). Earlier records never change.
export async function putConsent(input: ConsentInput): Promise<ConsentRecord | ApiError> {
  const validation = validateConsent(input);
  if (!validation.valid) {
    return apiError('VALIDATION_FAILED', `${validation.field} breaks the rule ${validation.rule}`);
  }
  return oneAtATime(async () => {
    const count = await recordCount();
    const previous =
      count > 0 ? await readJson<ConsentRecord>(storageKeys.consentRecord(count - 1)) : null;
    if (input.granted && previous?.granted === false) {
      // The no before this yes deleted the cycle data, unless that failed. Then it's deleted now, so
      // a yes can't bring back data from before a withdrawal.
      await deleteCycleData();
    }
    const record: ConsentRecord = {
      id: randomUUID(),
      type: input.type,
      granted: input.granted,
      policyVersion: input.policyVersion,
      decidedAt: new Date().toISOString(),
    };
    // The record first, then the counter: if the app stops in between, the choice isn't saved at all.
    await writeJson(storageKeys.consentRecord(count), record);
    await writeJson(storageKeys.consentCount, count + 1);
    if (!record.granted) {
      // A no deletes the answers and periods straight away (Decision 15). It's saved first, so a
      // failure here can't leave a yes in place.
      await deleteCycleData();
    }
    return record;
  });
}

// The shared consent check: every service that reads or saves health data calls it first, and returns
// its error if there is one. Only a newest record that says yes counts, for any version of the privacy
// statement (Decision 24).
export async function requireConsent(): Promise<ApiError | null> {
  const newest = await newestRecord();
  return newest?.granted
    ? null
    : apiError('CONSENT_REQUIRED', 'Health data needs a yes as the newest consent choice');
}

async function recordCount(): Promise<number> {
  return (await readJson<number>(storageKeys.consentCount)) ?? 0;
}

async function newestRecord(): Promise<ConsentRecord | null> {
  const count = await recordCount();
  return count === 0 ? null : readJson<ConsentRecord>(storageKeys.consentRecord(count - 1));
}

// The cycle data of the MVP: the onboarding answers and the periods (#14). Logs join them later.
async function deleteCycleData(): Promise<void> {
  await remove(storageKeys.onboardingAnswers);
  await remove(storageKeys.periods);
}
