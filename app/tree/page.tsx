'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Background, Controls, MiniMap, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowRight, ChevronRight, GitFork, Network, Search, TreeDeciduous, X } from 'lucide-react';
import { useFamilyStore } from '@/store/useFamilyStore';
import { generateTreeLayout } from '@/utils/treeLayout';
import MemberNode from '@/components/MemberNode';
import { MemberDetailsPanel } from '@/components/MemberDetailsPanel';
import type { FamilyMember } from '@/types';
import './tree.css';

const nodeTypes = { memberNode: MemberNode };

function FamilyMap() {
  const members = useFamilyStore(s => s.members);
  const index = useFamilyStore(s => s.membersMap);
  const { nodes, edges } = useMemo(() => generateTreeLayout(members, index), [members, index]);
  return (
    <div className="family-map">
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView
        fitViewOptions={{ padding: 0.08 }} minZoom={0.01} maxZoom={2}
        nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
        nodesFocusable={false} edgesFocusable={false} deleteKeyCode={null}>
        <Background gap={24} />
        <Controls showInteractive={false} />
        <MiniMap pannable zoomable className="hidden md:block" nodeColor="#315b48" />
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
  const [overview, setOverview] = useState(false);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const branch = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLElement>(null);
  const current = membersMap.get(focus) ?? membersMap.get(rootId);

  useEffect(() => {
    if (!members.length && !rootId && !error && !isLoading) void fetchMembers();
  }, [members.length, rootId, error, isLoading, fetchMembers]);

  useEffect(() => {
    if (branch.current) branch.current.scrollTop = 0;
    if (trail.current) trail.current.scrollLeft = trail.current.scrollWidth;
  }, [current, overview]);

  function showBranch(id: string) {
    setFocus(id);
    setSelectedMember(null);
    setOverview(false);
    setOpen(false);
    setQuery('');
    search.current?.blur();
    branch.current?.scrollTo(0, 0);
  }

  if (error) return <div className="m-auto text-center">{error}
    <button className="block mx-auto p-4 underline" onClick={fetchMembers}>Retry</button></div>;
  if (!current) return <p role="status" className="m-auto">{rootId ? 'Root member unavailable' : 'Loading family tree…'}</p>;

  const ancestors: FamilyMember[] = [];
  const visited = new Set([current.id]);
  let parent = current.fatherId;
  while (parent && !visited.has(parent)) {
    const person = membersMap.get(parent);
    if (!person) break;
    ancestors.unshift(person);
    visited.add(parent);
    parent = person.fatherId;
  }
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
            onKeyDown={e => { if (e.key === 'Enter' && matches.length) showBranch(matches[0].id); }} />
          {query && <button aria-label="Clear search" onClick={() => { setQuery(''); search.current?.focus(); }}><X size={18}/></button>}
          {open && term && <div className="tree-results">
            <small role="status">{matches.length ? `${matches.length} found` : 'No matches. Try another name or branch.'}</small>
            {matches.map(m => <button key={m.id} onClick={() => showBranch(m.id)}>
              <strong>{m.name}</strong>
              <span>Gen {m.generation}{m.fatherId && ` · Son of ${membersMap.get(m.fatherId)?.name}`}{m.branch && ` · ${m.branch}`}</span>
            </button>)}
          </div>}
        </div>
        <div className="tree-modes">
          <button aria-pressed={!overview} onClick={() => setOverview(false)}><GitFork size={16}/>Branch</button>
          <button aria-pressed={overview} onClick={() => setOverview(true)}><Network size={16}/>Full tree</button>
        </div>
      </div>
      {overview ? <FamilyMap/> : <>
        {ancestors.length > 0 && <nav ref={trail} aria-label="Ancestry" className="tree-trail">
          {ancestors.map(a => <button key={a.id} onClick={() => showBranch(a.id)}>{a.name}<ChevronRight size={16}/></button>)}
          <strong>{current.name}</strong>
        </nav>}
        <div className="branch-scroll" ref={branch}>
          <div className="branch-chart" key={current.id}>
            <button className="tree-focus" onClick={() => setSelectedMember(current.id)}>
              <span className="tree-label"><TreeDeciduous size={16}/>{current.id === rootId ? 'Root ancestor' : 'Generation ' + current.generation}</span>
              <strong>{current.name}</strong>
              <span>View profile <ArrowRight size={15}/></span>
            </button>
            {children.length ? <ul className="tree-children">
              {children.map(child => <li key={child.id}>
                <div className="relative-card">
                  <button className="relative-profile" onClick={() => setSelectedMember(child.id)}>
                    <Portrait person={child}/>
                    <span><small>Generation {child.generation}</small><strong>{child.name}</strong></span>
                  </button>
                  <button className="relative-link" aria-label={child.sons.length ? 'Explore ' + child.name : 'View profile of ' + child.name}
                    onClick={() => child.sons.length ? showBranch(child.id) : setSelectedMember(child.id)}>
                    {child.sons.length ? child.sons.length + (child.sons.length === 1 ? ' son' : ' sons') : 'View profile'}
                    <ChevronRight size={16}/>
                  </button>
                </div>
              </li>)}
            </ul> : <p className="pt-6">No sons recorded.</p>}
            {children.length > 0 && <p className="tree-hint">Select a name for details or a son count to explore the next generation.</p>}
          </div>
        </div>
      </>}
      {person && <MemberDetailsPanel member={person} onExplore={showBranch}/>}
    </section>
  );
}
