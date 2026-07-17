'use client';

import { useEffect, useMemo } from 'react';
import { useFamilyStore } from '@/store/useFamilyStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Trees, Milestone, Clock, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { members, fetchMembers, isLoading } = useFamilyStore();

  useEffect(() => {
    if (members.length === 0) {
      fetchMembers();
    }
  }, [fetchMembers, members.length]);

  const stats = useMemo(() => {
    if (!members.length) return null;

    const totalMembers = members.length;
    
    // Find unique generations
    const generations = new Set(members.map(m => m.generation).filter(Boolean));
    const totalGenerations = Math.max(...Array.from(generations as Set<number>));
    
    // Find unique branches
    const branches = new Set(members.map(m => m.branch).filter(Boolean));
    
    // Oldest ancestor (gen 1, or earliest DOB if parsable)
    // For simplicity, find Gen 1
    const rootAncestor = members.find(m => m.generation === 1);
    
    // Branch counts
    const branchCounts: Record<string, number> = {};
    members.forEach(m => {
      if (m.branch) {
        branchCounts[m.branch] = (branchCounts[m.branch] || 0) + 1;
      }
    });
    
    let largestBranch = '';
    let maxBranchCount = 0;
    Object.entries(branchCounts).forEach(([branch, count]) => {
      if (count > maxBranchCount) {
        maxBranchCount = count;
        largestBranch = branch;
      }
    });

    return {
      totalMembers,
      totalGenerations,
      totalBranches: branches.size,
      rootAncestor,
      largestBranch,
      maxBranchCount
    };
  }, [members]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!stats) return <div className="p-8">No data available.</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary mb-2">Family Statistics</h1>
        <p className="text-muted-foreground">An overview of the Gill family heritage data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.totalMembers}</div>
              <p className="text-xs text-muted-foreground mt-1">Recorded in the archive</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Generations</CardTitle>
              <Trees className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalGenerations}</div>
              <p className="text-xs text-muted-foreground mt-1">Spanning across history</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Branches</CardTitle>
              <Milestone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalBranches}</div>
              <p className="text-xs text-muted-foreground mt-1">Distinct family lines</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Largest Branch</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold truncate" title={stats.largestBranch}>{stats.largestBranch}</div>
              <p className="text-xs text-muted-foreground mt-1">{stats.maxBranchCount} members</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Oldest Ancestor Highlight */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
          <Card className="h-full flex flex-col border-primary/20 shadow-md bg-gradient-to-br from-background to-accent/5">
            <CardHeader>
              <CardTitle className="text-xl">Patriarch / Root Ancestor</CardTitle>
              <CardDescription>The earliest recorded member of our family tree</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center items-center text-center p-8">
              {stats.rootAncestor ? (
                <>
                  <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Users className="h-10 w-10 text-primary" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-primary mb-2">{stats.rootAncestor.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 font-medium">
                    {stats.rootAncestor.dob || '?'} - {stats.rootAncestor.dod || '?'}
                  </p>
                  <p className="text-sm text-foreground line-clamp-3 italic">
                    &quot;{stats.rootAncestor.biography}&quot;
                  </p>
                  <Link href={`/tree`} className="mt-6">
                    <Button variant="outline" className="border-primary text-primary" onClick={() => useFamilyStore.getState().setSelectedMember(stats.rootAncestor!.id)}>
                      View in Tree
                    </Button>
                  </Link>
                </>
              ) : (
                <p className="text-muted-foreground">Not identified</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Generational Breakdown */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Generational Distribution</CardTitle>
              <CardDescription>Number of members per generation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Array.from({ length: stats.totalGenerations }).map((_, i) => {
                  const gen = i + 1;
                  const count = members.filter(m => m.generation === gen).length;
                  const maxCount = Math.max(...Array.from({ length: stats.totalGenerations }).map((_, j) => members.filter(m => m.generation === j + 1).length));
                  const width = `${(count / maxCount) * 100}%`;
                  
                  return (
                    <div key={gen} className="flex items-center gap-4">
                      <div className="w-12 text-sm font-medium text-muted-foreground text-right">Gen {gen}</div>
                      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-secondary/80 rounded-full" 
                          style={{ width }}
                        />
                      </div>
                      <div className="w-8 text-sm font-medium">{count}</div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
