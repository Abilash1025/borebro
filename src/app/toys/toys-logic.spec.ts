import { canPlacePiece, clearCompleteLines } from './block-fit/block-fit.toy';
import { evaluateExpression } from './calc-tape/calc-tape.toy';
import { contrastRatio, hexToRgb, normalizeHex, rgbToHsl } from './color-lab/color-lab.toy';
import { pipeMask } from './pipe-link/pipe-link.toy';
import { toCamelCase, toKebabCase, toSnakeCase, toTitleCase } from './text-lab/text-lab.toy';
import { combineElements } from './tiny-alchemy/tiny-alchemy.toy';
import { landingRotation } from './spin-wheel/spin-wheel.toy';
import { bfsLadder, isOneLetterDiff } from './word-ladder/word-ladder.toy';

describe('BoreBro Pure Game & Tool Logic', () => {
  it('computes shortest word ladders and single-letter transitions', () => {
    expect(isOneLetterDiff('COLD', 'CORD')).toBeTrue();
    expect(isOneLetterDiff('COLD', 'COLD')).toBeFalse();
    expect(isOneLetterDiff('COLD', 'WARM')).toBeFalse();

    const path = bfsLadder('COLD', 'WARM');
    expect(path).not.toBeNull();
    expect(path![0]).toBe('COLD');
    expect(path![path!.length - 1]).toBe('WARM');
    expect(path!.length).toBe(5); // COLD -> CORD -> CARD -> WARD -> WARM
  });

  it('validates block-fit placement and multi-line clears', () => {
    const empty: (string | null)[][] = Array.from({ length: 8 }, () => Array<string | null>(8).fill(null));
    const lCells: Array<[number, number]> = [
      [0, 0],
      [1, 0],
      [1, 1],
    ];
    expect(canPlacePiece(empty, lCells, 0, 0)).toBeTrue();
    expect(canPlacePiece(empty, lCells, 7, 7)).toBeFalse();

    // Fill row 0 and col 0 entirely to test simultaneous row + col clear
    for (let i = 0; i < 8; i++) {
      empty[0]![i] = '#0b1f3a';
      empty[i]![0] = '#0b1f3a';
    }
    const { board, cleared } = clearCompleteLines(empty);
    expect(cleared).toBe(2);
    expect(board[0]![4]).toBeNull();
    expect(board[4]![0]).toBeNull();
  });

  it('rotates pipe connector bitmasks cleanly', () => {
    expect(pipeMask('straight', 0)).toBe(0b0101); // N + S
    expect(pipeMask('straight', 1)).toBe(0b1010); // E + W
    expect(pipeMask('straight', 4)).toBe(pipeMask('straight', 0));
  });

  it('evaluates math expressions safely in Tape Calculator', () => {
    expect(evaluateExpression('2 + 3 * 4')).toBe(14);
    expect(evaluateExpression('(2 + 3) * 4')).toBe(20);
    expect(evaluateExpression('2^5 - 2')).toBe(30);
    expect(evaluateExpression('-15 + 25.5')).toBeCloseTo(10.5);
    expect(Number.isNaN(evaluateExpression('10 / 0'))).toBeTrue();
    expect(Number.isNaN(evaluateExpression('2 + * 3'))).toBeTrue();
  });

  it('converts colors and computes WCAG contrast accurately', () => {
    expect(normalizeHex('abc')).toBe('#aabbcc');
    expect(hexToRgb('#2563eb')).toEqual({ r: 37, g: 99, b: 235 });
    expect(rgbToHsl(255, 0, 0)).toEqual({ h: 0, s: 100, l: 50 });
    expect(contrastRatio('#000000', '#ffffff')).toBe(21);
    expect(contrastRatio('#2563eb', '#2563eb')).toBe(1);
  });

  it('transforms text cases deterministically', () => {
    expect(toTitleCase('hello boreBro desk')).toBe('Hello Borebro Desk');
    expect(toCamelCase('bore bro tools')).toBe('boreBroTools');
    expect(toSnakeCase('boreBroTools')).toBe('bore_bro_tools');
    expect(toKebabCase('Bore Bro Tools')).toBe('bore-bro-tools');
  });

  it('lands the spin wheel pointer on the chosen slice', () => {
    const four = landingRotation(0, 4, 5);
    expect(four % 360).toBe(315);
    expect(landingRotation(2, 4, 3) % 360).toBe(135);
    expect(landingRotation(1, 3, 4)).toBe(4 * 360 + 180);
  });

  it('combines alchemy elements symmetrically', () => {
    expect(combineElements('Water', 'Fire')).toBe('Steam');
    expect(combineElements('Fire', 'Water')).toBe('Steam');
    expect(combineElements('Laptop', 'Coffee')).toBe('Code');
    expect(combineElements('Water', 'Water')).toBeNull();
  });
});
