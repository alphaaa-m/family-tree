'use client';

import React, { useEffect, useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Controls,
  MiniMap,
  Background,
  Panel,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  Node,
  Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useFamilyStore } from '@/store/useFamilyStore';
import { generateTreeLayout } from '@/utils/treeLayout';
import MemberNode from '@/components/MemberNode';
import { MemberDetailsPanel } from '@/components/MemberDetailsPanel';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

const nodeTypes = { memberNode: MemberNode };

export default function TreePage() {
  const members = useFamilyStore((s) => s.members);
  const membersMap = useFamilyStore((s) => s.membersMap);
  const fetchMembers = useFamilyStore((s) => s.fetchMembers);
  const isLoading = useFamilyStore((s) => s.isLoading);
  const searchQuery = useFamilyStore((s) => s.searchQuery);
  const setSearchQuery = useFamilyStore((s) => s.setSearchQuery);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Memoize the layout — only recalculates when members change (not on search)
  const layout = useMemo(() => {
    if (members.length === 0) return null;
    return generateTreeLayout(members, membersMap);
  }, [members, membersMap]);

  // Apply layout to React Flow state once it changes
  useEffect(() => {
    if (!layout) return;
    setNodes(layout.nodes);
    setEdges(layout.edges);
  }, [layout, setNodes, setEdges]);

  // Search highlight — only tweaks opacity, never triggers re-layout
  useEffect(() => {
    if (!layout) return;
    if (!searchQuery) {
      setNodes(layout.nodes);
      return;
    }
    const lowerQuery = searchQuery.toLowerCase();
    setNodes(
      layout.nodes.map((node) => {
        const member = node.data.member as { name: string; branch?: string };
        const isMatch =
          member.name.toLowerCase().includes(lowerQuery) ||
          (member.branch && member.branch.toLowerCase().includes(lowerQuery));
        return {
          ...node,
          style: {
            ...node.style,
            opacity: isMatch ? 1 : 0.2,
            transition: 'opacity 0.25s ease',
          },
        };
      }),
    );
  }, [searchQuery, layout, setNodes]);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value),
    [setSearchQuery],
  );

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
          <p className="text-sm text-muted-foreground font-serif">
            Loading family tree…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] bg-background overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.05}
        maxZoom={1.5}
        className="react-flow-custom absolute inset-0"
        // Defer expensive edge rendering on pan/zoom
        elevateEdgesOnSelect
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} />
        <Controls className="bg-card border shadow-sm" />
        <MiniMap
          nodeColor={(n) => {
            const member = n.data?.member as { generation?: number } | undefined;
            if (member?.generation === 1) return 'var(--color-heritage-gold)';
            return 'var(--color-heritage-green)';
          }}
          maskColor="rgba(248, 245, 237, 0.7)"
          className="bg-card border shadow-sm"
        />

        <Panel position="top-left" className="w-full max-w-sm m-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or branch…"
              className="pl-9 bg-card shadow-sm border-primary/20 focus-visible:ring-primary"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
        </Panel>
      </ReactFlow>

      <MemberDetailsPanel />
    </div>
  );
}
