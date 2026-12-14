/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { parseEquation, prettify } from '../src/math/polynomial';
import { realRoots, solve } from '../src/math/solve';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});

test('parses and solves the default equation', () => {
  const parsed = parseEquation(prettify('x^4 - 5x^2 + 4 = 0'));
  expect(parsed).toEqual({ ok: true, poly: [4, 0, -5, 0, 1] });
  if (!parsed.ok) return;
  expect(realRoots(parsed.poly).map((r) => r.x)).toEqual([-2, -1, 1, 2]);
  const trace = solve('newton', parsed.poly, [3]);
  expect(trace.root).toBeCloseTo(2, 6);
});

test('handles Korean keyboard x, superscripts and double roots', () => {
  const parsed = parseEquation('(ㅌ − 1)²(x + 2) = 0');
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) return;
  expect(realRoots(parsed.poly)).toEqual([
    { x: -2, multiplicity: 1 },
    { x: 1, multiplicity: 2 },
  ]);
});
