import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { getLocales } from 'expo-localization';

import { ThemeLanguage, useTheme } from '@/core/theme/ThemeProvider';
import { radius, space } from '@/core/theme/tokens';
import i18n from '@/i18n';
import { availableLanguages, language, matchDeviceLanguage, type Language } from '@/i18n/languages';
import { useSettings, type LanguageCode } from '@/state/settings';
import { Button, Screen, Text } from '@/ui/components';
import { Icon } from '@/ui/icons/Icon';

/**
 * A2: the very first screen. The phone's own language is chosen to begin with and listed first;
 * the page speaks whichever language is chosen, and nothing is saved until Continue (DEC-053).
 */
export default function LanguageScreen() {
  const saved = useSettings((s) => s.language);
  const [first] = useState<LanguageCode>(() => saved ?? matchDeviceLanguage(getLocales().map((l) => l.languageTag)));
  const [picked, setPicked] = useState(first);
  return (
    <ThemeLanguage code={picked}>
      <Picker first={first} picked={picked} onPick={setPicked} />
    </ThemeLanguage>
  );
}

function Picker({ first, picked, onPick }: { first: LanguageCode; picked: LanguageCode; onPick: (code: LanguageCode) => void }) {
  const set = useSettings((s) => s.set);
  const t = i18n.getFixedT(picked);
  const lang = language(picked);
  const all = availableLanguages();
  const list = [...all.filter((l) => l.code === first), ...all.filter((l) => l.code !== first)];
  const next = () => {
    set({ language: lang.code, numerals: lang.defaultNumerals, onboarding: 'welcome' });
    router.replace('/onboarding/welcome');
  };
  return (
    <Screen testID="language-screen" footer={<Button testID="language-next" label={t('common.continue')} onPress={next} />}>
      {/* The page already reads in the direction of the picked language. */}
      <View style={{ direction: lang.rtl ? 'rtl' : 'ltr', gap: space.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Image source={require('../../assets/images/logo-mark.png')} accessible={false} style={{ width: 48, height: 48, borderRadius: radius.chip }} />
          <ThemeLanguage code="en">
            <Text variant="title">{t('app.name')}</Text>
          </ThemeLanguage>
        </View>
        <View style={{ alignItems: 'flex-start', gap: space.xs }}>
          <Text variant="headline" accessibilityRole="header">
            {t('onboarding.languageTitle')}
          </Text>
          <Text tone="muted">{t('onboarding.languageHint')}</Text>
        </View>
        <View accessibilityRole="radiogroup" style={{ gap: space.sm }}>
          {list.map((l) => (
            <ThemeLanguage key={l.code} code={l.code}>
              <LanguageRow lang={l} selected={l.code === picked} onPress={() => onPick(l.code)} />
            </ThemeLanguage>
          ))}
        </View>
      </View>
    </Screen>
  );
}

function LanguageRow({ lang, selected, onPress }: { lang: Language; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      testID={`lang-${lang.code}`}
      accessibilityRole="radio"
      accessibilityLabel={lang.native === lang.english ? lang.native : `${lang.native}, ${lang.english}`}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: theme.touch + space.sm,
        borderRadius: radius.card,
        borderWidth: 1,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
        backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
        paddingHorizontal: space.lg,
        paddingVertical: space.xs,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        opacity: pressed ? 0.8 : 1,
      })}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <Text variant="title">{lang.native}</Text>
      </View>
      {lang.native === lang.english ? null : (
        <ThemeLanguage code="en">
          <Text variant="bodySmall" tone="muted">
            {lang.english}
          </Text>
        </ThemeLanguage>
      )}
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: radius.pill,
          borderWidth: selected ? 0 : 1,
          borderColor: theme.colors.textMuted,
          backgroundColor: selected ? theme.colors.primary : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {selected ? <Icon name="check" size={16} strokeWidth={3} color={theme.colors.onPrimary} /> : null}
      </View>
    </Pressable>
  );
}
