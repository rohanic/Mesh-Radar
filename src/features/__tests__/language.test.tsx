/* eslint-disable @typescript-eslint/no-require-imports -- jest.mock factories need require(). */
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { ThemeProvider } from '@/core/theme/ThemeProvider';
import ar from '@/i18n/locales/ar.json';
import en from '@/i18n/locales/en.json';
import ur from '@/i18n/locales/ur.json';
import { makeFormatter } from '@/i18n/format';
import { FONT_ASSETS, startupFonts } from '@/i18n/fonts';
import { useSettings } from '@/state/settings';
import LanguageScreen from '../../../app/onboarding/language';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

// A2, DEC-053: the first screen speaks the picked language and saves nothing until Continue.
describe('language screen', () => {
  beforeEach(async () => {
    jest.mocked(router.replace).mockClear();
    useSettings.getState().set({ language: null, onboarding: 'language', numerals: 'western' });
    await render(
      <ThemeProvider>
        <LanguageScreen />
      </ThemeProvider>,
    );
  });

  it('starts on the phone language and offers all eight', () => {
    expect(screen.getByText(en.onboarding.languageTitle)).toBeTruthy();
    expect(screen.getAllByRole('radio')).toHaveLength(8);
    expect(screen.getByTestId('lang-en')).toBeChecked();
  });

  it('shows the page in the picked language, then saves it on Continue', async () => {
    await fireEvent.press(screen.getByTestId('lang-ur'));
    expect(screen.getByText(ur.onboarding.languageTitle)).toBeTruthy();
    expect(screen.getByText(ur.common.continue)).toBeTruthy();
    expect(useSettings.getState().language).toBeNull();

    await fireEvent.press(screen.getByTestId('lang-ar'));
    expect(StyleSheet.flatten(screen.getByText(ar.onboarding.languageTitle).props.style).writingDirection).toBe('rtl');

    await fireEvent.press(screen.getByTestId('language-next'));
    expect(useSettings.getState()).toMatchObject({ language: 'ar', onboarding: 'welcome' });
    expect(router.replace).toHaveBeenCalledWith('/onboarding/welcome');
  });
});

it('loads only the chosen script before the first screen, and every script for the picker', () => {
  expect(Object.keys(startupFonts('nastaliq')).sort()).toEqual(['Inter_400Regular', 'Inter_700Bold', 'NotoNastaliqUrdu_400Regular', 'NotoNastaliqUrdu_700Bold']);
  expect(startupFonts(null)).toEqual(FONT_ASSETS);
  expect(Object.keys(FONT_ASSETS)).toHaveLength(10);
});

it('keeps the unit after the number in right-to-left languages only', () => {
  expect(makeFormatter('en', 'metric', 'western').distance(100)).toBe('100 m');
  expect(makeFormatter('ur', 'metric', 'western').distance(100)).toBe('\u200E100\u200E \u200Em\u200E');
});
