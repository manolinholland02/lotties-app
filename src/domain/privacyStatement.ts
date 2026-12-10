import type { IsoDate } from './types';

// The privacy statement the app shows (Decision 31). Every consent choice saves its version, as proof of
// which text the user saw (Decision 15), so a new text needs a new version and date. Version 1.1, which
// matches the MVP, comes with #64.
export const privacyStatement: { version: string; date: IsoDate } = {
  version: '1.0',
  date: '2025-11-01',
};
