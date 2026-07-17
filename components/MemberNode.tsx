import React, { memo, useCallback } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { FamilyMember } from '@/types';
import { User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFamilyStore } from '@/store/useFamilyStore';
import Image from 'next/image';

const MemberNode = ({ data, id }: NodeProps) => {
  const member = data.member as FamilyMember;

  // Granular selectors — avoid full-store re-renders
  const isSelected = useFamilyStore((s) => s.selectedMemberId === id);
  const setSelectedMember = useFamilyStore((s) => s.setSelectedMember);
  const childCount =
    useFamilyStore((s) => s.childrenIndex.get(id)?.length ?? 0);

  const handleClick = useCallback(
    () => setSelectedMember(id),
    [id, setSelectedMember],
  );

  const isRoot = member.generation === 1;
  const hasChildren = childCount > 0;

  const ordinal = (n: number) =>
    n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;

  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center text-center transition-all cursor-pointer select-none',
        isRoot
          ? 'w-44 p-4 bg-primary border-2 border-secondary rounded-lg text-primary-foreground shadow-xl'
          : isSelected
          ? 'w-40 p-3 bg-accent border border-primary/30 rounded-md shadow-md ring-2 ring-secondary'
          : 'w-40 p-3 bg-white border border-border rounded-md shadow-sm hover:shadow-md hover:bg-muted/40',
      )}
      onClick={handleClick}
    >
      {/* Incoming handle */}
      {!isRoot && (
        <Handle
          type="target"
          position={Position.Top}
          className="w-0 h-0 opacity-0"
        />
      )}

      {/* Avatar — only rendered for root to keep non-root nodes lightweight */}
      {isRoot && (
        <div className="w-14 h-14 rounded-full border-2 border-secondary mx-auto mb-2 bg-border flex items-center justify-center overflow-hidden relative">
          {member.profileImage || member.image ? (
            <Image
              src={member.profileImage || member.image}
              alt={member.name}
              fill
              className="object-cover"
              sizes="56px"
            />
          ) : (
            <User className="h-7 w-7 text-primary-foreground/60" />
          )}
        </div>
      )}

      {/* Name */}
      <p className={cn('font-bold leading-tight', isRoot ? 'text-sm' : 'text-xs')}>
        {member.name}
      </p>

      {/* Sub-label */}
      <p
        className={cn(
          'mt-0.5 italic',
          isRoot
            ? 'text-[9px] opacity-70 uppercase'
            : isSelected
            ? 'text-[8px] text-primary font-semibold'
            : 'text-[8px] text-muted-foreground',
        )}
      >
        {isRoot
          ? 'Root Ancestor'
          : member.generation
          ? `${ordinal(member.generation)} Gen${hasChildren ? ` · ${childCount} sons` : ''}`
          : hasChildren
          ? `${childCount} sons`
          : ''}
      </p>

      {/* Outgoing handle */}
      {hasChildren && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-0 h-0 opacity-0"
        />
      )}
    </div>
  );
};

export default memo(MemberNode);
