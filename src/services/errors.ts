// The error shape of the API contract (docs/api-contract.md, "Conventions"), with the MVP codes;
// UNAUTHENTICATED comes with accounts (Decision 2). The services return these errors for the failures
// the contract lists, and throw when the phone's storage fails (Decision 24). The message is in English,
// for developers: it names a field or a rule, never a value, so health data can't end up in it.
export type ErrorCode = 'VALIDATION_FAILED' | 'CONSENT_REQUIRED' | 'NOT_FOUND' | 'NO_PERIOD_DATA';

export type ApiError = { error: { code: ErrorCode; message: string } };

export function apiError(code: ErrorCode, message: string): ApiError {
  return { error: { code, message } };
}

// VALIDATION_FAILED for a rule from src/domain/validation.ts, named with its field.
export function validationFailed(field: string, rule: string): ApiError {
  return apiError('VALIDATION_FAILED', `${field} breaks the rule ${rule}`);
}
