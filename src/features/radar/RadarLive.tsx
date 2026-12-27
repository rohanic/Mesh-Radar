import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { nearestPin } from '@/core/engine/find';
import { floorsRelative } from '@/core/engine/floors';
import { listRows } from '@/core/engine/list';
import { useFormat } from '@/i18n/format';
import type { GroupDetail } from 'mesh-engine';
import { useMesh } from '@/state/mesh';
import { Card, ListRow, Text } from '@/ui/components';
import { Avatar } from '@/ui/components/Avatar';
import { useNow } from '@/ui/useNow';
import { RadarCanvas, type RadarMember, type RadarPin } from './RadarCanvas';

// The compass reports up to 20 times a second. Only these parts read it, so the rest of the Radar
// tab does not redraw each time the phone turns (DEC-056).

const openMember = (group: string, member: string) => router.push({ pathname: '/member', params: { group, member } });

export function LiveRadar({ group, members, pins, crumbs, size }: { group: GroupDetail; members: RadarMember[]; pins: RadarPin[]; crumbs: RadarPin[]; size: number }) {
  const own = useMesh((s) => s.own);
  const heading = useMesh((s) => s.heading);
  const saver = useMesh((s) => s.health?.powerMode === 'ultra_saver');
  return <RadarCanvas own={own} heading={heading} members={members} pins={pins} crumbs={crumbs} size={size} sweep={!saver} onSelect={(id) => openMember(group.id, id)} />;
}

export function LiveList({ group }: { group: GroupDetail }) {
  const { t } = useTranslation();
  const f = useFormat();
  const now = useNow();
  const own = useMesh((s) => s.own);
  const heading = useMesh((s) => s.heading);
  const myPressure = useMesh((s) => s.pressurePa);
  return (
    <Card>
      {listRows(own, heading, group.members.filter((m) => !m.isSelf), now).map((row) => {
        const m = row.member;
        const floors = floorsRelative(m.position?.pressurePa, m.position?.fixTimeMs ?? 0, myPressure, now);
        const parts = [
          row.distanceM != null ? f.distance(row.distanceM) : t('member.noPosition'),
          row.direction ? t(`direction.${row.direction}`) : null,
          floors && floors.floors > 0 ? t(floors.key, { count: floors.floors }) : null,
          row.freshness.labelKey === 'freshness.now' ? t('freshness.now') : t(row.freshness.labelKey, { count: row.freshness.minutes }),
        ].filter(Boolean);
        return (
          <ListRow
            key={m.id}
            testID={`row-${m.id}`}
            title={m.name}
            subtitle={parts.join(', ')}
            right={<Avatar preset={m.avatarPreset} photo={m.avatarPhoto} colour={m.colour} size={40} dim={row.freshness.state === 'lost'} />}
            onPress={() => openMember(group.id, m.id)}
          />
        );
      })}
    </Card>
  );
}

/** Flow 2, step 5: someone is unreachable, so suggest the nearest meeting point. */
export function MeetingPointHint({ name, pins }: { name: string; pins: RadarPin[] }) {
  const { t } = useTranslation();
  const own = useMesh((s) => s.own);
  const near = own ? nearestPin(own, pins) : null;
  if (!near) return null;
  const { pin } = near;
  return (
    <Card tone="accent" onPress={() => router.push({ pathname: '/find', params: { lat: String(pin.lat), lon: String(pin.lon), label: pin.name } })}>
      <Text>{t('radar.suggestPin', { name, pin: pin.name })}</Text>
    </Card>
  );
}
