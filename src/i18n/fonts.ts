// One file per weight: the package index would bundle all 18 weights of Inter and more, about 9 MB
// of fonts nothing uses (DEC-056).
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { NotoNaskhArabic_400Regular } from '@expo-google-fonts/noto-naskh-arabic/400Regular';
import { NotoNaskhArabic_700Bold } from '@expo-google-fonts/noto-naskh-arabic/700Bold';
import { NotoNastaliqUrdu_400Regular } from '@expo-google-fonts/noto-nastaliq-urdu/400Regular';
import { NotoNastaliqUrdu_700Bold } from '@expo-google-fonts/noto-nastaliq-urdu/700Bold';
import { NotoSansBengali_400Regular } from '@expo-google-fonts/noto-sans-bengali/400Regular';
import { NotoSansBengali_700Bold } from '@expo-google-fonts/noto-sans-bengali/700Bold';
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari/400Regular';
import { NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari/700Bold';

import type { Language } from './languages';

type Script = Language['script'];

// Section 7 typography. Inter for Latin scripts, Noto for the rest (DEC-018).
const BY_SCRIPT: Record<Script, Record<string, number>> = {
  latin: { Inter_400Regular, Inter_700Bold },
  nastaliq: { NotoNastaliqUrdu_400Regular, NotoNastaliqUrdu_700Bold },
  naskh: { NotoNaskhArabic_400Regular, NotoNaskhArabic_700Bold },
  devanagari: { NotoSansDevanagari_400Regular, NotoSansDevanagari_700Bold },
  bengali: { NotoSansBengali_400Regular, NotoSansBengali_700Bold },
};

export const FONT_ASSETS: Record<string, number> = Object.assign({}, ...Object.values(BY_SCRIPT));

/**
 * Fonts to load before the first screen: the chosen script plus Latin. With no language chosen yet
 * the picker shows every script, so it needs them all.
 */
export function startupFonts(script: Script | null): Record<string, number> {
  return script ? { ...BY_SCRIPT.latin, ...BY_SCRIPT[script] } : FONT_ASSETS;
}

export interface ScriptFonts {
  regular: string;
  bold: string;
  /** Line height multiplier: Nastaliq is tall (section 7: 1.9x). */
  lineHeight: number;
}

export function fontsFor(script: Script): ScriptFonts {
  switch (script) {
    case 'nastaliq':
      return { regular: 'NotoNastaliqUrdu_400Regular', bold: 'NotoNastaliqUrdu_700Bold', lineHeight: 1.9 };
    case 'naskh':
      return { regular: 'NotoNaskhArabic_400Regular', bold: 'NotoNaskhArabic_700Bold', lineHeight: 1.6 };
    case 'devanagari':
      return { regular: 'NotoSansDevanagari_400Regular', bold: 'NotoSansDevanagari_700Bold', lineHeight: 1.55 };
    case 'bengali':
      return { regular: 'NotoSansBengali_400Regular', bold: 'NotoSansBengali_700Bold', lineHeight: 1.55 };
    default:
      return { regular: 'Inter_400Regular', bold: 'Inter_700Bold', lineHeight: 1.35 };
  }
}
