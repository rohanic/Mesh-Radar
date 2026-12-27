import { useCallback } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { MeshEngine } from 'mesh-engine';
import { useMesh } from '@/state/mesh';

// The compass sensor runs only while a visible screen needs it (C1, C4). The native side turns it
// off when the app leaves the foreground (MeshEngineModule, OnActivityEntersBackground) and when the
// mesh stops, so it has to be asked for again afterwards. Without that the radar and the Find arrow
// keep pointing the way the phone faced before it was locked (DEC-055).

let users = 0;
let subscription: { remove: () => void } | null = null;

const apply = (on: boolean) => void MeshEngine.setHeadingActive(on).catch(() => undefined);

/** Ask for compass updates; call the returned function when they are no longer needed. */
export function holdCompass(): () => void {
  users += 1;
  apply(true);
  subscription ??= AppState.addEventListener('change', (state) => {
    if (state === 'active') apply(true);
  });
  let released = false;
  return () => {
    if (released) return;
    released = true;
    users -= 1;
    if (users > 0) return;
    subscription?.remove();
    subscription = null;
    apply(false);
  };
}

/** Compass on while this screen is in front, and again after the mesh stops or starts. */
export function useCompass() {
  const running = useMesh((s) => !!s.engine?.running);
  // `running` is a dependency only to ask again when it changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useFocusEffect(useCallback(() => holdCompass(), [running]));
}
