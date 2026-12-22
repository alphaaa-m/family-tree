'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Background, Controls, MiniMap, ReactFlow, useNodesInitialized, useReactFlow, useViewport } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowRight, ChevronRight, GitFork, Network, Search, TreeDeciduous, X } from 'lucide-react';
import { useFamilyStore } from '@/store/useFamilyStore';
import { generateTreeLayout } from '@/utils/treeLayout';
import MemberNode from '@/components/MemberNode';
import { MemberDetailsPanel } from '@/components/MemberDetailsPanel';
import type { FamilyMember } from '@/types';
import './tree.css';

const nodeTypes = { memberNode: MemberNode };

type TreeMode = 'branch' | 'full' | 'lineage';

function LocateMember({ target, line }: { target: string; line: Set<string> }) {
  const ready = useNodesInitialized();
  const { getNode, setCenter, fitView } = useReactFlow();

  const { x, y, zoom } = useViewport();
  const locate = useCallback(() => {
    const node = getNode(target);
    if (!node) return;
    const { width = 180, height = 80 } = node.measured ?? {};
    void setCenter(node.position.x + width / 2, node.position.y + height / 2, { zoom: 1 });
  }, [getNode, setCenter, target]);

  const fitLine = useCallback(() => {
    void fitView({ nodes: Array.from(line, id => ({ id })), padding: 0.35, maxZoom: 1 });
  }, [fitView, line]);

  useEffect(() => {
    if (ready && target) fitLine();
  }, [ready, target, fitLine]);

  const member = useFamilyStore(s => s.membersMap.get(target));
  const node = getNode(target);
  if (!member || !node) return null;
  return (<>
    {zoom < 0.35 && Array.from(line, id => {
      const ancestor = getNode(id);
      if (!ancestor || id === target) return null;
      return <span aria-hidden key={id} className="map-marker ancestor-marker" style={{
        left: x + (ancestor.position.x + 90) * zoom, top: y + (ancestor.position.y + 40) * zoom,
      }}/>;
    })}
    {zoom < 0.35 && <span aria-hidden className="map-marker" style={{
      left: x + (node.position.x + 90) * zoom, top: y + (node.position.y + 40) * zoom,
    }}/>}
    <div className="map-locator">
      <button type="button" onClick={locate} aria-label={'Center on ' + member.name}>
        <Search size={16}/><span>{member.name}</span>
      </button>
      <button type="button" onClick={fitLine}>Fit line</button>
      <button type="button" onClick={() => void fitView({ padding: 0.08 })}>Fit all</button>
    </div>
  </>);
}

function FamilyMap({ target, revision, line, onPick }: {
  target: string;
  revision: number;
  line: Set<string>;
  onPick: (id: string) => void;
}) {
  const members = useFamilyStore(s => s.members);
  const index = useFamilyStore(s => s.membersMap);
  const layout = useMemo(() => generateTreeLayout(members, index), [members, index]);
  const { nodes, edges } = useMemo(() => {
    if (!target) return layout;
    return {
      nodes: layout.nodes.map(node => ({
        ...node,
        className: node.id === target ? 'highlighted-person'
          : line.has(node.id) ? 'line-ancestor' : 'outside-line',
        zIndex: node.id === target ? 2 : line.has(node.id) ? 1 : 0,
        data: { ...node.data, onPick: node.id === target ? undefined : onPick },
      })),
      edges: layout.edges.map(edge => {
        const active = line.has(edge.source) && line.has(edge.target);
        return {
          ...edge, zIndex: active ? 1 : 0,
          style: active
            ? { stroke: '#387561', strokeWidth: 3, vectorEffect: 'non-scaling-stroke' as const }
            : { stroke: '#c6cec8', strokeWidth: 1.5 },
        };
      }),
    };
  }, [layout, target, line, onPick]);
  return (
    <div className="family-map">
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView={!target}
        fitViewOptions={{ padding: 0.08 }} minZoom={0.01} maxZoom={2}
        nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
        nodesFocusable={false} edgesFocusable={false} deleteKeyCode={null}>
        <Background gap={24} />
        {target && <LocateMember key={revision} target={target} line={line}/>}
        <Controls showInteractive={false} />
        <MiniMap pannable zoomable className="hidden md:block" nodeColor={node => !target ? '#315b48' : node.id === target ? '#df8510' : line.has(node.id) ? '#649985' : '#d6ddd7'} />
      </ReactFlow>
    </div>
  );
}

function Portrait({ person }: { person: FamilyMember }) {
  const initials = person.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
  return <span aria-hidden className="portrait">{person.profileImage
    ? <img src={person.profileImage} alt="" /> : initials}</span>;
}

