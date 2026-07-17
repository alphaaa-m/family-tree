import { Edge, Node, Position } from '@xyflow/react';
import dagre from 'dagre';
import { FamilyMember } from '../types';

const NODE_WIDTH = 180;
const NODE_HEIGHT = 80;

const layoutCache = new Map<string, { nodes: Node[]; edges: Edge[] }>();

function buildLayoutKey(members: FamilyMember[]): string {
  return members
    .map((member) => `${member.id}:${member.fatherId ?? ''}:${member.sons.join(',')}`)
    .join('|');
}

/**
 * Generates a dagre-based top-down layout for the family tree.
 * Accepts a Map for O(1) lookups; the children index drives edge creation
 * without iterating the full member list.
 */
export const generateTreeLayout = (
  members: FamilyMember[],
  membersMap?: Map<string, FamilyMember>,
): { nodes: Node[]; edges: Edge[] } => {
  const cacheKey = buildLayoutKey(members);
  const cached = layoutCache.get(cacheKey);
  if (cached) return cached;

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: 'TB',
    nodesep: 32,
    ranksep: 72,
    marginx: 20,
    marginy: 20,
  });

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  for (const member of members) {
    nodes.push({
      id: member.id,
      type: 'memberNode',
      data: { member },
      position: { x: 0, y: 0 },
    });
    dagreGraph.setNode(member.id, { width: NODE_WIDTH, height: NODE_HEIGHT });

    if (member.fatherId && (!membersMap || membersMap.has(member.fatherId))) {
      edges.push({
        id: `e-${member.fatherId}-${member.id}`,
        source: member.fatherId,
        target: member.id,
        type: 'step',
        animated: false,
        style: { stroke: 'var(--color-heritage-gold)', strokeWidth: 1.5 },
      });
      dagreGraph.setEdge(member.fatherId, member.id);
    }
  }

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const pos = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
    };
  });

  const layout = { nodes: layoutedNodes, edges };
  layoutCache.set(cacheKey, layout);
  return layout;
};
