import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, StatusBar, Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radii, Shadows } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { fetchHeroes, MOCK_HEROES, type Hero } from '@/api/pik';

export function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();

  const [heroes,    setHeroes]    = useState<Hero[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [signing,   setSigning]   = useState<string | null>(null);
  const [error,     setError]     = useState<string | null>(null);
  const [useMock,   setUseMock]   = useState(false);

  const fadeAnim  = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;

  useEffect(() => {
    loadHeroes();
  }, []);

  useEffect(() => {
    if (!loading) {
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]).start();
    }
  }, [loading]);

  async function loadHeroes() {
    try {
      const data = await fetchHeroes();
      setHeroes(data);
      setUseMock(false);
    } catch (err: any) {
      // CORS on web or offline — use mock data
      setHeroes(MOCK_HEROES);
      setUseMock(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleSelect(hero: Hero) {
    if (signing) return;
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
    setSigning(hero.root_id);
    setError(null);
    try {
      await signIn(hero.root_id);
    } catch (e) {
      setError('Unable to enter the Codex. Please try again.');
      setSigning(null);
    }
  }

  const alignmentColor = (a: string) =>
    (Colors.alignment as Record<string, string>)[a] ?? Colors.bronzeLight;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator color={Colors.gold} size="large" />
        <Text style={styles.loadingText}>Consulting the Archive…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background gradient */}
      <LinearGradient
        colors={['#1A1208', Colors.background, Colors.background]}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Subtle texture overlay */}
      <View style={styles.noiseOverlay} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + Spacing[8], paddingBottom: insets.bottom + Spacing[6] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {/* Ornamental line */}
          <View style={styles.ornamentRow}>
            <View style={styles.ornamentLine} />
            <Text style={styles.ornamentGlyph}>◈</Text>
            <View style={styles.ornamentLine} />
          </View>

          <Text style={styles.appName}>CODEX</Text>
          <Text style={styles.appSub}>HEROES' VERITAS</Text>

          <View style={styles.ornamentRow}>
            <View style={styles.ornamentLine} />
            <Text style={styles.ornamentGlyph}>◈</Text>
            <View style={styles.ornamentLine} />
          </View>

          <Text style={styles.tagline}>
            The official record of your heroic journey
          </Text>
        </Animated.View>

        {/* Hero selection */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>IDENTIFY YOUR HERO</Text>
            {useMock && (
              <Text style={styles.mockBadge}>DEMO MODE</Text>
            )}
          </View>

          <View style={styles.heroList}>
            {heroes.map((hero) => (
              <TouchableOpacity
                key={hero.root_id}
                style={styles.heroCard}
                onPress={() => handleSelect(hero)}
                activeOpacity={0.75}
                disabled={!!signing}
              >
                {/* Left accent */}
                <View style={[styles.heroAccent, { backgroundColor: alignmentColor(hero.alignment) }]} />

                <View style={styles.heroCardContent}>
                  <View style={styles.heroCardTop}>
                    <View style={styles.heroCardLeft}>
                      {/* Name */}
                      <Text style={styles.heroName}>{hero.display_name}</Text>

                      {/* Alignment + level */}
                      <View style={styles.heroMeta}>
                        <View style={[styles.alignmentBadge, { borderColor: alignmentColor(hero.alignment) + '60', backgroundColor: alignmentColor(hero.alignment) + '15' }]}>
                          <Text style={[styles.alignmentText, { color: alignmentColor(hero.alignment) }]}>
                            {hero.alignment?.toUpperCase() ?? 'UNBOUND'}
                          </Text>
                        </View>
                        <Text style={styles.heroLevel}>
                          LVL {hero.progression?.fate_level ?? 1}
                        </Text>
                      </View>
                    </View>

                    {/* Arrow or spinner */}
                    <View style={styles.heroCardRight}>
                      {signing === hero.root_id ? (
                        <ActivityIndicator color={Colors.gold} size="small" />
                      ) : (
                        <Text style={styles.heroArrow}>›</Text>
                      )}
                    </View>
                  </View>

                  {/* Top title if any */}
                  {hero.titles?.length > 0 && (
                    <Text style={styles.heroTitle} numberOfLines={1}>
                      {hero.titles[hero.titles.length - 1].title_name}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Error */}
        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Your identity is bound to the PIK.{'\n'}
          Each session writes to the permanent record.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex:            1,
    backgroundColor: Colors.background,
    alignItems:      'center',
    justifyContent:  'center',
    gap:             Spacing[4],
  },
  loadingText: {
    color:         Colors.textDim,
    fontSize:      12,
    letterSpacing: Typography.tracking.wider,
  },
  noiseOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
  },
  scroll: {
    paddingHorizontal: Spacing[6],
    gap:               Spacing[8],
  },

  // ── Header ──
  header: {
    alignItems: 'center',
    gap:        Spacing[3],
  },
  ornamentRow: {
    flexDirection:  'row',
    alignItems:     'center',
    width:          '100%',
    gap:            Spacing[3],
  },
  ornamentLine: {
    flex:            1,
    height:          1,
    backgroundColor: Colors.bronzeDim,
  },
  ornamentGlyph: {
    color:    Colors.gold,
    fontSize: 12,
  },
  appName: {
    fontFamily:    Typography.family.serifBold,
    fontSize:      Typography.size['4xl'],
    color:         Colors.gold,
    letterSpacing: Typography.tracking.widest,
    textAlign:     'center',
  },
  appSub: {
    fontFamily:    Typography.family.serif,
    fontSize:      Typography.size.sm,
    color:         Colors.bronzeLight,
    letterSpacing: Typography.tracking.wider,
    textAlign:     'center',
  },
  tagline: {
    fontSize:      12,
    color:         Colors.textDim,
    textAlign:     'center',
    letterSpacing: 0.5,
    lineHeight:    18,
    marginTop:     Spacing[2],
  },

  // ── Hero List ──
  sectionHeader: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'space-between',
    marginBottom:    Spacing[3],
  },
  sectionLabel: {
    fontSize:      10,
    letterSpacing: Typography.tracking.widest,
    color:         Colors.textDim,
    fontWeight:    '600',
  },
  mockBadge: {
    fontSize:        9,
    letterSpacing:   1.5,
    color:           Colors.ember,
    borderWidth:     1,
    borderColor:     Colors.ember + '50',
    paddingHorizontal: Spacing[2],
    paddingVertical:   2,
    borderRadius:    Radii.sm,
  },
  heroList: {
    gap: Spacing[2],
  },
  heroCard: {
    flexDirection:   'row',
    backgroundColor: Colors.surface,
    borderRadius:    Radii.md,
    borderWidth:     1,
    borderColor:     Colors.border,
    overflow:        'hidden',
    ...Shadows.surface,
  },
  heroAccent: {
    width: 3,
  },
  heroCardContent: {
    flex:    1,
    padding: Spacing[4],
    gap:     Spacing[1],
  },
  heroCardTop: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  heroCardLeft: {
    flex: 1,
    gap:  Spacing[1.5],
  },
  heroCardRight: {
    width:  32,
    alignItems: 'center',
  },
  heroName: {
    fontFamily: Typography.family.serif,
    fontSize:   Typography.size.md,
    color:      Colors.textPrimary,
    letterSpacing: 0.3,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing[2],
  },
  alignmentBadge: {
    paddingHorizontal: Spacing[2],
    paddingVertical:   2,
    borderRadius:      Radii.sm,
    borderWidth:       1,
  },
  alignmentText: {
    fontSize:      9,
    letterSpacing: 1.5,
    fontWeight:    '600',
  },
  heroLevel: {
    fontSize:      10,
    color:         Colors.textDim,
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize:      11,
    color:         Colors.goldDim,
    letterSpacing: 0.5,
    fontStyle:     'italic',
  },
  heroArrow: {
    fontSize: 22,
    color:    Colors.gold,
    lineHeight: 26,
  },

  // ── Footer ──
  errorText: {
    fontSize:   12,
    color:      Colors.danger,
    textAlign:  'center',
    letterSpacing: 0.3,
  },
  footer: {
    fontSize:   11,
    color:      Colors.textDim,
    textAlign:  'center',
    letterSpacing: 0.3,
    lineHeight: 17,
    opacity:    0.7,
  },
});