export default function TreePage() {
  const { members, membersMap, rootId, fetchMembers, error, isLoading,
    selectedMemberId, setSelectedMember } = useFamilyStore();
  const [focus, setFocus] = useState('');
  const [revision, setRevision] = useState(0);
  const [mode, setMode] = useState<TreeMode>('branch');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const branch = useRef<HTMLDivElement>(null);
  const activeCard = useRef<HTMLButtonElement>(null);
  const current = membersMap.get(focus) ?? membersMap.get(rootId);

  useEffect(() => {
    if (!members.length && !rootId && !error && !isLoading) void fetchMembers();
  }, [members.length, rootId, error, isLoading, fetchMembers]);

  useEffect(() => {
    const container = branch.current;
    const card = activeCard.current;
    if (!container || !card) return;
    const offset = card.getBoundingClientRect().top - container.getBoundingClientRect().top;
    container.scrollTop += offset - Math.min(160, container.clientHeight * 0.32);
  }, [current, mode]);

  const choose = useCallback((id: string, view: TreeMode = 'branch') => {
    setFocus(id);
    setSelectedMember(null);
    setMode(view);
    if (view === 'lineage') setRevision(n => n + 1);
    setOpen(false);
    setQuery('');
    search.current?.blur();
  }, [setSelectedMember]);

  const highlight = useCallback((id: string) => choose(id, 'lineage'), [choose]);
  const { ancestors, line } = useMemo(() => {
    const ancestors: FamilyMember[] = [];
    const line = new Set<string>();
    let cursor = current;
    while (cursor && !line.has(cursor.id)) {
      line.add(cursor.id);
      if (cursor !== current) ancestors.unshift(cursor);
      cursor = cursor.fatherId ? membersMap.get(cursor.fatherId) : undefined;
    }
    return { ancestors, line };
  }, [current, membersMap]);

  if (error) return <div className="m-auto text-center">{error}
    <button className="block mx-auto p-4 underline" onClick={fetchMembers}>Retry</button></div>;
  if (!current) return <p role="status" className="m-auto">{rootId ? 'Root member unavailable' : 'Loading family tree…'}</p>;

  const term = query.trim().toLowerCase();
  const matches = term ? members.filter(m => m.name.toLowerCase().includes(term) ||
    m.branch.toLowerCase().includes(term)).sort((a,b) =>
      Number(b.name.toLowerCase().startsWith(term)) - Number(a.name.toLowerCase().startsWith(term))) : [];
  const children = current.sons.map(id => membersMap.get(id)!).filter(Boolean);
  const generations = members.reduce((max,m) => Math.max(max,m.generation),0);
  const person = selectedMemberId ? membersMap.get(selectedMemberId) : null;

  return (
    <section className="explorer" aria-label="Family tree">
      <div className="tree-tools">
        <div className="tree-title">
          <h1>Family tree</h1>
          <span>{members.length} members · {generations} generations</span>
        </div>
        <div className="tree-search" onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }} onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
          <Search size={18} />
          <input ref={search} aria-label="Search by name or branch" placeholder="Search by name or branch"
            value={query} onFocus={() => setOpen(true)}
            onChange={e => { setQuery(e.target.value); setOpen(true); }}
            onKeyDown={e => { if (e.key === 'Enter' && matches.length) highlight(matches[0].id); }} />
          {query && <button aria-label="Clear search" onClick={() => { setQuery(''); search.current?.focus(); }}><X size={18}/></button>}
          {open && term && <div className="tree-results">
            <small role="status">{matches.length ? `${matches.length} found` : 'No matches. Try another name or branch.'}</small>
            {matches.map(m => <button key={m.id} onClick={() => highlight(m.id)}>
              <strong>{m.name}</strong>
              <span>Gen {m.generation}{m.fatherId && ` · Son of ${membersMap.get(m.fatherId)?.name}`}{m.branch && ` · ${m.branch}`}</span>
            </button>)}
          </div>}
        </div>
        <div className="tree-modes">
          <button aria-pressed={mode === 'branch'} onClick={() => setMode('branch')}><GitFork size={16}/>Branch</button>
          <button aria-pressed={mode === 'full'} onClick={() => setMode('full')}><Network size={16}/>Full tree</button>
          <button aria-pressed={mode === 'lineage'} onClick={() => highlight(current.id)}><TreeDeciduous size={16}/>Lineage</button>
        </div>
      </div>
      {mode !== 'branch' ? <FamilyMap key={mode} target={mode === 'lineage' ? current.id : ''}
        revision={revision} line={line} onPick={highlight}/> : (
        <div className="branch-scroll" ref={branch}>
          <div className="branch-chart">
            {ancestors.length > 0 && <ol className="branch-history" aria-label="Direct ancestors">
              {ancestors.map(a => <li key={a.id}>
                <button onClick={() => choose(a.id)}>
                  <span>Gen {a.generation}</span><strong>{a.name}</strong>
                </button>
              </li>)}
            </ol>}
            <button ref={activeCard} className="tree-focus" onClick={() => setSelectedMember(current.id)}>
              <span className="tree-label"><TreeDeciduous size={16}/>{current.id === rootId ? 'Root ancestor' : 'Generation ' + current.generation}</span>
              <strong>{current.name}</strong>
              <span>View profile <ArrowRight size={15}/></span>
            </button>
            {children.length ? <ul className="tree-children">
              {children.map(child => <li key={child.id}>
                <div className="relative-card">
                  <button className="relative-profile" onClick={() => choose(child.id)}>
                    <Portrait person={child}/>
                    <span><small>Generation {child.generation}{child.sons.length > 0 && (' · ' + child.sons.length + (child.sons.length === 1 ? ' son' : ' sons'))}</small><strong>{child.name}</strong></span>
                  </button>
                  <button className="relative-link" aria-label={'View profile of ' + child.name}
                    onClick={() => setSelectedMember(child.id)}>
                    Profile
                    <ChevronRight size={16}/>
                  </button>
                </div>
              </li>)}
            </ul> : <p className="pt-6">No sons recorded.</p>}
            {children.length > 0 && <p className="tree-hint">Choose a name to extend the branch. Select an ancestor above to go back.</p>}
          </div>
        </div>
      )}
      {person && <MemberDetailsPanel member={person} onExplore={choose} onHighlight={highlight}/>}
    </section>
  );
}
