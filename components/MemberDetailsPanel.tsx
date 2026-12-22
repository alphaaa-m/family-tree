import { useEffect, useRef } from 'react';
import { ArrowRight, ChevronRight, X } from 'lucide-react';
import { useFamilyStore } from '@/store/useFamilyStore';
import type { FamilyMember } from '@/types';

export function MemberDetailsPanel({ member, onExplore, onHighlight }: {
  member: FamilyMember;
  onExplore: (id: string) => void;
  onHighlight: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const select = useFamilyStore(s => s.setSelectedMember);
  const index = useFamilyStore(s => s.membersMap);
  const father = member.fatherId && index.get(member.fatherId);
  const info = [
    ['Branch', member.branch], ['Occupation', member.occupation],
    ['Born', [member.dob, member.birthPlace].filter(Boolean).join(', ')],
    ['Died', [member.dod, member.deathPlace].filter(Boolean).join(', ')],
    ['Phone', member.phone], ['Email', member.email],
    ['Biography', member.biography], ['Notes', member.notes],
  ];

  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);
  useEffect(() => { dialog.current?.scrollTo(0, 0); }, [member]);

  function relative(id: string) {
    return <button className="profile-relative" key={id} onClick={() => select(id)}>
      {index.get(id)?.name}<ChevronRight size={16}/>
    </button>;
  }
  return (
    <dialog ref={dialog} className="tree-profile" aria-labelledby="person-name"
      onCancel={() => select(null)} onClick={e => { if (e.target === dialog.current) select(null); }}>
      <div className="p-6">
        <div className="flex justify-between items-center">
          <span className="tree-label">Generation {member.generation}</span>
          <button aria-label="Close profile" className="p-3" onClick={() => select(null)}><X size={20}/></button>
        </div>
        {member.profileImage && <img className="rounded-full object-cover size-20" src={member.profileImage} alt=""/>}
        <h2 id="person-name" className="text-3xl font-bold">{member.name}</h2>
        <button className="profile-explore" onClick={() => onExplore(member.id)}>Show in branch <ArrowRight size={17}/></button>
        <button className="profile-relative" onClick={() => onHighlight(member.id)}>Highlight lineage <ArrowRight size={17}/></button>
        {father && <><h3>Father</h3>{relative(father.id)}</>}
        {!!member.sons.length && <><h3>Sons ({member.sons.length})</h3>{member.sons.map(relative)}</>}
        <dl>{info.map(([label,value]) => value && <div key={label}>
          <dt>{label}</dt><dd className="whitespace-pre-wrap">{value}</dd>
        </div>)}</dl>
      </div>
    </dialog>
  );
}
