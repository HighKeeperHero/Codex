// ═══════════════════════════════════════════════════════
//   CODEX — PIK API Client
//   Base: https://pik-prd-production.up.railway.app
// ═══════════════════════════════════════════════════════

const PIK_BASE = 'https://pik-prd-production.up.railway.app';
const TIMEOUT_MS = 8000;

// ── Types ────────────────────────────────────────────────────────────────────

export type Alignment = 'Order' | 'Veil' | 'Wild';

export type Rarity = 'common' | 'honored' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface Progression {
  fate_level:          number;
  total_xp:            number;
  xp_to_next_level:    number;
  sessions_completed:  number;
  best_completion_time_secs: number | null;
  highest_difficulty:  string;
}

export interface HeroTitle {
  title_id:    string;
  title_name:  string;
  earned_at:   string;
  rarity:      Rarity;
}

export interface LootItem {
  item_id:      string;
  display_name: string;
  category:     string;
  rarity:       Rarity;
  description:  string;
  earned_at:    string;
}

export interface SourceLink {
  source_id:   string;
  source_name: string;
  linked_at:   string;
  is_active:   boolean;
}

export interface WearableStatus {
  wearable_id: string;
  status:      'active' | 'expired' | 'revoked';
  issued_at:   string;
  expires_at:  string | null;
}

export interface ActivityEvent {
  event_id:    string;
  event_type:  string;
  payload:     Record<string, unknown>;
  changes:     Record<string, unknown>;
  ts:          string;
  source_id:   string | null;
}

export interface Hero {
  root_id:      string;
  display_name: string;
  persona:      string;
  alignment:    Alignment;
  account_type: string;
  created_at:   string;
  progression:  Progression;
  titles:       HeroTitle[];
  loot:         LootItem[];
  sources:      SourceLink[];
  wearable:     WearableStatus | null;
  recent_events: ActivityEvent[];
}

export interface LeaderboardEntry {
  rank:         number;
  root_id:      string;
  display_name: string;
  persona:      string;
  alignment:    Alignment;
  value:        number;
  fate_level:   number;
}

export interface Quest {
  quest_id:        string;
  title:           string;
  description:     string;
  lore:            string;
  difficulty:      string;
  xp_reward:       number;
  status:          'available' | 'active' | 'completed' | 'locked';
  progress:        number;   // 0–100
  progress_label:  string;
  rarity:          Rarity;
  expires_at:      string | null;
}

export interface LiveSession {
  session_id:   string;
  root_id:      string;
  hero_name:    string;
  fate_level:   number;
  source_id:    string;
  zone:         string | null;
  duration_sec: number;
}

// ── Fetch helper ─────────────────────────────────────────────────────────────

async function pikFetch<T>(path: string, opts?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const resp = await fetch(`${PIK_BASE}${path}`, {
      ...opts,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(opts?.headers ?? {}),
      },
    });

    clearTimeout(timer);

    if (!resp.ok) {
      throw new Error(`PIK API ${resp.status}: ${path}`);
    }

    const json = await resp.json();
    return (json.data ?? json) as T;
  } catch (err) {
    clearTimeout(timer);
    // Tag CORS errors so callers can detect them
    if (err instanceof TypeError && (err.message.includes('fetch') || err.message.includes('Network'))) {
      const corsErr = new Error('CORS_OR_OFFLINE');
      (corsErr as any).isCors = true;
      throw corsErr;
    }
    throw err;
  }
}

// ── API Methods ───────────────────────────────────────────────────────────────

/** Fetch all heroes — used on login/hero selection */
export async function fetchHeroes(): Promise<Hero[]> {
  return pikFetch<Hero[]>('/api/users');
}

/** Fetch a single hero's full profile */
export async function fetchHero(rootId: string): Promise<Hero> {
  return pikFetch<Hero>(`/api/users/${rootId}`);
}

