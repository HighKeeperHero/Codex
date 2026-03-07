import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radii } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { generateQuests, type Quest, type QuestStatus } from '@/utils/questEngine';
import { CodexDivider } from '@/components/CodexDivider';

type FilterTab = 'all' | 'active' | 'completed';

const RARITY_COLORS: Record<string, string> = {
  common:    Colors.bronzeLight,
  honored:   '#8A7A5A',
  rare:      Colors.sapphireBright,
  epic:      Colors.gold,
  legendary: Colors.goldBright,
};

const STATUS_LABEL: Record<QuestStatus, string> = {
  active:    'ACTIVE',
  available: 'AVAILABLE',
  completed: 'COMPLETE',
  locked:    'LOCKED',
};

const STATUS_COLOR: Record<QuestStatus, string> = {
  active:    Colors.ember,
  available: Colors.sapphireBright,
  completed: Colors.gold,
  locked:    Colors.textDim,
};

export function QuestsScreen() {
  const insets      = useSafeAreaInsets();
  const { hero }    = useAuth();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const allQuests = useMemo(() => hero ? generateQuests(hero) : [], [hero]);

  const filtered = useMemo(() => {
    if (filter === 'active')    return allQuests.filter(q => q.status === 'active' || q.status === 'available');
    if (filter === 'completed') return allQuests.filter(q => q.status === 'completed');
    return allQuests.filter(q => q.status !== 'locked');
  }, [allQuests, filter]);

  const activeCount    = allQuests.filter(q => q.status === 'active').length;
  const completedCount = allQuests.filter(q => q.status === 'completed').length;
  const totalCount     = allQuests.filter(q => q.status !== 'locked').length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + Spacing[4], paddingBottom: insets.bottom + 100 },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.ornamentRow}>
            <View style={styles.ornamentLine} />
            <Text style={styles.ornamentGlyph}>◈</Text>
            <View style={styles.ornamentLine} />
          </View>
          <Text style={styles.title}>QUEST BOARD</Text>
          <Text style={styles.subtitle}>
            {completedCount} COMPLETE  ·  {totalCount - completedCount} REMAINING
          </Text>
        </View>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(completedCount / Math.max(totalCount, 1)) * 100}%` as any }]} />
        </View>
        <Text style={styles.progressLabel}>
          {Math.round((completedCount / Math.max(totalCount, 1)) * 100)}% of quests complete
        </Text>

        {/* Filter tabs */}
        <View style={styles.filterRow}>
          {(['all', 'active', 'completed'] as FilterTab[]).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTab, filter === tab && styles.filterTabActive]}
              onPress={() => setFilter(tab)}
            >
              <Text style={[styles.filterLabel, filter === tab && styles.filterLabelActive]}>
                {tab.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <CodexDivider color={Colors.bronzeLight} margin={Spacing[2]} />

        {/* Quest list */}
        {filtered.map(quest => (
          <QuestCard
            key={quest.quest_id}
            quest={quest}
            expanded={expanded === quest.quest_id}
            onPress={() => setExpanded(expanded === quest.quest_id ? null : quest.quest_id)}
          />
        ))}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyGlyph}>◇</Text>
            <Text style={styles.emptyText}>No quests in this category</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function QuestCard({
  quest, expanded, onPress,
}: {
  quest: Quest; expanded: boolean; onPress: () => void;
}) {
  const rarityColor  = RARITY_COLORS[quest.rarity]  ?? Colors.bronzeLight;
  const statusColor  = STATUS_COLOR[quest.status]   ?? Colors.textDim;
  const statusLabel  = STATUS_LABEL[quest.status]   ?? quest.status;
  const isLocked     = quest.status === 'locked';
  const isCompleted  = quest.status === 'completed';

  return (
    <TouchableOpacity
      style={[styles.card, isCompleted && styles.cardCompleted, isLocked && styles.cardLocked]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Left rarity accent */}
      <View style={[styles.cardAccent, { backgroundColor: isLocked ? Colors.border : rarityColor }]} />

      <View style={styles.cardBody}>
        {/* Top row */}
        <View style={styles.cardTop}>
          <View style={styles.cardMeta}>
            <Text style={[styles.rarityLabel, { color: isLocked ? Colors.textDim : rarityColor }]}>
              {quest.rarity.toUpperCase()}  ·  {quest.category.toUpperCase()}
            </Text>
          </View>
          <View style={[styles.statusBadge, { borderColor: statusColor + '50', backgroundColor: statusColor + '15' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.questTitle, isLocked && styles.questTitleDim]} numberOfLines={expanded ? undefined : 1}>
          {isLocked ? '— Locked —' : quest.title}
        </Text>

        {/* Progress bar (not for locked/completed) */}
        {!isLocked && !isCompleted && (
          <View style={styles.progressWrap}>
            <View style={styles.questProgressTrack}>
              <View style={[styles.questProgressFill, {
                width: `${quest.progress * 100}%` as any,
                backgroundColor: quest.status === 'active' ? Colors.ember : Colors.sapphireBright,
              }]} />
            </View>
            <Text style={styles.questProgressLabel}>{quest.progress_label}</Text>
          </View>
        )}

        {isCompleted && (
          <Text style={styles.completedLabel}>✦ {quest.progress_label}</Text>
        )}

        {/* Expanded lore + objective */}
        {expanded && !isLocked && (
          <View style={styles.expanded}>
            <Text style={styles.loreText}>"{quest.lore}"</Text>
            <View style={styles.objectiveRow}>
              <Text style={styles.objectiveLabel}>OBJECTIVE</Text>
              <Text style={styles.objectiveText}>{quest.objective}</Text>
            </View>
            <View style={styles.rewardRow}>
              <Text style={styles.rewardLabel}>REWARD</Text>
              <Text style={styles.rewardValue}>+{quest.xp_reward} Fate XP</Text>
            </View>
          </View>
        )}
      </View>

      {/* Expand indicator */}
      {!isLocked && (
        <Text style={styles.expandChevron}>{expanded ? '∧' : '∨'}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll:    { paddingHorizontal: Spacing[6], gap: Spacing[3] },
  header:    { alignItems: 'center', gap: Spacing[2] },
  ornamentRow: { flexDirection: 'row', alignItems: 'center', width: '100%', gap: Spacing[3] },
  ornamentLine: { flex: 1, height: 1, backgroundColor: Colors.bronzeDim },
  ornamentGlyph: { color: Colors.gold, fontSize: 12 },
  title: {
    fontFamily: Typography.family.serifBold,
    fontSize:   Typography.size['2xl'],
    color:      Colors.textPrimary,
    letterSpacing: 2,
  },
  subtitle: { fontSize: 9, letterSpacing: Typography.tracking.widest, color: Colors.textDim },

  // ── Overall progress ──
  progressTrack: {
    height: 4, backgroundColor: Colors.surfaceInset,
    borderRadius: Radii.full, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.bronzeDim,
  },
  progressFill: {
    height: '100%', backgroundColor: Colors.gold, borderRadius: Radii.full,
  },
  progressLabel: {
    fontSize: 10, color: Colors.textDim, letterSpacing: 0.5,
    textAlign: 'center', marginTop: -Spacing[2],
  },

  // ── Filter tabs ──
  filterRow: { flexDirection: 'row', gap: Spacing[2] },
  filterTab: {
    flex: 1, paddingVertical: Spacing[2], alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radii.sm,
    backgroundColor: Colors.surface,
  },
  filterTabActive: { borderColor: Colors.gold, backgroundColor: Colors.goldGlow },
  filterLabel:       { fontSize: 9, letterSpacing: 1.5, color: Colors.textDim, fontWeight: '600' },
  filterLabelActive: { color: Colors.gold },

  // ── Quest card ──
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radii.md, borderWidth: 1, borderColor: Colors.border,
    overflow: 'hidden',
  },
  cardCompleted: { opacity: 0.75 },
  cardLocked:    { opacity: 0.45 },
  cardAccent:    { width: 3 },
  cardBody:      { flex: 1, padding: Spacing[4], gap: Spacing[2] },
  cardTop:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardMeta:      { flex: 1 },
  rarityLabel:   { fontSize: 8, letterSpacing: 1.5, fontWeight: '600' },
  statusBadge: {
    paddingHorizontal: Spacing[2], paddingVertical: 2,
    borderRadius: Radii.sm, borderWidth: 1,
  },
  statusText:   { fontSize: 8, letterSpacing: 1.5, fontWeight: '600' },
  questTitle: {
    fontFamily: Typography.family.serif,
    fontSize:   Typography.size.base,
    color:      Colors.textPrimary,
    letterSpacing: 0.3,
  },
  questTitleDim: { color: Colors.textDim, fontFamily: undefined },

  // ── Progress ──
  progressWrap:       { gap: Spacing[1] },
  questProgressTrack: {
    height: 3, backgroundColor: Colors.surfaceInset,
    borderRadius: Radii.full, overflow: 'hidden',
  },
  questProgressFill:  { height: '100%', borderRadius: Radii.full },
  questProgressLabel: { fontSize: 9, color: Colors.textDim, letterSpacing: 0.5 },
  completedLabel:     { fontSize: 10, color: Colors.gold, letterSpacing: 0.5 },

  // ── Expanded ──
  expanded: { gap: Spacing[3], marginTop: Spacing[2] },
  loreText: {
    fontSize: 12, color: Colors.textSecondary,
    fontStyle: 'italic', lineHeight: 18,
  },
  objectiveRow: { gap: Spacing[1] },
  objectiveLabel: { fontSize: 8, letterSpacing: 1.5, color: Colors.textDim, fontWeight: '600' },
  objectiveText:  { fontSize: 12, color: Colors.textPrimary, lineHeight: 18 },
  rewardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rewardLabel: { fontSize: 8, letterSpacing: 1.5, color: Colors.textDim, fontWeight: '600' },
  rewardValue: { fontSize: 13, color: Colors.ember, fontWeight: '600' },

  expandChevron: { fontSize: 10, color: Colors.textDim, padding: Spacing[3], alignSelf: 'flex-start' },

  // ── Empty ──
  empty: { alignItems: 'center', paddingVertical: Spacing[12], gap: Spacing[3] },
  emptyGlyph: { fontSize: 28, color: Colors.textDim, opacity: 0.4 },
  emptyText:  { fontSize: 13, color: Colors.textDim, letterSpacing: 0.5 },
});
