import { createTranslator } from '@/i18n';

// A small set of test texts, so these tests check createTranslator itself: the app's own texts come
// with the screens. In English: "Start now", "Your period starts on {day}", "Cycle day {cycleDay} of
// {cycleLength}" and "{name} and once more {name}".
const testT = createTranslator({
  'test.plain': 'Begin nu',
  'test.oneValue': 'Je menstruatie begint op {day}',
  'test.twoValues': 'Cyclusdag {cycleDay} van {cycleLength}',
  'test.sameValueTwice': '{name} en nog eens {name}',
});

describe('t', () => {
  it('returns the text for a key', () => {
    expect(testT('test.plain')).toBe('Begin nu');
  });

  it('fills in a placeholder', () => {
    expect(testT('test.oneValue', { day: 'vrijdag' })).toBe('Je menstruatie begint op vrijdag');
  });

  it('fills in several placeholders, numbers and a placeholder that occurs twice', () => {
    expect(testT('test.twoValues', { cycleDay: 12, cycleLength: 28 })).toBe('Cyclusdag 12 van 28');
    expect(testT('test.sameValueTwice', { name: 'Lotties' })).toBe('Lotties en nog eens Lotties');
  });

  it('throws when a value is missing, naming the key and the placeholder', () => {
    expect(() => testT('test.oneValue')).toThrow('Text "test.oneValue" needs a value for {day}');
    expect(() => testT('test.twoValues', { cycleDay: 12 })).toThrow(
      'Text "test.twoValues" needs a value for {cycleLength}',
    );
  });

  it('only accepts keys that exist', () => {
    // @ts-expect-error 'test.unknown' is not a key, so TypeScript must reject this call.
    expect(() => testT('test.unknown')).toThrow('Unknown text key "test.unknown"');
  });
});
