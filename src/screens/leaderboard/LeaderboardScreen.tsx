import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  ActivityIndicator, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radii } from '@/constants/theme';
import { fetchLeaderboard, type LeaderboardEntry } from '@/api/pik';
import { useAuth } from '@/context/AuthContext';
import { CodexDivider } from '@/components/CodexDivider';

const RANK_COLORS: Record<number, string> = {
  1: '#E8C070',
  2: '#C0C0C0',
  3: '#CD7F32',
};

const RANK_GLYPHS: Record<number, string> = {
  1: '✦',
  2: '◈',
  3: '◇',
};

export function LeaderboardScreen() {
  const insets       = useSafeAreaInsets();
  const { hero }     = useAuth();
  const [entries,    setEntries]    = useState<LeaderboardEntry[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error,      setError]      = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const data = await fetchLeaderboard();
      setEntries(data);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  const myRank = entries.findIndex(e => e.display_name === hero?.display_name) + 1;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + Spacing[4], paddingBottom: insets.bottom + 100 },
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={Colors.gold} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.ornamentRow}>
            <View style={styles.ornamentLine} />
            <Text style={styles.ornamentGlyph}>✦</Text>
            <View style={styles.ornamentLine} />
          </View>
          <Text style={styles.title}>THE STANDING</Text>
          <Text style={styles.subtitle}>HEROES' VERITAS · FATE XP RANKING</Text>
        </View>

        {/* Your rank callout */}
        {myRank > 0 && (
          <View style={styles.myRankBanner}>
            <LinearGradient
              colors={[Colors.goldGlow, 'transparent']}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <Text style={styles.myRankLabel}>YOUR STANDING</Text>
            <Text style={styles.myRankValue}>#{myRank}</Text>
          </View>
        )}

        <CodexDivider label="RANKINGS" color={Colors.bronzeLight} margin={Spacing[2]} />

        {loading && (
          <View style={styles.center}>
            <ActivityIndicator color={Colors.gold} />
            <Text style={styles.loadingText}>Consulting the archive…</Text>
          </View>
        )}

        {!loading && error && (
          <View style={styles.center}>
            <Text style={styles.stateGlyph}>◈</Text>
            <Text style={styles.stateText}>The archive is unreachable</Text>
            <Text style={styles.stateSub}>Pull to try again</Text>
          </View>
        )}

        {!loading && !error && entries.map((entry, i) => {
          const isMe      = entry.display_name === hero?.display_name;
          const rankColor = RANK_COLORS[entry.rank] ?? Colors.textDim;
          const rankGlyph = RANK_GLYPHS[entry.rank] ?? null;

          return (
            <View
              key={`${entry.root_id}-${i}`}
              style={[styles.row, isMe && styles.rowMe, i === entries.length - 1 && styles.rowLast]}
            >
              {isMe && (
                <LinearGradient
                  colors={[Colors.goldGlow, 'transparent']}
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
              )}
              <View style={styles.rankWrap}>
                {rankGlyph ? (
                  <Text style={[styles.rankGlyph, { color: rankColor }]}>{rankGlyph}</Text>
                ) : (
                  <Text style={[styles.rankNum, { color: rankColor }]}>{entry.rank}</Text>
                )}
              </View>
              <View style={styles.heroInfo}>
                <View style={styles.heroNameRow}>
                  <Text style={[styles.heroName, isMe && styles.heroNameMe]} numberOfLines={1}>
                    {entry.display_name}
                  </Text>
                  {isMe && <Text style={styles.youBadge}>YOU</Text>}
                </View>
                <Text style={styles.heroMeta}>LVL {entry.fate_level}  ·  {entry.sessions} sessions</Text>
              </View>
              <View style={styles.xpWrap}>
                <Text style={[styles.xpValue, { color: entry.rank <= 3 ? rankColor : Colors.textSecondary }]}>
                  {(entry.value ?? 0).toLocaleString()}
                </Text>
                <Text style={styles.xpLabel}>FATE XP</Text>
              </View>
            </View>
          );
        })}

        {!loading && !error && entries.length === 0 && (
          <View style={styles.center}>
            <Text style={styles.stateGlyph}>✧</Text>
            <Text style={styles.stateText}>No heroes ranked yet</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.background },
  scroll:      { paddingHorizontal: Spacing[6], gap: Spacing[1] },
  header:      { alignItems: 'center', gap: Spacing[2], marginBottom: Spacing[4] },
  ornamentRow: { flexDirection: 'row', alignItems: 'center', width: '100%', gap: Spacing[3] },
  ornamentLine:{ flex: 1, height: 1, backgroundColor: Colors.bronzeDim },
  ornamentGlyph: { color: Colors.gold, fontSize: 12 },
  title: {
    fontFamily: Typography.family.serifBold,
    fontSize:   Typography.size['2xl'],
    color:      Colors.textPrimary,
    letterSpacing: 2,
  },
  subtitle: { fontSize: 9, letterSpacing: Typography.tracking.widest, color: Colors.textDim },
  myRankBanner: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.goldDim, borderRadius: Radii.md,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[3],
    marginBottom: Spacing[4], overflow: 'hidden',
  },
  myRankLabel: { fontSize: 10, letterSpacing: Typography.tracking.wider, color: Colors.goldDim },
  myRankValue: { fontFamily: Typography.family.serifBold, fontSize: Typography.size.xl, color: Colors.gold },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing[4],
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    gap: Spacing[3], position: 'relative', overflow: 'hidden',
  },
  rowMe: {
    borderRadius: Radii.md, borderWidth: 1, borderColor: Colors.goldDim,
    borderBottomWidth: 1, paddingHorizontal: Spacing[3], marginVertical: Spacing[1],
  },
  rowLast:      { borderBottomWidth: 0 },
  rankWrap:     { width: 36, alignItems: 'center' },
  rankGlyph:    { fontSize: 18, lineHeight: 22 },
  rankNum:      { fontFamily: Typography.family.serifBold, fontSize: Typography.size.md, color: Colors.textDim },
  heroInfo:     { flex: 1, gap: Spacing[1] },
  heroNameRow:  { flexDirection: 'row', alignItems: 'center', gap: Spacing[2] },
  heroName: {
    fontFamily: Typography.family.serif, fontSize: Typography.size.base,
    color: Colors.textPrimary, letterSpacing: 0.3,
  },
  heroNameMe:   { color: Colors.goldBright },
  youBadge: {
    fontSize: 8, letterSpacing: 1.5, color: Colors.gold,
    borderWidth: 1, borderColor: Colors.goldDim,
    paddingHorizontal: Spacing[1.5], paddingVertical: 1, borderRadius: Radii.sm,
  },
  heroMeta:     { fontSize: 10, color: Colors.textDim, letterSpacing: 0.5 },
  xpWrap:       { alignItems: 'flex-end', gap: 2 },
  xpValue:      { fontFamily: Typography.family.serifBold, fontSize: Typography.size.md },
  xpLabel:      { fontSize: 8, letterSpacing: 1.5, color: Colors.textDim },
  center:       { alignItems: 'center', paddingVertical: Spacing[16], gap: Spacing[3] },
  loadingText:  { fontSize: 11, color: Colors.textDim, letterSpacing: Typography.tracking.wide },
  stateGlyph:   { fontSize: 28, color: Colors.textDim, opacity: 0.4 },
  stateText:    { fontSize: 13, color: Colors.textDim, letterSpacing: 0.5 },
  stateSub:     { fontSize: 11, color: Colors.textDim, opacity: 0.6 },
});
