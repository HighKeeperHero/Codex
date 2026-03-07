import { type Hero, type Progression } from '@/api/pik';

export type QuestStatus = 'completed' | 'active' | 'available' | 'locked';
export type QuestRarity = 'common' | 'honored' | 'rare' | 'epic' | 'legendary';

export interface Quest {
  quest_id:       string;
  title:          string;
  lore:           string;
  objective:      string;
  xp_reward:      number;
  status:         QuestStatus;
  progress:       number;   // 0–1
  progress_label: string;
  rarity:         QuestRarity;
  category:       'progression' | 'mastery' | 'legacy' | 'alignment';
}

/** Generate a hero's quest list from their live PIK progression data */
export function generateQuests(hero: Hero): Quest[] {
  const prog = hero.progression;
  const quests: Quest[] = [];

  // ── Progression quests ───────────────────────────────────────
  quests.push(firstSession(prog));
  quests.push(tenSessions(prog));
  quests.push(twentySessions(prog));
  quests.push(reachLevel5(prog));
  quests.push(reachLevel10(prog));
  quests.push(earnXP(prog, 1000));
  quests.push(earnXP(prog, 5000));
  quests.push(earnXP(prog, 10000));

  // ── Mastery quests ───────────────────────────────────────────
  quests.push(completeDifficulty(prog, 'hard'));
  quests.push(earnTitle(hero));

  // ── Legacy quests ────────────────────────────────────────────
  quests.push(linkVenue(hero));
  quests.push(activateWristband(hero));

  // Sort: active first, then available, then completed, then locked
  const order: QuestStatus[] = ['active', 'available', 'completed', 'locked'];
  return quests.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
}

// ── Quest definitions ─────────────────────────────────────────

function firstSession(prog: Progression): Quest {
  const done = prog.sessions_completed >= 1;
  return {
    quest_id:       'first_session',
    title:          'The First Trial',
    lore:           'Every legend begins with a single step into the darkness.',
    objective:      'Complete your first session',
    xp_reward:      100,
    status:         done ? 'completed' : 'active',
    progress:       done ? 1 : 0,
    progress_label: `${Math.min(prog.sessions_completed, 1)} / 1 sessions`,
    rarity:         'common',
    category:       'progression',
  };
}

function tenSessions(prog: Progression): Quest {
  const n    = prog.sessions_completed;
  const done = n >= 10;
  const status: QuestStatus = done ? 'completed' : n >= 1 ? 'active' : 'locked';
  return {
    quest_id:       'ten_sessions',
    title:          'Seasoned Blade',
    lore:           'Ten trials. Ten chances to prove the worth of your Fate.',
    objective:      'Complete 10 sessions',
    xp_reward:      500,
    status,
    progress:       Math.min(n / 10, 1),
    progress_label: `${Math.min(n, 10)} / 10 sessions`,
    rarity:         'honored',
    category:       'progression',
  };
}

function twentySessions(prog: Progression): Quest {
  const n    = prog.sessions_completed;
  const done = n >= 20;
  const status: QuestStatus = done ? 'completed' : n >= 10 ? 'active' : 'locked';
  return {
    quest_id:       'twenty_sessions',
    title:          'Veteran of the Veil',
    lore:           'Twenty descents into the dark. You are no longer a novice.',
    objective:      'Complete 20 sessions',
    xp_reward:      1000,
    status,
    progress:       Math.min(n / 20, 1),
    progress_label: `${Math.min(n, 20)} / 20 sessions`,
    rarity:         'rare',
    category:       'progression',
  };
}

function reachLevel5(prog: Progression): Quest {
  const done = prog.fate_level >= 5;
  const status: QuestStatus = done ? 'completed' : prog.fate_level >= 1 ? 'active' : 'locked';
  return {
    quest_id:       'reach_level_5',
    title:          'Awakened Fate',
    lore:           'The Kernel stirs. Your true potential begins to surface.',
    objective:      'Reach Fate Level 5',
    xp_reward:      300,
    status,
    progress:       Math.min(prog.fate_level / 5, 1),
    progress_label: `Level ${prog.fate_level} / 5`,
    rarity:         'common',
    category:       'progression',
  };
}

function reachLevel10(prog: Progression): Quest {
  const done = prog.fate_level >= 10;
  const status: QuestStatus = done ? 'completed' : prog.fate_level >= 5 ? 'active' : 'locked';
  return {
    quest_id:       'reach_level_10',
    title:          'Forged in the Archive',
    lore:           'Ten levels of consequence. The Archive takes notice.',
    objective:      'Reach Fate Level 10',
    xp_reward:      1500,
    status,
    progress:       Math.min(prog.fate_level / 10, 1),
    progress_label: `Level ${prog.fate_level} / 10`,
    rarity:         'epic',
    category:       'progression',
  };
}

