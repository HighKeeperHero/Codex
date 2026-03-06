import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing } from '@/constants/theme';

function ComingSoonScreen({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.inner}>
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>{sub}</Text>
        <View style={styles.divider} />
        <Text style={styles.sprint}>Arriving in Sprint 2</Text>
      </View>
    </View>
  );
}

export function QuestsScreen() {
  return (
    <ComingSoonScreen
      icon="◈"
      title="Quest Board"
      sub="Your missions and challenges across all venues will appear here. Complete quests to earn Fate XP, titles, and relics."
    />
  );
}

export function LeaderboardScreen() {
  return (
    <ComingSoonScreen
      icon="✦"
      title="The Standing"
      sub="Rankings across the Heroes' Veritas community. See where your Fate places you among your peers."
    />
  );
}

export function ProfileScreen() {
  return (
    <ComingSoonScreen
      icon="◉"
      title="The Archive"
      sub="Your titles, relics, wristband status, and referral scroll. The full record of who you've become."
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: Colors.background,
  },
  inner: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing[8],
    gap:            Spacing[3],
  },
  iconWrap: {
    width:           64,
    height:          64,
    borderRadius:    32,
    borderWidth:     1,
    borderColor:     Colors.bronzeDim,
    backgroundColor: Colors.surface,
    alignItems:      'center',
    justifyContent:  'center',
    marginBottom:    Spacing[2],
  },
  icon: {
    fontSize: 24,
    color:    Colors.gold,
  },
  title: {
    fontFamily:    Typography.family.serifBold,
    fontSize:      Typography.size.xl,
    color:         Colors.textPrimary,
    letterSpacing: 0.5,
    textAlign:     'center',
  },
  sub: {
    fontSize:   13,
    color:      Colors.textDim,
    textAlign:  'center',
    lineHeight: 20,
    letterSpacing: 0.2,
    maxWidth:   280,
  },
  divider: {
    width:           40,
    height:          1,
    backgroundColor: Colors.bronzeDim,
    marginVertical:  Spacing[2],
  },
  sprint: {
    fontSize:      10,
    letterSpacing: Typography.tracking.wider,
    color:         Colors.goldDim,
    textAlign:     'center',
  },
});
