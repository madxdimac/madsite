// Map tags and topics to Dracula token names (used as CSS class suffixes, e.g. `c-purple`).
export type TokenColor = 'purple' | 'pink' | 'cyan' | 'green' | 'orange' | 'yellow' | 'muted';

const TAG_COLORS: Record<string, TokenColor> = {
  ml: 'purple',
  sql: 'cyan',
  forecasting: 'orange',
  experimentation: 'green',
  career: 'yellow',
  dnd: 'pink',
  gamedev: 'cyan',
  release: 'green',
};

export const tagColor = (tag: string): TokenColor => TAG_COLORS[tag] ?? 'muted';

const TOPICS = {
  dnd: { label: 'dnd', icon: 'tabler:dice-5', color: 'pink' },
  gamedev: { label: 'gamedev', icon: 'tabler:code', color: 'cyan' },
  other: { label: 'other', icon: 'tabler:hash', color: 'muted' },
} as const satisfies Record<string, { label: string; icon: string; color: TokenColor }>;

export type Topic = keyof typeof TOPICS;
export const topicMeta = (topic: Topic) => TOPICS[topic];
export const topics = Object.keys(TOPICS) as Topic[];