function earnXP(prog: Progression, target: number): Quest {
  const done   = prog.total_xp >= target;
  const prevTarget = target === 1000 ? 0 : target === 5000 ? 1000 : 5000;
  const status: QuestStatus = done ? 'completed' : prog.total_xp >= prevTarget ? 'active' : 'locked';
  const rarityMap: Record<number, QuestRarity> = { 1000: 'common', 5000: 'honored', 10000: 'rare' };
  const titleMap: Record<number, string> = {
    1000:  'First Echoes',
    5000:  'The Weight of Fate',
    10000: 'Marked by Consequence',
  };
  const loreMap: Record<number, string> = {
    1000:  'The Kernel records your earliest struggles.',
    5000:  'Five thousand marks of consequence. The veil thins around you.',
    10000: 'Ten thousand. Your name begins to carry weight in the Archive.',
  };
  return {
    quest_id:       `earn_xp_${target}`,
    title:          titleMap[target] ?? `Earn ${target} XP`,
    lore:           loreMap[target] ?? '',
    objective:      `Accumulate ${target.toLocaleString()} Fate XP`,
    xp_reward:      Math.round(target * 0.1),
    status,
    progress:       Math.min(prog.total_xp / target, 1),
    progress_label: `${Math.min(prog.total_xp, target).toLocaleString()} / ${target.toLocaleString()} XP`,
    rarity:         rarityMap[target] ?? 'common',
    category:       'progression',
  };
}

function completeDifficulty(prog: Progression, difficulty: string): Quest {
  const difficulties = ['easy', 'normal', 'hard', 'extreme'];
  const achieved = difficulties.indexOf(prog.highest_difficulty ?? 'normal');
  const target   = difficulties.indexOf(difficulty);
  const done     = achieved >= target;
  return {
    quest_id:       `difficulty_${difficulty}`,
    title:          'Trial by Darkness',
    lore:           'The hardest paths reveal the truest selves.',
    objective:      `Complete a session on ${difficulty.toUpperCase()} difficulty`,
    xp_reward:      750,
    status:         done ? 'completed' : prog.sessions_completed > 0 ? 'available' : 'locked',
    progress:       done ? 1 : 0,
    progress_label: done ? 'Completed' : `Highest: ${(prog.highest_difficulty ?? 'none').toUpperCase()}`,
    rarity:         'rare',
    category:       'mastery',
  };
}

function earnTitle(hero: Hero): Quest {
  const done = (hero.titles ?? []).length >= 1;
  return {
    quest_id:       'earn_title',
    title:          'Named by the Archive',
    lore:           'A title is not given — it is recognized. The Archive sees what you have done.',
    objective:      'Earn your first title',
    xp_reward:      200,
    status:         done ? 'completed' : 'available',
    progress:       done ? 1 : 0,
    progress_label: done ? `${hero.titles!.length} title${hero.titles!.length !== 1 ? 's' : ''} earned` : '0 / 1',
    rarity:         'honored',
    category:       'mastery',
  };
}

function linkVenue(hero: Hero): Quest {
  const done = (hero.sources ?? []).some(s => s.is_active);
  return {
    quest_id:       'link_venue',
    title:          'The First Gate',
    lore:           'The Codex must be bound to a place. Find a Heroes\' Veritas venue and let the Archive recognize you.',
    objective:      'Link to a Heroes\' Veritas venue',
    xp_reward:      150,
    status:         done ? 'completed' : 'available',
    progress:       done ? 1 : 0,
    progress_label: done ? `${hero.sources!.filter(s => s.is_active).length} venue linked` : 'No venues',
    rarity:         'common',
    category:       'legacy',
  };
}

function activateWristband(hero: Hero): Quest {
  const done = hero.wearable?.status === 'active';
  return {
    quest_id:       'activate_wristband',
    title:          'The Living Bond',
    lore:           'The wristband is not an accessory. It is a covenant between your Fate and the physical world.',
    objective:      'Activate your Fate Wristband',
    xp_reward:      250,
    status:         done ? 'completed' : 'available',
    progress:       done ? 1 : 0,
    progress_label: done ? 'Wristband active' : 'No wristband',
    rarity:         'honored',
    category:       'legacy',
  };
}
