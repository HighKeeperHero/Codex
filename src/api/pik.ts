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
  sessions:     number;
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

// ── Title registry — maps PIK string IDs to display names ────────────────────

const TITLE_REGISTRY: Record<string, string> = {
  iron_vow:          'Iron-Vowed',
  ember_watch:       'Hero of the Emberwatch',
  first_blood:       'First Blood',
  shadow_walker:     'Shadow Walker',
  veil_touched:      'Veil-Touched',
  wild_heart:        'Wild Heart',
  order_keeper:      'Keeper of Order',
  fate_seeker:       'Fate Seeker',
  node_breaker:      'Node Breaker',
  perfect_run:       'Perfect Run',
  speed_demon:       'Speed Demon',
  veteran:           'Veteran',
  legend:            'Living Legend',
};

function formatTitleId(id: string): string {
  return id.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

// ── Response mappers ─────────────────────────────────────────────────────────

/** Map a raw /api/users list row → Hero summary */
function mapListRow(r: any): Hero {
  return {
    root_id:      r.root_id,
    display_name: r.hero_name   ?? r.display_name ?? 'Unknown Hero',
    persona:      r.persona_id  ?? '',
    alignment:    r.fate_alignment ?? r.alignment ?? 'Order',
    account_type: r.status      ?? 'registered',
    created_at:   r.created_at  ?? '',
    progression: {
      fate_level:               r.fate_level               ?? 1,
      total_xp:                 r.fate_xp                  ?? 0,
      xp_to_next_level:         r.xp_needed_for_next       ?? 500,
      sessions_completed:       r.total_sessions           ?? 0,
      best_completion_time_secs: null,
      highest_difficulty:       'normal',
    },
    titles:        [],
    loot:          [],
    sources:       [],
    wearable:      null,
    recent_events: [],
  };
}

/** Map a raw /api/users/:id response → full Hero */
function mapFullUser(r: any): Hero {
  const identity   = r.identity   ?? r;
  const persona    = r.persona    ?? {};
  const prog       = r.progression ?? {};
  const links      = r.source_links  ?? [];
  const events     = r.recent_events ?? [];

  return {
    root_id:      identity.root_id,
    display_name: persona.hero_name   ?? identity.display_name ?? 'Unknown Hero',
    persona:      persona.persona_id  ?? '',
    alignment:    persona.fate_alignment ?? identity.alignment ?? 'Order',
    account_type: identity.status     ?? 'registered',
    created_at:   identity.created_at ?? '',
    progression: {
      fate_level:               prog.fate_level               ?? 1,
      total_xp:                 prog.fate_xp                  ?? 0,
      xp_to_next_level:         prog.xp_needed_for_next       ?? 500,
      sessions_completed:       prog.total_sessions           ?? 0,
      best_completion_time_secs: prog.best_completion_time_secs ?? null,
      highest_difficulty:       prog.highest_difficulty       ?? 'normal',
    },
    titles: (prog.titles ?? []).map((t: any) => {
      if (typeof t === 'string') {
        return {
          title_id:   t,
          title_name: TITLE_REGISTRY[t] ?? formatTitleId(t),
          earned_at:  '',
          rarity:     'common' as Rarity,
        };
      }
      return {
        title_id:   t.title_id   ?? t,
        title_name: t.title_name ?? TITLE_REGISTRY[t.title_id] ?? formatTitleId(t.title_id),
        earned_at:  t.earned_at  ?? '',
        rarity:     (t.rarity    ?? 'common') as Rarity,
      };
    }),
    loot:    [],
    sources: links.map((l: any) => ({
      source_id:   l.source_id,
      source_name: l.source_name ?? l.source_id,
      linked_at:   l.granted_at  ?? l.linked_at ?? '',
      is_active:   l.status === 'active',
    })),
    wearable: null,
    recent_events: events.map((e: any) => ({
      event_id:   e.event_id   ?? e.id ?? String(Math.random()),
      event_type: e.event_type ?? e.type ?? 'unknown',
      payload:    typeof e.payload  === 'string' ? JSON.parse(e.payload  || '{}') : (e.payload  ?? {}),
      changes:    typeof e.changes  === 'string' ? JSON.parse(e.changes  || '{}') : (e.changes  ?? {}),
      ts:         e.occurred_at ?? e.ts ?? '',
      source_id:  e.source_id  ?? null,
    })),
  };
}

// ── API Methods ───────────────────────────────────────────────────────────────

/** Fetch all heroes — used on login/hero selection */
export async function fetchHeroes(): Promise<Hero[]> {
  const raw = await pikFetch<any[]>('/api/users');
  return raw.map(mapListRow);
}

/** Fetch a single hero's full profile */
export async function fetchHero(rootId: string): Promise<Hero> {
  const raw = await pikFetch<any>(`/api/users/${rootId}`);
  return mapFullUser(raw);
}

/** Fetch leaderboard — derived from heroes list, no extra API call needed */
export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const heroes = await fetchHeroes();
  return heroes
    .sort((a, b) => b.progression.total_xp - a.progression.total_xp)
    .map((h, i) => ({
      rank:         i + 1,
      root_id:      h.root_id,
      display_name: h.display_name,
      persona:      h.persona,
      alignment:    h.alignment,
      value:        h.progression.total_xp,
      fate_level:   h.progression.fate_level,
      sessions:     h.progression.sessions_completed,
    }));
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
