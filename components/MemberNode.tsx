import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import type { FamilyMember } from '@/types';
import { useFamilyStore } from '@/store/useFamilyStore';

function MemberNode({ data, id }: NodeProps) {
  const member = data.member as FamilyMember;
  const pick = typeof data.onPick === 'function' ? data.onPick : undefined;
  const select = useFamilyStore(s => s.setSelectedMember);
  return (
    <button className="map-card" data-root={member.generation === 1} onClick={() => pick ? pick(id) : select(id)}>
      {member.fatherId && <Handle type="target" position={Position.Top} className="opacity-0" />}
      <strong>{member.name}</strong>
      <span>Gen {member.generation}{member.sons.length > 0 && ' · ' + member.sons.length + (member.sons.length === 1 ? ' son' : ' sons')}</span>
      {!!member.sons.length && <Handle type="source" position={Position.Bottom} className="opacity-0" />}
    </button>
  );
}

export default memo(MemberNode);