/** Fetch leaderboard */
export async function fetchLeaderboard(
  board: 'xp' | 'level' | 'sessions' = 'xp',
  limit = 20
): Promise<LeaderboardEntry[]> {
  return pikFetch<LeaderboardEntry[]>(`/api/leaderboard?board=${board}&limit=${limit}`);
}

/** Fetch live sessions */
export async function fetchLiveSessions(): Promise<LiveSession[]> {
  return pikFetch<LiveSession[]>('/api/sessions/live');
}

/** Fetch quests for a hero */
export async function fetchQuests(rootId: string): Promise<Quest[]> {
  return pikFetch<Quest[]>(`/api/users/${rootId}/quests`);
}

/** Accept a quest */
export async function acceptQuest(rootId: string, questId: string): Promise<void> {
  await pikFetch(`/api/users/${rootId}/quests/${questId}/accept`, {
    method: 'POST',
  });
}

/** Health check */
export async function healthCheck(): Promise<boolean> {
  try {
    await pikFetch('/api/health');
    return true;
  } catch {
    return false;
  }
}

// ── XP helpers ────────────────────────────────────────────────────────────────

/** XP needed per level — simple formula until backend exposes level table */
export function xpForLevel(level: number): number {
  return level * 500;
}

/** Progress 0–1 within current level */
export function xpProgress(prog: Progression): number {
  const needed = xpForLevel(prog.fate_level);
  const prev   = xpForLevel(prog.fate_level - 1);
  const inLevel = prog.total_xp - prev;
  return Math.min(1, Math.max(0, inLevel / (needed - prev)));
}

/** XP remaining to next level */
export function xpToNext(prog: Progression): number {
  return Math.max(0, xpForLevel(prog.fate_level) - prog.total_xp);
}

// ── Mock fallback — activates when API is unreachable ────────────────────────

export const MOCK_HEROES: Hero[] = [
  {
    root_id:      'mock-001',
    display_name: 'Aethon Brightforge',
    persona:      'Aethon',
    alignment:    'Order',
    account_type: 'registered',
    created_at:   '2025-01-01T00:00:00Z',
    progression: {
      fate_level:          7,
      total_xp:            3200,
      xp_to_next_level:    300,
      sessions_completed:  14,
      best_completion_time_secs: 2847,
      highest_difficulty:  'hard',
    },
    titles: [
      { title_id: 'iron_vow', title_name: 'Iron-Vowed', earned_at: '2025-01-10T00:00:00Z', rarity: 'rare' },
      { title_id: 'ember_watch', title_name: 'Hero of the Emberwatch', earned_at: '2025-02-01T00:00:00Z', rarity: 'epic' },
    ],
    loot: [
      { item_id: 'blade_001', display_name: 'Ashen Blade', category: 'weapon_skin', rarity: 'epic', description: 'Forged from the embers of the first forge.', earned_at: '2025-01-15T00:00:00Z' },
    ],
    sources: [
      { source_id: 'hv-001', source_name: "Heroes' Veritas", linked_at: '2025-01-01T00:00:00Z', is_active: true },
    ],
    wearable: {
      wearable_id: 'wb-001',
      status:      'active',
      issued_at:   '2025-03-01T00:00:00Z',
      expires_at:  null,
    },
    recent_events: [
      { event_id: 'e1', event_type: 'progression.xp_granted', payload: { xp: 150 }, changes: {}, ts: '2025-03-05T10:00:00Z', source_id: 'hv-001' },
      { event_id: 'e2', event_type: 'progression.session_completed', payload: { difficulty: 'hard', nodes_completed: 6 }, changes: {}, ts: '2025-03-04T18:30:00Z', source_id: 'hv-001' },
      { event_id: 'e3', event_type: 'loot.cache_opened', payload: { reward_name: 'Ashen Blade', reward_rarity: 'epic' }, changes: {}, ts: '2025-03-04T18:35:00Z', source_id: 'hv-001' },
    ],
  },
];
