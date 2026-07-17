'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, MessageCircle, UserRound, BadgeInfo } from 'lucide-react';

function ContactLine({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/80 p-4">
      <div className="rounded-full bg-primary/10 p-2 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/10" />
      <div className="relative container mx-auto max-w-5xl px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-3 py-1 text-xs uppercase tracking-[0.28em] text-muted-foreground shadow-sm">
            <BadgeInfo className="h-3.5 w-3.5 text-secondary" />
            Contact Information
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold text-primary sm:text-5xl">
            Preserve the archive with us
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Use the details below to send corrections, historical notes, and family records.
            These values are clearly labelled placeholders until you confirm the final contact information.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-primary/10 shadow-lg shadow-primary/5 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-serif text-2xl text-primary">Reach the archive team</CardTitle>
              <CardDescription>
                For corrections, photographs, lineage notes, and historical context.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <ContactLine icon={UserRound} label="Contact Person Name" value="Placeholder: Family Archive Coordinator" />
              <ContactLine icon={Mail} label="Email Address" value="placeholder@family-archive.example" />
              <ContactLine icon={Phone} label="Phone Number" value="+92 300 000 0000" />
              <ContactLine icon={MessageCircle} label="WhatsApp Number" value="+92 300 000 0000" />
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/90 shadow-md">
            <CardHeader>
              <CardTitle className="font-serif text-xl text-primary">What to send</CardTitle>
              <CardDescription>
                A short list of the most useful updates for the family record.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="rounded-lg border border-border/60 bg-background/70 px-4 py-3">Missing birth or death dates</li>
                <li className="rounded-lg border border-border/60 bg-background/70 px-4 py-3">Corrections to names, branches, or relationships</li>
                <li className="rounded-lg border border-border/60 bg-background/70 px-4 py-3">Biographies, occupation details, and family stories</li>
                <li className="rounded-lg border border-border/60 bg-background/70 px-4 py-3">Scanned photographs and supporting documents</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
