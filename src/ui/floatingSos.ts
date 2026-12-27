import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, touch } from '@/core/theme/tokens';
import { useSettings } from '@/state/settings';

/**
 * Routes where the floating SOS button would get in the way. A conversation (`/chat/<group>`) shows a
 * compact SOS in its header instead, so the button never covers the quick replies.
 */
export const NO_FLOATING_SOS = ['/sos', '/alert', '/find', '/onboarding', '/elder', '/scan', '/chat/'];

/** Height the floating SOS button needs above a screen's footer buttons, so it never covers them. */
export const FLOATING_SOS_CLEARANCE = 80;

/** Distance of the floating SOS button from the system navigation bar: just above the tab bar. */
export const FLOATING_SOS_BOTTOM = 84;

const TABS = ['/', '/chat', '/events', '/me'];

/**
 * Empty room a scrolling page needs at its end, so its last row can be scrolled clear of the
 * floating SOS button. A tab page already ends above the tab bar, so it needs less.
 */
export function useFloatingSosRoom(): number {
  const visible = useFloatingSos();
  const tab = TABS.includes(usePathname());
  const { bottom } = useSafeAreaInsets();
  if (!visible) return 0;
  return tab ? 120 : FLOATING_SOS_BOTTOM + bottom + touch.sos + space.lg;
}

/** Whether the floating SOS button shows on the current screen (every screen after onboarding, E1). */
export function useFloatingSos(): boolean {
  const path = usePathname();
  const done = useSettings((s) => s.onboarding === 'done');
  return done && !NO_FLOATING_SOS.some((p) => path.startsWith(p));
}
