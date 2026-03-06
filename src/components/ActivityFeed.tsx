import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radii } from '@/constants/theme';
import { type ActivityEvent } from '@/api/pik';

interface Props {
  events: ActivityEvent[];
  limit?: number;
}

interface EventDisplay {
  icon:    string;
  label:   string;
  detail:  string;
  color:   string;
}

function parseEvent(evt: ActivityEvent): EventDisplay {
  const p = typeof evt.payload === 'string'
    ? JSON.parse(evt.payload)
    : (evt.payload || {});
  const c = typeof evt.changes === 'string'
    ? JSON.parse(evt.changes)
    : (evt.changes || {});

  const t = evt.event_type;

  if (t === 'progression.xp_granted')
    return { icon: '✦', label: `+${p.xp ?? 0} Fate XP`, detail: 'Experience earned', color: Colors.ember };
  if (t === 'progression.session_completed')
    return { icon: '⚔', label: 'Session Completed', detail: `${(p.difficulty ?? 'normal').toUpperCase()} · ${p.nodes_completed ?? 0} nodes`, color: Colors.gold };
  if (t === 'progression.title_granted')
    return { icon: '★', label: 'Title Granted', detail: p.title_id ?? '', color: Colors.gold };
  if (t === 'progression.fate_marker')
    return { icon: '◈', label: 'Fate Marker Set', detail: p.marker ?? '', color: Colors.sapphire };
  if (t === 'loot.cache_granted')
    return { icon: '🎁', label: 'Cache Awarded', detail: `${p.rarity ?? ''} ${p.cache_type ?? ''}`.trim(), color: Colors.bronzeLight };
  if (t === 'loot.cache_opened')
    return { icon: '✨', label: c.reward_name ?? 'Reward Claimed', detail: c.reward_rarity ?? '', color: Colors.goldBright };
  if (t === 'gear.item_acquired')
    return { icon: '⚔', label: p.item_name ?? 'Item Acquired', detail: `${p.rarity ?? ''} ${p.slot ?? ''}`.trim(), color: Colors.sapphireBright };
  if (t === 'wearable.issued')
    return { icon: '⌚', label: 'Wristband Issued', detail: 'Identity bound', color: Colors.bronzeLight };
  if (t === 'wearable.tap')
    return { icon: '📡', label: 'Wristband Tap', detail: 'Venue check-in', color: Colors.gold };
  if (t === 'quest.accepted')
    return { icon: '◈', label: 'Quest Accepted', detail: p.quest_title ?? '', color: Colors.sapphire };
  if (t === 'quest.completed')
    return { icon: '🏆', label: 'Quest Complete', detail: p.quest_title ?? '', color: Colors.gold };
  if (t === 'identity.enrolled')
    return { icon: '⊕', label: 'Identity Enrolled', detail: p.method ?? 'passkey', color: Colors.ember };
  if (t === 'source.link_granted')
    return { icon: '🔗', label: 'Venue Linked', detail: p.source_name ?? '', color: Colors.bronzeLight };

  return { icon: '·', label: t.replace(/\./g, ' '), detail: '', color: Colors.textDim };
}

function timeAgo(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days  = Math.floor(hours / 24);
  if (days > 0)  return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (mins > 0)  return `${mins}m ago`;
  return 'just now';
}

export function ActivityFeed({ events, limit = 8 }: Props) {
  const visible = events.slice(0, limit);

  if (visible.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>◈</Text>
        <Text style={styles.emptyText}>No recent activity</Text>
        <Text style={styles.emptyHint}>Complete quests and visit venues to begin your chronicle</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {visible.map((evt, i) => {
        const display = parseEvent(evt);
        return (
          <View key={evt.event_id ?? i} style={[styles.row, i === visible.length - 1 && styles.rowLast]}>
            {/* Icon */}
            <View style={[styles.iconWrap, { borderColor: display.color + '30', backgroundColor: display.color + '10' }]}>
              <Text style={[styles.iconText, { color: display.color }]}>{display.icon}</Text>
            </View>

            {/* Content */}
            <View style={styles.content}>
              <Text style={styles.label} numberOfLines={1}>{display.label}</Text>
              {display.detail ? (
                <Text style={[styles.detail, { color: display.color + 'CC' }]} numberOfLines={1}>
                  {display.detail}
                </Text>
              ) : null}
            </View>

            {/* Time */}
            <Text style={styles.time}>{timeAgo(evt.ts)}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 0,
  },
  row: {
    flexDirection:   'row',
    alignItems:      'center',
    paddingVertical: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap:             Spacing[3],
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  iconWrap: {
    width:        36,
    height:       36,
    borderRadius: Radii.base,
    borderWidth:  1,
    alignItems:   'center',
    justifyContent: 'center',
    flexShrink:   0,
  },
  iconText: {
    fontSize: 14,
  },
  content: {
    flex: 1,
    gap:  2,
  },
  label: {
    fontSize:   13,
    fontWeight: '500',
    color:      Colors.textPrimary,
    letterSpacing: 0.2,
  },
  detail: {
    fontSize:      11,
    color:         Colors.textSecondary,
    letterSpacing: 0.3,
  },
  time: {
    fontSize:   10,
    color:      Colors.textDim,
    letterSpacing: 0.5,
    flexShrink: 0,
  },
  empty: {
    alignItems:     'center',
    paddingVertical: Spacing[10],
    gap:            Spacing[2],
  },
  emptyIcon: {
    fontSize: 24,
    color:    Colors.textDim,
    opacity:  0.4,
  },
  emptyText: {
    fontSize:      13,
    color:         Colors.textDim,
    letterSpacing: Typography.tracking.wide,
  },
  emptyHint: {
    fontSize:   11,
    color:      Colors.textDim,
    opacity:    0.6,
    textAlign:  'center',
    maxWidth:   240,
    lineHeight: 16,
  },
});
