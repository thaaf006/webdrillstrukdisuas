import type { ModuleMeta } from '../types';

export const MODULES: ModuleMeta[] = [
  { id: 'm09', code: '09', shortTitle: 'Pengantar Graf' },
  { id: 'm10', code: '10', shortTitle: 'Tree (Pohon)' },
  { id: 'm11', code: '11', shortTitle: 'Heap & BST' },
  { id: 'm12', code: '12', shortTitle: 'BFS, DFS & MST' },
  { id: 'm13', code: '13', shortTitle: 'Dijkstra & Bellman-Ford' },
  { id: 'm14', code: '14', shortTitle: 'Aljabar Boolean' },
];

export const MODULE_BY_ID = Object.fromEntries(
  MODULES.map((m) => [m.id, m])
) as Record<ModuleMeta['id'], ModuleMeta>;
