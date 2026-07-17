import React, { memo } from 'react';
import { useFamilyStore } from '@/store/useFamilyStore';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Calendar,
  BookOpen,
  Briefcase,
  MapPin,
  Phone,
  Mail,
  Users,
} from 'lucide-react';
import { Button } from './ui/button';
import Image from 'next/image';

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2">
      <Icon className="h-3.5 w-3.5 text-secondary shrink-0 mt-0.5" />
      <div>
        <p className="text-[9px] uppercase font-bold text-secondary/70 tracking-wide">
          {label}
        </p>
        <p className="text-xs text-foreground/80 leading-snug">{value}</p>
      </div>
    </div>
  );
}

export const MemberDetailsPanel = memo(function MemberDetailsPanel() {
  const selectedMemberId = useFamilyStore((s) => s.selectedMemberId);
  const setSelectedMember = useFamilyStore((s) => s.setSelectedMember);
  const getMemberById = useFamilyStore((s) => s.getMemberById);
  const getChildren = useFamilyStore((s) => s.getChildren);

  const member = selectedMemberId ? getMemberById(selectedMemberId) : null;
  const father = member?.fatherId ? getMemberById(member.fatherId) : null;
  const children = member ? getChildren(member.id) : [];

  const avatarSrc = member?.profileImage || member?.image || null;
  const birthDate = member?.dateOfBirth || member?.dob || '';
  const deathDate = member?.dateOfDeath || member?.dod || '';

  return (
    <AnimatePresence>
      {member && (
        <>
          {/* Mobile backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMember(null)}
            className="fixed inset-0 bg-primary/20 backdrop-blur-sm z-40 md:hidden"
          />

          {/* Slide-in panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.5 }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="fixed inset-y-0 right-0 w-full md:w-80 bg-white border-l border-border shadow-2xl z-50 flex flex-col md:mt-16"
          >
            {/* Header */}
            <div className="h-40 bg-primary relative shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedMember(null)}
                className="absolute top-3 right-3 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground"
              >
                <X className="h-5 w-5" />
              </Button>
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full border-4 border-white bg-muted shadow-lg overflow-hidden flex items-center justify-center">
                {avatarSrc ? (
                  <Image
                    src={avatarSrc}
                    alt={member.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User className="h-9 w-9 text-primary/30" />
                )}
              </div>
            </div>

            {/* Scrollable body */}
            <div className="pt-12 px-6 pb-6 flex-1 overflow-y-auto">
              {/* Name & meta */}
              <div className="text-center mb-4">
                <h3 className="text-lg font-bold text-primary leading-tight">
                  {member.name}
                </h3>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                  {member.generation ? `Generation ${member.generation}` : ''}
                  {member.branch ? ` · ${member.branch} Branch` : ''}
                  {member.occupation ? ` · ${member.occupation}` : ''}
                </p>
              </div>

              {/* Birth / Death quick stats */}
              <div className="flex justify-center gap-6 py-3 border-y border-muted mb-4">
                <div className="text-center">
                  <p className="text-base font-bold text-foreground">
                    {birthDate
                      ? birthDate.split('-')[0]
                      : '—'}
                  </p>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-wide">
                    Born
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-base font-bold text-foreground">
                    {deathDate
                      ? deathDate.split('-')[0]
                      : 'Present'}
                  </p>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-wide">
                    Death
                  </p>
                </div>
              </div>

              {/* Info rows */}
              <div className="space-y-3 text-left">
                <InfoRow
                  icon={Briefcase}
                  label="Occupation"
                  value={member.occupation}
                />
                <InfoRow
                  icon={User}
                  label="Profile Image"
                  value={member.profileImage || member.image}
                />
                <InfoRow
                  icon={Calendar}
                  label="Date of Birth"
                  value={birthDate}
                />
                <InfoRow
                  icon={Calendar}
                  label="Date of Death"
                  value={deathDate}
                />
                <InfoRow
                  icon={MapPin}
                  label="Birth Place"
                  value={member.birthPlace}
                />
                <InfoRow
                  icon={MapPin}
                  label="Death Place"
                  value={member.deathPlace}
                />
                <InfoRow icon={Phone} label="Phone" value={member.phone} />
                <InfoRow icon={Mail} label="Email" value={member.email} />

                {/* Biography */}
                {(member.biography || member.notes) && (
                  <div className="pt-1">
                    <div className="flex items-center gap-2 mb-1">
                      <BookOpen className="h-3.5 w-3.5 text-secondary" />
                      <p className="text-[9px] uppercase font-bold text-secondary/70 tracking-wide">
                        Biography
                      </p>
                    </div>
                    <p className="text-xs text-foreground/70 italic leading-relaxed">
                      {member.biography || member.notes}
                    </p>
                  </div>
                )}

                {/* Relationships */}
                <div className="pt-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-3.5 w-3.5 text-secondary" />
                    <p className="text-[9px] uppercase font-bold text-secondary/70 tracking-wide">
                      Relationships
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    {father && (
                      <p className="text-xs">
                        <span className="text-muted-foreground">Father: </span>
                        <button
                          className="text-primary hover:underline font-medium"
                          onClick={() => setSelectedMember(father.id)}
                        >
                          {father.name}
                        </button>
                      </p>
                    )}
                    {children.length > 0 && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Sons ({children.length}):
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {children.map((c) => (
                            <button
                              key={c.id}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                              onClick={() => setSelectedMember(c.id)}
                            >
                              {c.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {!father && children.length === 0 && (
                      <p className="text-xs text-muted-foreground italic">
                        No relationship data available.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
});
