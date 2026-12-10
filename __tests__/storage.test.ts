import type * as SecureStoreStandIn from '../__mocks__/expo-secure-store';
import {
  maxValueBytes,
  oneAtATime,
  readJson,
  remove,
  storageKeys,
  writeJson,
} from '@/services/storage';

// The storage helper runs as it is, on the in-memory SecureStore from __mocks__ (Decision 24). Jest
// uses that stand-in even without jest.mock, but then jest.requireMock would load a second copy:
// jest.mock makes the test and the helper share one.
jest.mock('expo-secure-store');
const secureStore = jest.requireMock<typeof SecureStoreStandIn>('expo-secure-store');

beforeEach(() => {
  secureStore.clearStore();
  jest.clearAllMocks();
});

describe('readJson and writeJson', () => {
  it('reads back what was saved', async () => {
    const answers = { cycleRegularity: 'regular', usualComplaints: ['cramps', 'fatigue'] };
    await writeJson(storageKeys.onboardingAnswers, answers);
    await expect(readJson(storageKeys.onboardingAnswers)).resolves.toEqual(answers);
  });

  it('reads null for a key with nothing saved', async () => {
    await expect(readJson(storageKeys.periods)).resolves.toBeNull();
  });

  it('saves over the value that was there', async () => {
    await writeJson(storageKeys.consentCount, 1);
    await writeJson(storageKeys.consentCount, 2);
    await expect(readJson(storageKeys.consentCount)).resolves.toBe(2);
  });

  it('saves every value for this phone only, so an iPhone backup cannot move it', async () => {
    await writeJson(storageKeys.consentCount, 1);
    await writeJson(storageKeys.periods, []);
    expect(secureStore.setItemAsync.mock.calls).toEqual([
      ['consent.count', '1', { keychainAccessible: secureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }],
      ['periods', '[]', { keychainAccessible: secureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }],
    ]);
  });
});

describe('the size limit', () => {
  // A text of n characters is saved as n + 2 bytes of JSON, because its quotes count too.
  it('saves a value of exactly 2048 bytes', async () => {
    const text = 'a'.repeat(maxValueBytes - 2);
    await writeJson(storageKeys.periods, text);
    await expect(readJson(storageKeys.periods)).resolves.toBe(text);
  });

  it('refuses a value of 2049 bytes, and saves nothing', async () => {
    await expect(writeJson(storageKeys.periods, 'a'.repeat(maxValueBytes - 1))).rejects.toThrow(
      'The value for periods is 2049 bytes, more than the 2048 SecureStore can take',
    );
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('counts bytes, not characters', async () => {
    // "é" takes 2 bytes: 1023 of them and the quotes make 2048 bytes, and 1024 make 2050.
    await writeJson(storageKeys.periods, 'é'.repeat(1023));
    await expect(writeJson(storageKeys.periods, 'é'.repeat(1024))).rejects.toThrow('2050 bytes');
  });

  it('never puts the value in its error', async () => {
    const tooLong = [{ startDate: '2026-11-02', endDate: '2026-11-06', note: 'x'.repeat(2048) }];
    // The whole message is this one sentence, so the dates can't be in it.
    await expect(writeJson(storageKeys.periods, tooLong)).rejects.toThrow(
      /^The value for periods is \d+ bytes, more than the 2048 SecureStore can take$/,
    );
  });
});

describe('remove', () => {
  it('deletes the value', async () => {
    await writeJson(storageKeys.periods, []);
    await remove(storageKeys.periods);
    await expect(readJson(storageKeys.periods)).resolves.toBeNull();
  });

  it('does nothing for a key with nothing saved', async () => {
    await expect(remove(storageKeys.periods)).resolves.toBeUndefined();
  });
});

describe('oneAtATime', () => {
  it('runs saves one at a time, in the order they were asked for', async () => {
    const steps: string[] = [];
    // The first save takes longer, so without waiting for each other the second would end first.
    const save = (name: string, milliseconds: number) => async () => {
      steps.push(`${name} starts`);
      await new Promise((resolve) => setTimeout(resolve, milliseconds));
      steps.push(`${name} ends`);
    };
    await Promise.all([oneAtATime(save('first', 20)), oneAtATime(save('second', 0))]);
    expect(steps).toEqual(['first starts', 'first ends', 'second starts', 'second ends']);
  });

  it('returns what the save returns', async () => {
    await expect(oneAtATime(async () => 'saved')).resolves.toBe('saved');
  });

  it('passes on the error of a save that fails, and still runs the next one', async () => {
    const failed = oneAtATime(async () => {
      throw new Error('Keychain error');
    });
    const next = oneAtATime(async () => 'saved');
    await expect(failed).rejects.toThrow('Keychain error');
    await expect(next).resolves.toBe('saved');
  });
});
