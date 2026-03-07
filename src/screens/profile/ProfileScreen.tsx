import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar, TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radii, Shadows } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { CodexDivider } from '@/components/CodexDivider';
import { type HeroTitle, type LootItem, type SourceLink } from '@/api/pik';

const RARITY_COLORS: Record<string, string> = {
  common:    Colors.bronzeLight,
  honored:   '#8A7A5A',
  rare:      Colors.sapphireBright,
  epic:      Colors.gold,
  legendary: Colors.goldBright,
  mythic:    '#C060A0',
};

export function ProfileScreen() {
  const insets   = useSafeAreaInsets();
  const { hero } = useAuth();

  if (!hero) return null;

  const { titles, loot, sources, wearable, progression } = hero;
  const alignColor = (Colors.alignment as Record<string, string>)[hero.alignment] ?? Colors.bronzeLight;
  const markers: string[] = (progression as any).fate_markers ?? [];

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
            <Text style={styles.ornamentGlyph}>◉</Text>
            <View style={styles.ornamentLine} />
          </View>
          <Text style={styles.title}>THE ARCHIVE</Text>
          <Text style={styles.heroName}>{hero.display_name}</Text>
          <View style={[styles.alignBadge, { borderColor: alignColor + '50', backgroundColor: alignColor + '12' }]}>
            <View style={[styles.alignDot, { backgroundColor: alignColor }]} />
            <Text style={[styles.alignText, { color: alignColor }]}>{hero.alignment?.toUpperCase()}</Text>
          </View>
        </View>

        {/* Wristband */}
        <View style={[styles.wristbandCard, wearable?.status === 'active' && styles.wristbandActive]}>
          <LinearGradient
            colors={wearable?.status === 'active'
              ? [Colors.goldGlow, 'transparent']
              : ['transparent', 'transparent']}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.wristbandLeft}>
            <Text style={styles.wristbandGlyph}>⌚</Text>
            <View>
              <Text style={styles.wristbandLabel}>FATE WRISTBAND</Text>
              <Text style={[
                styles.wristbandStatus,
                { color: wearable?.status === 'active' ? Colors.gold : Colors.textDim }
              ]}>
                {wearable?.status === 'active' ? 'ACTIVE · Identity Bound'
                  : wearable ? wearable.status.toUpperCase()
                  : 'NOT ISSUED'}
              </Text>
            </View>
          </View>
          {wearable?.status === 'active' && (
            <Text style={styles.wristbandCheck}>✦</Text>
          )}
        </View>

        {/* Titles */}
        <View style={styles.section}>
          <CodexDivider
            label={`TITLES  ·  ${(titles ?? []).length}`}
            color={Colors.gold}
            margin={0}
          />
          {(titles ?? []).length === 0 ? (
            <EmptyState glyph="★" text="No titles yet" sub="Complete quests and sessions to earn recognition" />
          ) : (
            <View style={styles.titleList}>
              {(titles ?? []).map((t, i) => (
                <TitleRow key={t.title_id ?? i} title={t} />
              ))}
            </View>
          )}
        </View>

        {/* Fate Markers */}
        {markers.length > 0 && (
          <View style={styles.section}>
            <CodexDivider label={`FATE MARKERS  ·  ${markers.length}`} color={Colors.sapphire} margin={0} />
            <View style={styles.markerWrap}>
              {markers.map((m, i) => (
                <View key={i} style={styles.markerChip}>
                  <Text style={styles.markerText}>{m.replace(/_/g, ' ').toUpperCase()}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Relics / Loot */}
        <View style={styles.section}>
          <CodexDivider
            label={`RELICS  ·  ${(loot ?? []).length}`}
            color={Colors.bronzeLight}
            margin={0}
          />
          {(loot ?? []).length === 0 ? (
            <EmptyState glyph="⚔" text="No relics claimed" sub="Open loot caches during sessions to earn relics" />
          ) : (
            <View style={styles.lootList}>
              {(loot ?? []).map((item, i) => (
                <LootRow key={item.item_id ?? i} item={item} />
              ))}
            </View>
          )}
        </View>

        {/* Venues */}
        <View style={styles.section}>
          <CodexDivider
            label={`VENUES  ·  ${(sources ?? []).filter(s => s.is_active).length}`}
            color={Colors.bronzeLight}
            margin={0}
          />
          {(sources ?? []).length === 0 ? (
            <EmptyState glyph="🏰" text="No venues linked" sub="Visit a Heroes' Veritas venue to establish a connection" />
          ) : (
            <View style={styles.venueList}>
              {(sources ?? []).map((s, i) => (
                <VenueRow key={s.source_id ?? i} source={s} />
              ))}
            </View>
          )}
        </View>

        {/* Identity details */}
        <View style={styles.section}>
          <CodexDivider label="IDENTITY" color={Colors.bronzeLight} margin={0} />
          <View style={styles.identityGrid}>
            <IdentityField label="ROOT ID" value={hero.root_id} mono />
            <IdentityField label="ACCOUNT TYPE" value={hero.account_type?.toUpperCase() ?? '—'} />
            <IdentityField label="ENROLLED" value={formatDate(hero.created_at)} />
            <IdentityField label="HIGHEST DIFFICULTY" value={progression.highest_difficulty?.toUpperCase() ?? '—'} />
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function TitleRow({ title }: { title: HeroTitle }) {
  const color = RARITY_COLORS[title.rarity] ?? Colors.bronzeLight;
  return (
    <View style={styles.titleRow}>
      <View style={[styles.titleAccent, { backgroundColor: color }]} />
      <View style={styles.titleContent}>
        <Text style={[styles.titleName, { color }]}>{title.title_name}</Text>
        {title.earned_at ? (
          <Text style={styles.titleDate}>Earned {formatDate(title.earned_at)}</Text>
        ) : null}
      </View>
      <Text style={[styles.rarityLabel, { color }]}>{title.rarity.toUpperCase()}</Text>
    </View>
  );
}

function LootRow({ item }: { item: LootItem }) {
  const color = RARITY_COLORS[item.rarity] ?? Colors.bronzeLight;
  return (
    <View style={styles.lootRow}>
      <View style={[styles.lootIconWrap, { borderColor: color + '40', backgroundColor: color + '10' }]}>
        <Text style={[styles.lootIcon, { color }]}>⚔</Text>
      </View>
      <View style={styles.lootContent}>
        <Text style={styles.lootName}>{item.display_name}</Text>
        <Text style={styles.lootCategory}>{item.category?.replace(/_/g, ' ').toUpperCase()}</Text>
      </View>
      <Text style={[styles.rarityLabel, { color }]}>{item.rarity.toUpperCase()}</Text>
    </View>
  );
}

function VenueRow({ source }: { source: SourceLink }) {
  return (
    <View style={styles.venueRow}>
      <View style={[styles.venueDot, { backgroundColor: source.is_active ? Colors.gold : Colors.textDim }]} />
      <View style={styles.venueContent}>
        <Text style={styles.venueName}>{source.source_name}</Text>
        <Text style={styles.venueDate}>Linked {formatDate(source.linked_at)}</Text>
      </View>
      <Text style={[styles.venueStatus, { color: source.is_active ? Colors.gold : Colors.textDim }]}>
        {source.is_active ? 'ACTIVE' : 'INACTIVE'}
      </Text>
    </View>
  );
}

function IdentityField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View style={styles.identityField}>
      <Text style={styles.identityLabel}>{label}</Text>
      <Text style={[styles.identityValue, mono && styles.identityMono]} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function EmptyState({ glyph, text, sub }: { glyph: string; text: string; sub: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyGlyph}>{glyph}</Text>
      <Text style={styles.emptyText}>{text}</Text>
      <Text style={styles.emptySub}>{sub}</Text>
    </View>
  );
}

function formatDate(ts: string): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return '—'; }
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll:    { paddingHorizontal: Spacing[6], gap: Spacing[6] },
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
  heroName: {
    fontFamily: Typography.family.serif,
    fontSize:   Typography.size.xl,
    color:      Colors.textPrimary,
    letterSpacing: 0.5,
  },
  alignBadge: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing[1.5],
    paddingHorizontal: Spacing[3], paddingVertical: Spacing[1],
    borderRadius: Radii.full, borderWidth: 1,
  },
  alignDot:  { width: 5, height: 5, borderRadius: 2.5 },
  alignText: { fontSize: 9, letterSpacing: 1.5, fontWeight: '600' },

  // ── Wristband ──
  wristbandCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing[4], overflow: 'hidden',
  },
  wristbandActive: { borderColor: Colors.goldDim },
  wristbandLeft:   { flexDirection: 'row', alignItems: 'center', gap: Spacing[3] },
  wristbandGlyph:  { fontSize: 22 },
  wristbandLabel:  { fontSize: 9, letterSpacing: 1.5, color: Colors.textDim, fontWeight: '600' },
  wristbandStatus: { fontSize: 12, letterSpacing: 0.5, marginTop: 2 },
  wristbandCheck:  { fontSize: 16, color: Colors.gold },

  // ── Sections ──
  section: { gap: Spacing[4] },

  // ── Titles ──
  titleList: { gap: Spacing[2] },
  titleRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing[4], gap: Spacing[3], overflow: 'hidden',
  },
  titleAccent:  { width: 3, height: '100%', borderRadius: 2 },
  titleContent: { flex: 1, gap: 2 },
  titleName:    { fontFamily: Typography.family.serif, fontSize: Typography.size.base, letterSpacing: 0.3 },
  titleDate:    { fontSize: 10, color: Colors.textDim, letterSpacing: 0.3 },
  rarityLabel:  { fontSize: 8, letterSpacing: 1.5, fontWeight: '600' },

  // ── Fate markers ──
  markerWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2] },
  markerChip: {
    paddingHorizontal: Spacing[3], paddingVertical: Spacing[1.5],
    borderRadius: Radii.sm, borderWidth: 1,
    borderColor: Colors.sapphire + '50', backgroundColor: Colors.sapphire + '10',
  },
  markerText: { fontSize: 9, letterSpacing: 1.5, color: Colors.sapphireBright, fontWeight: '600' },

  // ── Loot ──
  lootList: { gap: Spacing[2] },
  lootRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing[4], gap: Spacing[3],
  },
  lootIconWrap: {
    width: 36, height: 36, borderRadius: Radii.base,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  lootIcon:     { fontSize: 14 },
  lootContent:  { flex: 1, gap: 2 },
  lootName:     { fontSize: Typography.size.base, color: Colors.textPrimary, letterSpacing: 0.3 },
  lootCategory: { fontSize: 9, letterSpacing: 1.5, color: Colors.textDim },

  // ── Venues ──
  venueList: { gap: Spacing[2] },
  venueRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing[4], gap: Spacing[3],
  },
  venueDot:    { width: 8, height: 8, borderRadius: 4 },
  venueContent:{ flex: 1, gap: 2 },
  venueName:   { fontSize: Typography.size.base, color: Colors.textPrimary, letterSpacing: 0.3 },
  venueDate:   { fontSize: 10, color: Colors.textDim, letterSpacing: 0.3 },
  venueStatus: { fontSize: 8, letterSpacing: 1.5, fontWeight: '600' },

  // ── Identity grid ──
  identityGrid: { gap: Spacing[3] },
  identityField:{ gap: 2 },
  identityLabel:{ fontSize: 8, letterSpacing: 1.5, color: Colors.textDim, fontWeight: '600' },
  identityValue:{ fontSize: 13, color: Colors.textPrimary, letterSpacing: 0.3 },
  identityMono: { fontFamily: 'monospace', fontSize: 11, color: Colors.textSecondary },

  // ── Empty states ──
  emptyState: { alignItems: 'center', paddingVertical: Spacing[8], gap: Spacing[2] },
  emptyGlyph: { fontSize: 24, color: Colors.textDim, opacity: 0.4 },
  emptyText:  { fontSize: 13, color: Colors.textDim, letterSpacing: 0.5 },
  emptySub:   { fontSize: 11, color: Colors.textDim, opacity: 0.6, textAlign: 'center', maxWidth: 260, lineHeight: 16 },
});
