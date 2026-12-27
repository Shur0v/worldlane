export interface Author {
  id: string;
  name: string;
  slug: string;
  role: string;
  avatar: string;
  bio: string;
}

export const AUTHORS: Record<string, Author> = {
  'icona-editorial': {
    id: 'icona-editorial',
    name: 'WORLDLANE Editorial',
    slug: 'icona-editorial',
    role: 'Editorial Staff',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    bio: 'The collective voice of WORLDLANE Magazine, curated by writers, curators, and fashion historians across Dhaka, London, and New York.',
  },
  'ari-stark': {
    id: 'ari-stark',
    name: 'Ari Stark',
    slug: 'ari-stark',
    role: 'International Fashion Editor',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    bio: 'Covering global fashion weeks, luxury design ateliers, and cross-cultural style phenomena.',
  },
  'noshin-rahman': {
    id: 'noshin-rahman',
    name: 'Noshin Rahman',
    slug: 'noshin-rahman',
    role: 'Culture & Arts Critic',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    bio: 'Investigating heritage textiles, Bengal modernism, and South Asian contemporary art exhibitions.',
  },
  'tariq-hasan': {
    id: 'tariq-hasan',
    name: 'Tariq Hasan',
    slug: 'tariq-hasan',
    role: 'Senior Features Writer',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    bio: 'Writing on architectural heritage, design philosophy, and urban landscapes in South Asia.',
  },
};
