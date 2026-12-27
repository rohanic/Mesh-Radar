import { AppState, type AppStateStatus } from 'react-native';

import { MeshEngine } from 'mesh-engine';
import { holdCompass } from './compass';

jest.mock('expo-audio', () => ({ createAudioPlayer: jest.fn(), setAudioModeAsync: jest.fn() }));

// DEC-055: the compass comes back after the phone was locked, and goes off when nothing needs it.

let listeners: ((s: AppStateStatus) => void)[] = [];
let calls: boolean[] = [];

beforeEach(() => {
  listeners = [];
  calls = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, fn) => {
    const listener = fn as (s: AppStateStatus) => void;
    listeners.push(listener);
    return { remove: () => void (listeners = listeners.filter((l) => l !== listener)) } as ReturnType<typeof AppState.addEventListener>;
  });
  jest.spyOn(MeshEngine, 'setHeadingActive').mockImplementation(async (on) => void calls.push(on));
});
afterEach(() => jest.restoreAllMocks());

const app = (s: AppStateStatus) => listeners.forEach((l) => l(s));

it('turns the compass on again when the app comes back', () => {
  const release = holdCompass();
  app('background');
  expect(calls).toEqual([true]);
  app('active');
  expect(calls).toEqual([true, true]);
  release();
});

it('stays on until the last screen lets go, then stays off', () => {
  const radar = holdCompass();
  const find = holdCompass();
  radar();
  expect(calls).toEqual([true, true]);
  find();
  expect(calls).toEqual([true, true, false]);
  app('active');
  expect(calls).toEqual([true, true, false]);
  expect(listeners).toEqual([]);
});

it('ignores a screen that lets go twice', () => {
  const radar = holdCompass();
  const find = holdCompass();
  radar();
  radar();
  expect(calls).toEqual([true, true]);
  find();
  expect(calls.at(-1)).toBe(false);
});
