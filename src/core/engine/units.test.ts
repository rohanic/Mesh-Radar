import { ltr } from './units';

const M = '\u200E';

describe('ltr (DEC-054)', () => {
  it('marks both ends, so a blood group keeps its sign after the letter', () => {
    expect(ltr('B+')).toBe(`${M}B+${M}`);
  });

  it('marks each gap, so the parts of a code or phone number keep their order', () => {
    expect(ltr('123 456')).toBe(`${M}123${M} ${M}456${M}`);
  });

  it('only adds invisible marks and leaves empty text empty', () => {
    expect(ltr('+92 300 1234567').replaceAll(M, '')).toBe('+92 300 1234567');
    expect(ltr('')).toBe('');
  });
});
