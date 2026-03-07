import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, StatusBar, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Typography, Spacing, Radii, Shadows } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { XPBar } from '@/components/XPBar';
import { ActivityFeed } from '@/components/ActivityFeed';
import { CodexDivider } from '@/components/CodexDivider';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { hero, isRefreshing, refreshHero, signOut } = useAuth();

  const onRefresh = useCallback(async () => {
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    await refreshHero();
  }, [refreshHero]);

  if (!hero) return null;

  const { progression, titles, sources, wearable, recent_events } = hero;
  const topTitle = titles?.length > 0 ? titles[titles.length - 1] : null;

  const alignColor = (Colors.alignment as Record<string, string>)[hero.alignment] ?? Colors.bronzeLight;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={Colors.gold}
          />
        }
      >
        {/* ── Hero Identity Panel ─────────────────────────────── */}
        <View style={[styles.identityPanel, { paddingTop: insets.top + Spacing[4] }]}>

          {/* Top glow from alignment color */}
          <LinearGradient
            colors={[alignColor + '18', 'transparent']}
            style={styles.topGlow}
          />

          {/* App wordmark */}
          <View style={styles.wordmarkRow}>
            <View style={styles.ornamentLine} />
            <Text style={styles.wordmark}>CODEX</Text>
            <View style={styles.ornamentLine} />
          </View>

          {/* Hero name */}
          <Text style={styles.heroName}>{hero.display_name}</Text>

          {/* Title */}
          {topTitle && (
            <Text style={styles.heroTitle}>{topTitle.title_name}</Text>
          )}

          {/* Alignment + source badges */}
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { borderColor: alignColor + '50', backgroundColor: alignColor + '12' }]}>
              <View style={[styles.badgeDot, { backgroundColor: alignColor }]} />
              <Text style={[styles.badgeText, { color: alignColor }]}>
                {hero.alignment?.toUpperCase() ?? 'UNBOUND'}
              </Text>
            </View>

            {sources?.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {sources.length} VENUE{sources.length !== 1 ? 'S' : ''}
                </Text>
              </View>
            )}

            {wearable?.status === 'active' && (
              <View style={[styles.badge, { borderColor: Colors.goldDim, backgroundColor: Colors.goldGlow }]}>
                <Text style={[styles.badgeText, { color: Colors.gold }]}>⌚ WRISTBAND</Text>
              </View>
            )}
          </View>

          {/* XP Bar */}
          <View style={styles.xpSection}>
            <XPBar progression={progression} showLabels />
          </View>

          {/* Stat row */}
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statVal}>{progression.sessions_completed}</Text>
              <Text style={styles.statLabel}>SESSIONS</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statVal}>{(hero.titles ?? []).length}</Text>
              <Text style={styles.statLabel}>TITLES</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statVal}>{(hero.loot ?? []).length}</Text>
              <Text style={styles.statLabel}>RELICS</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={[styles.statVal, { color: Colors.ember }]}>
                {progression.total_xp.toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>FATE XP</Text>
            </View>
          </View>
        </View>

        {/* ── Chronicle ─────────────────────────────────────────── */}
        <View style={styles.section}>
          <CodexDivider label="RECENT CHRONICLE" color={Colors.bronzeLight} />

          <ActivityFeed events={recent_events ?? []} limit={10} />
        </View>

        {/* ── Quick Actions ─────────────────────────────────────── */}
        <View style={styles.section}>
          <CodexDivider label="QUICK ACCESS" color={Colors.bronzeLight} />

          <View style={styles.quickGrid}>
            <QuickCard
              icon="◈"
              label="Active Quests"
              sub="View your missions"
              color={Colors.sapphire}
            />
            <QuickCard
              icon="✦"
              label="Leaderboard"
              sub="Your standing"
              color={Colors.gold}
            />
          </View>
        </View>

        {/* ── Sign out (subtle) ────────────────────────────────── */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={async () => {
            try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
            signOut();
          }}
        >
          <Text style={styles.signOutText}>CLOSE CODEX</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

function QuickCard({
  icon, label, sub, color,
}: {
  icon: string; label: string; sub: string; color: string;
}) {
  return (
    <TouchableOpacity
      style={[styles.quickCard, { borderColor: color + '30' }]}
      activeOpacity={0.75}
    >
      <LinearGradient
        colors={[color + '15', 'transparent']}
        style={styles.quickCardGrad}
      />
      <Text style={[styles.quickIcon, { color }]}>{icon}</Text>
      <Text style={styles.quickLabel}>{label}</Text>
      <Text style={styles.quickSub}>{sub}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: Colors.background,
  },
  scroll: {
    gap: 0,
  },

  // ── Identity Panel ──
  identityPanel: {
    paddingHorizontal: Spacing[6],
    paddingBottom:     Spacing[6],
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap:               Spacing[3],
    position:          'relative',
  },
  topGlow: {
    position: 'absolute',
    top:      0,
    left:     0,
    right:    0,
    height:   200,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing[3],
    marginBottom:  Spacing[4],
  },
  ornamentLine: {
    flex:            1,
    height:          1,
    backgroundColor: Colors.bronzeDim,
  },
  wordmark: {
    fontFamily:    Typography.family.serifBold,
    fontSize:      Typography.size.sm,
    color:         Colors.gold,
    letterSpacing: Typography.tracking.widest,
  },
  heroName: {
    fontFamily:    Typography.family.serifBold,
    fontSize:      Typography.size['3xl'],
    color:         Colors.textPrimary,
    letterSpacing: 0.5,
    lineHeight:    40,
  },
  heroTitle: {
    fontFamily:    Typography.family.serif,
    fontSize:      Typography.size.base,
    color:         Colors.goldDim,
    letterSpacing: 0.5,
    fontStyle:     'italic',
    marginTop:     -Spacing[1],
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           Spacing[2],
  },
  badge: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               Spacing[1.5],
    paddingHorizontal: Spacing[2.5],
    paddingVertical:   Spacing[1],
    borderRadius:      Radii.sm,
    borderWidth:       1,
    borderColor:       Colors.border,
    backgroundColor:   Colors.surfaceInset,
  },
  badgeDot: {
    width:        5,
    height:       5,
    borderRadius: 2.5,
  },
  badgeText: {
    fontSize:      9,
    letterSpacing: 1.5,
    color:         Colors.textDim,
    fontWeight:    '600',
  },
  xpSection: {
    marginVertical: Spacing[2],
  },
  statRow: {
    flexDirection:  'row',
    borderWidth:    1,
    borderColor:    Colors.border,
    borderRadius:   Radii.md,
    backgroundColor: Colors.surface,
    overflow:       'hidden',
    marginTop:      Spacing[2],
  },
  stat: {
    flex:           1,
    alignItems:     'center',
    paddingVertical: Spacing[3],
    gap:            Spacing[1],
  },
  statDivider: {
    width:           1,
    backgroundColor: Colors.border,
    marginVertical:  Spacing[3],
  },
  statVal: {
    fontFamily: Typography.family.serifBold,
    fontSize:   Typography.size.lg,
    color:      Colors.textPrimary,
  },
  statLabel: {
    fontSize:      8,
    letterSpacing: 1.5,
    color:         Colors.textDim,
    fontWeight:    '600',
  },

  // ── Sections ──
  section: {
    paddingHorizontal: Spacing[6],
    paddingTop:        Spacing[5],
    gap:               Spacing[1],
  },

  // ── Quick Grid ──
  quickGrid: {
    flexDirection: 'row',
    gap:           Spacing[3],
    marginTop:     Spacing[2],
  },
  quickCard: {
    flex:          1,
    borderWidth:   1,
    borderColor:   Colors.border,
    borderRadius:  Radii.md,
    padding:       Spacing[4],
    backgroundColor: Colors.surface,
    overflow:      'hidden',
    gap:           Spacing[1],
    position:      'relative',
  },
  quickCardGrad: {
    ...StyleSheet.absoluteFillObject,
  },
  quickIcon: {
    fontSize: 20,
    marginBottom: Spacing[1],
  },
  quickLabel: {
    fontFamily: Typography.family.serif,
    fontSize:   Typography.size.sm,
    color:      Colors.textPrimary,
    letterSpacing: 0.3,
  },
  quickSub: {
    fontSize:   10,
    color:      Colors.textDim,
    letterSpacing: 0.3,
  },

  // ── Sign out ──
  signOutBtn: {
    marginHorizontal: Spacing[6],
    marginTop:        Spacing[8],
    alignItems:       'center',
    paddingVertical:  Spacing[3],
  },
  signOutText: {
    fontSize:      10,
    letterSpacing: Typography.tracking.widest,
    color:         Colors.textDim,
    opacity:       0.6,
  },
});
