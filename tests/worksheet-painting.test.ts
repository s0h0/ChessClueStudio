import { it, expect } from 'vitest';
import { paintMatches, squareAt, toggleSquare } from '../src/worksheets/painting';
import pack from '../src/worksheets/catalogue.json';
it('matches only complete, exact unordered painted sets',()=>{
  for(const t of pack.interactive){
    expect(paintMatches([...t.targetSquares].reverse(),t.targetSquares)).toBe(true);
    expect(paintMatches(t.targetSquares.slice(1),t.targetSquares)).toBe(false);
    expect(paintMatches([...t.targetSquares,'h1'],t.targetSquares)).toBe(false);
    expect(paintMatches([...t.targetSquares.slice(1),t.targetSquares[1]],t.targetSquares)).toBe(false);
  }
});
it('keeps orientation and reversible painting independent of scoring',()=>{
  expect(squareAt(0,0)).toBe('a8');expect(squareAt(7,7)).toBe('h1');
  const before=['c3'];expect(toggleSquare(before,'c4')).toEqual(['c3','c4']);expect(before).toEqual(['c3']);
  expect(toggleSquare(before,'c3')).toEqual([]);
});
