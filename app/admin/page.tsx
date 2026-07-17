'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useFamilyStore } from '@/store/useFamilyStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FamilyMember } from '@/types';
import {
  Download,
  Upload,
  Plus,
  Edit,
  Trash,
  Search,
  Save,
  X,
  Info,
  Image as ImageIcon,
} from 'lucide-react';

function createEmptyMember(): FamilyMember {
  return {
    id: '',
    name: '',
    fatherId: null,
    father: null,
    sons: [],
    profileImage: '',
    image: '',
    dateOfBirth: '',
    dob: '',
    dateOfDeath: '',
    dod: '',
    birthPlace: '',
    deathPlace: '',
    biography: '',
    notes: '',
    occupation: '',
    branch: '',
    phone: '',
    email: '',
    generation: 0,
  };
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [profileImageValue, setProfileImageValue] = useState('');

  const {
    members,
    fetchMembers,
    addMember,
    updateMember,
    deleteMember,
    importData,
    exportData,
  } = useFamilyStore();

  useEffect(() => {
    fetchMembers();
    if (typeof window !== 'undefined') {
      const auth = localStorage.getItem('family_tree_admin_auth');
      if (auth === 'true') {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsAuthenticated(true);
      }
    }
  }, [fetchMembers]);

  useEffect(() => {
    setProfileImageValue(editingMember?.profileImage || editingMember?.image || '');
  }, [editingMember]);

  const filteredMembers = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return members.filter((member) =>
      member.name.toLowerCase().includes(query) ||
      member.id.toLowerCase().includes(query) ||
      member.branch.toLowerCase().includes(query) ||
      member.occupation.toLowerCase().includes(query),
    );
  }, [members, searchQuery]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const envUser = process.env.NEXT_PUBLIC_ADMIN_USERNAME;
    const envPass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

    if (username === envUser && password === envPass) {
      setIsAuthenticated(true);
      setError('');
      localStorage.setItem('family_tree_admin_auth', 'true');
    } else {
      setError('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('family_tree_admin_auth');
  };

  const handleExportJSON = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = 'family-tree.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(downloadUrl);
    setStatus('Exported family-tree.json');
  };

  const handleImportJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text());
      const success = importData(parsed);
      if (success) {
        setError('');
        setStatus('Imported JSON data successfully');
      } else {
        setError('Import failed: invalid family-tree.json structure');
        setStatus('');
      }
    } catch {
      setError('Import failed: could not read JSON file');
      setStatus('');
    }
  };

  const openEditor = (member: FamilyMember | null, adding: boolean) => {
    setEditingMember(member);
    setIsAdding(adding);
    setError('');
    setStatus('');
  };

  const handleSaveForm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fatherId = ((formData.get('fatherId') as string) || '').trim();
    const dateOfBirth = ((formData.get('dateOfBirth') as string) || '').trim();
    const dateOfDeath = ((formData.get('dateOfDeath') as string) || '').trim();
    const profileImage = profileImageValue.trim();

    const memberData: FamilyMember = {
      id: ((formData.get('id') as string) || '').trim(),
      name: ((formData.get('name') as string) || '').trim(),
      fatherId: fatherId || null,
      father: fatherId || null,
      sons: editingMember?.sons ?? [],
      profileImage,
      image: profileImage,
      dateOfBirth,
      dob: dateOfBirth,
      dateOfDeath,
      dod: dateOfDeath,
      birthPlace: ((formData.get('birthPlace') as string) || '').trim(),
      deathPlace: ((formData.get('deathPlace') as string) || '').trim(),
      biography: ((formData.get('biography') as string) || '').trim(),
      notes: ((formData.get('notes') as string) || '').trim(),
      occupation: ((formData.get('occupation') as string) || '').trim(),
      branch: ((formData.get('branch') as string) || '').trim(),
      phone: ((formData.get('phone') as string) || '').trim(),
      email: ((formData.get('email') as string) || '').trim(),
      generation: editingMember?.generation ?? 0,
    };

    if (isAdding) {
      addMember(memberData);
    } else {
      updateMember(memberData);
    }

    setEditingMember(null);
    setIsAdding(false);
    setProfileImageValue('');
    setStatus(isAdding ? 'Member added' : 'Member updated');
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-20">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="font-serif text-2xl text-primary text-center">Admin Access</CardTitle>
            <CardDescription className="text-center">Sign in to manage the family tree data.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && <p className="text-center text-sm text-destructive">{error}</p>}
              <div className="space-y-2">
                <label className="text-sm font-medium">Username</label>
                <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Password</label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full">Login</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const previewImage = profileImageValue || editingMember?.image || '';

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-primary">Data Manager</h1>
          <p className="text-muted-foreground">Manage family members and export or import the JSON file.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleLogout}>Logout</Button>
          <Button variant="outline" asChild>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <Upload className="h-4 w-4" /> Import JSON
              <input type="file" accept="application/json" className="hidden" onChange={handleImportJSON} />
            </label>
          </Button>
          <Button onClick={handleExportJSON} className="gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/90">
            <Download className="h-4 w-4" /> Export JSON
          </Button>
        </div>
      </div>

      <div className="mb-4 flex gap-3 rounded-lg border border-accent/30 bg-accent/10 p-4 text-sm">
        <Info className="h-5 w-5 shrink-0 text-accent" />
        <div>
          <strong>Important:</strong> Changes are saved in memory until you export the JSON and replace <span className="rounded bg-muted px-1">public/data/family-tree.json</span> in the repository.
        </div>
      </div>

      {(error || status) && (
        <div className={`mb-6 rounded-lg border px-4 py-3 text-sm ${error ? 'border-destructive/30 bg-destructive/5 text-destructive' : 'border-emerald-300 bg-emerald-50 text-emerald-800'}`}>
          {error || status}
        </div>
      )}

      {(editingMember || isAdding) ? (
        <Card className="mb-8 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>{isAdding ? 'Add New Member' : 'Edit Member'}</CardTitle>
              <CardDescription>All fields are optional except ID and name.</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => openEditor(null, false)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveForm} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">ID (Unique)</label>
                  <Input name="id" defaultValue={editingMember?.id || ''} required readOnly={!isAdding} className={!isAdding ? 'bg-muted' : ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <Input name="name" defaultValue={editingMember?.name || ''} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Father ID</label>
                  <Input name="fatherId" defaultValue={editingMember?.fatherId || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Branch</label>
                  <Input name="branch" defaultValue={editingMember?.branch || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date of Birth</label>
                  <Input name="dateOfBirth" defaultValue={editingMember?.dateOfBirth || editingMember?.dob || ''} placeholder="YYYY or YYYY-MM-DD" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date of Death</label>
                  <Input name="dateOfDeath" defaultValue={editingMember?.dateOfDeath || editingMember?.dod || ''} placeholder="Leave blank if living" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Birth Place</label>
                  <Input name="birthPlace" defaultValue={editingMember?.birthPlace || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Death Place</label>
                  <Input name="deathPlace" defaultValue={editingMember?.deathPlace || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Occupation</label>
                  <Input name="occupation" defaultValue={editingMember?.occupation || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone</label>
                  <Input name="phone" defaultValue={editingMember?.phone || ''} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input name="email" type="email" defaultValue={editingMember?.email || ''} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Profile Image Path</label>
                  <Input
                    name="profileImage"
                    value={profileImageValue}
                    onChange={(event) => setProfileImageValue(event.target.value)}
                    placeholder="/images/family/filename.jpg"
                  />
                </div>
                {previewImage && (
                  <div className="md:col-span-2">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                      <ImageIcon className="h-4 w-4 text-secondary" />
                      Image Preview
                    </div>
                    <div className="relative h-40 w-40 overflow-hidden rounded-2xl border bg-muted">
                      <Image src={previewImage} alt="Profile preview" fill className="object-cover" sizes="160px" referrerPolicy="no-referrer" />
                    </div>
                  </div>
                )}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Biography</label>
                  <textarea name="biography" defaultValue={editingMember?.biography || ''} rows={4} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Notes</label>
                  <textarea name="notes" defaultValue={editingMember?.notes || ''} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => openEditor(null, false)}>Cancel</Button>
                <Button type="submit" className="gap-2"><Save className="h-4 w-4" /> Save Member</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search members..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <Button onClick={() => openEditor(createEmptyMember(), true)} className="w-full gap-2 sm:w-auto">
              <Plus className="h-4 w-4" /> Add Member
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-t bg-muted/50 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Gen</th>
                    <th className="px-4 py-3 font-medium">Branch</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => (
                    <tr key={member.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium text-foreground">{member.name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{member.id}</td>
                      <td className="px-4 py-3">{member.generation || '-'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{member.branch || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditor(member, false)}>
                            <Edit className="h-4 w-4 text-muted-foreground hover:text-primary" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete ${member.name}?`)) {
                                deleteMember(member.id);
                                setStatus('Member deleted');
                              }
                            }}
                          >
                            <Trash className="h-4 w-4 text-destructive hover:bg-destructive/10" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        No members found matching &quot;{searchQuery}&quot;
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}