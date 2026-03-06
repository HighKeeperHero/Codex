import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing } from '@/constants/theme';
import { HomeScreen }        from '@/screens/home/HomeScreen';
import { QuestsScreen }      from '@/screens/quests/QuestsScreen';
import { LeaderboardScreen } from '@/screens/leaderboard/LeaderboardScreen';
import { ProfileScreen }     from '@/screens/profile/ProfileScreen';

export type TabParamList = {
  Home:        undefined;
  Quests:      undefined;
  Leaderboard: undefined;
  Profile:     undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

// Codex tab icons — SVG-style unicode symbols
const TAB_ICONS: Record<string, { active: string; inactive: string }> = {
  Home:        { active: '⊕', inactive: '○' },
  Quests:      { active: '◈', inactive: '◇' },
  Leaderboard: { active: '✦', inactive: '✧' },
  Profile:     { active: '◉', inactive: '◎' },
};

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons = TAB_ICONS[name] ?? { active: '·', inactive: '·' };
  return (
    <View style={styles.iconWrap}>
      <Text style={[styles.iconGlyph, focused && styles.iconGlyphActive]}>
        {focused ? icons.active : icons.inactive}
      </Text>
      {focused && <View style={styles.iconDot} />}
    </View>
  );
}

export function TabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
        tabBarLabel: ({ focused }) => (
          <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
            {route.name.toUpperCase()}
          </Text>
        ),
        tabBarStyle: [
          styles.tabBar,
          { paddingBottom: Math.max(insets.bottom, 8) },
        ],
        tabBarItemStyle: styles.tabItem,
        tabBarBackground: () => (
          <View style={styles.tabBarBg} />
        ),
      })}
    >
      <Tab.Screen name="Home"        component={HomeScreen} />
      <Tab.Screen name="Quests"      component={QuestsScreen} />
      <Tab.Screen name="Leaderboard" component={LeaderboardScreen} />
      <Tab.Screen name="Profile"     component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position:        'absolute',
    borderTopWidth:  1,
    borderTopColor:  Colors.border,
    backgroundColor: 'transparent',
    elevation:       0,
    height:          Platform.OS === 'ios' ? 84 : 68,
    paddingTop:      Spacing[2],
  },
  tabBarBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.surface,
    borderTopWidth:  1,
    borderTopColor:  Colors.border,
    // Subtle top highlight line
    shadowColor:     Colors.gold,
    shadowOffset:    { width: 0, height: -1 },
    shadowOpacity:   0.08,
    shadowRadius:    4,
  },
  tabItem: {
    paddingVertical: Spacing[1],
  },
  iconWrap: {
    alignItems:     'center',
    justifyContent: 'center',
    width:          32,
    height:         28,
  },
  iconGlyph: {
    fontSize:   18,
    color:      Colors.textDim,
    lineHeight: 22,
  },
  iconGlyphActive: {
    color: Colors.gold,
  },
  iconDot: {
    position:        'absolute',
    bottom:          -4,
    width:           3,
    height:          3,
    borderRadius:    1.5,
    backgroundColor: Colors.gold,
  },
  tabLabel: {
    fontSize:      9,
    letterSpacing: 1.5,
    color:         Colors.textDim,
    fontWeight:    '500',
    marginTop:     2,
  },
  tabLabelActive: {
    color: Colors.gold,
  },
});
