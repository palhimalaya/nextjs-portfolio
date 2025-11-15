'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, Upload, Pencil, Trash2, Building2, Briefcase } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

interface Position {
  id: string;
  title: string;
  employmentType?: string | null;
  startDate: string;
  endDate?: string | null;
  description: string;
  skills: string[];
  order: number;
}

interface Company {
  id: string;
  name: string;
  logo?: string | null;
  location?: string | null;
  order: number;
  positions: Position[];
}

export default function AdminExperiencePage() {
  const queryClient = useQueryClient();
  const [isCompanyDialogOpen, setIsCompanyDialogOpen] = useState(false);
  const [isPositionDialogOpen, setIsPositionDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

  const [companyForm, setCompanyForm] = useState({
    name: '',
    logo: '',
    location: '',
    order: 0,
  });

  const [positionForm, setPositionForm] = useState({
    companyId: '',
    title: '',
    employmentType: '',
    startDate: '',
    endDate: '',
    description: '',
    skills: '',
    order: 0,
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data: companies, isLoading } = useQuery<Company[]>({
    queryKey: ['companies'],
    queryFn: async () => {
      const res = await fetch('/api/companies');
      return res.json();
    },
  });

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('files', file);
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) throw new Error('Upload failed');
    const data = await response.json();
    return data.files[0].url;
  };

  const saveCompany = useMutation({
    mutationFn: async (data: typeof companyForm) => {
      const url = editingCompany ? `/api/companies/${editingCompany.id}` : '/api/companies';
      const method = editingCompany ? 'PATCH' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save company');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success(editingCompany ? 'Company updated!' : 'Company created!');
      resetCompanyForm();
      setIsCompanyDialogOpen(false);
    },
    onError: () => toast.error('Failed to save company'),
  });

  const deleteCompany = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/companies/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company deleted!');
    },
    onError: () => toast.error('Failed to delete company'),
  });

  const savePosition = useMutation({
    mutationFn: async (data: typeof positionForm) => {
      const url = editingPosition ? `/api/positions/${editingPosition.id}` : '/api/positions';
      const method = editingPosition ? 'PATCH' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          skills: data.skills.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      if (!response.ok) throw new Error('Failed to save position');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success(editingPosition ? 'Position updated!' : 'Position created!');
      resetPositionForm();
      setIsPositionDialogOpen(false);
    },
    onError: () => toast.error('Failed to save position'),
  });

  const deletePosition = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/positions/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Position deleted!');
    },
    onError: () => toast.error('Failed to delete position'),
  });

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let logoUrl = companyForm.logo;
      if (logoFile) {
        setUploading(true);
        logoUrl = await uploadFile(logoFile);
        setUploading(false);
      }
      saveCompany.mutate({ ...companyForm, logo: logoUrl });
    } catch {
      setUploading(false);
      toast.error('Failed to upload logo');
    }
  };

  const handlePositionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    savePosition.mutate(positionForm);
  };

  const resetCompanyForm = () => {
    setCompanyForm({ name: '', logo: '', location: '', order: 0 });
    setLogoFile(null);
    setEditingCompany(null);
  };

  const resetPositionForm = () => {
    setPositionForm({
      companyId: '',
      title: '',
      employmentType: '',
      startDate: '',
      endDate: '',
      description: '',
      skills: '',
      order: 0,
    });
    setEditingPosition(null);
  };

  const handleEditCompany = (company: Company) => {
    setEditingCompany(company);
    setCompanyForm({
      name: company.name,
      logo: company.logo || '',
      location: company.location || '',
      order: company.order,
    });
    setIsCompanyDialogOpen(true);
  };

  const handleEditPosition = (position: Position, companyId: string) => {
    setEditingPosition(position);
    setPositionForm({
      companyId,
      title: position.title,
      employmentType: position.employmentType || '',
      startDate: position.startDate,
      endDate: position.endDate || '',
      description: position.description,
      skills: position.skills.join(', '),
      order: position.order,
    });
    setIsPositionDialogOpen(true);
  };

  const handleAddPosition = (companyId: string) => {
    setPositionForm({ ...positionForm, companyId });
    setSelectedCompanyId(companyId);
    setIsPositionDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Experience</h2>
          <p className="text-muted-foreground text-sm">Manage companies and positions</p>
        </div>
        <Dialog open={isCompanyDialogOpen} onOpenChange={(open) => {
          setIsCompanyDialogOpen(open);
          if (!open) resetCompanyForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Company
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCompany ? 'Edit Company' : 'Add Company'}</DialogTitle>
              <DialogDescription>Fill out company details</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCompanySubmit} className="space-y-4 mt-4">
              <div>
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g., Kathmandu, Nepal"
                  value={companyForm.location}
                  onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="logo">Company Logo</Label>
                <label className="flex items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors mt-2">
                  <div className="flex flex-col items-center gap-1">
                    <Upload className="w-6 h-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Click to upload</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
                {(logoFile || companyForm.logo) && (
                  <div className="mt-2">
                    <Image
                      src={logoFile ? URL.createObjectURL(logoFile) : companyForm.logo}
                      alt="Logo preview"
                      width={60}
                      height={60}
                      className="object-cover rounded"
                      unoptimized
                    />
                  </div>
                )}
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCompanyDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={saveCompany.isPending || uploading}>
                  {uploading || saveCompany.isPending ? (
                    <><Loader2 className="mr-2 w-4 h-4 animate-spin" />Saving...</>
                  ) : (
                    <>{editingCompany ? 'Update' : 'Create'}</>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : companies && companies.length > 0 ? (
        <div className="space-y-4">
          {companies.map((company) => (
            <div key={company.id} className="border rounded-lg p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  {company.logo ? (
                    <Image src={company.logo} alt={company.name} width={48} height={48} className="rounded" unoptimized />
                  ) : (
                    <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-primary" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-lg">{company.name}</h3>
                    {company.location && <p className="text-sm text-muted-foreground">{company.location}</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleEditCompany(company)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Company?</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to delete {company.name}? This will also delete all positions.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="flex gap-2">
                        <DialogTrigger asChild>
                          <Button variant="outline" className="flex-1">Cancel</Button>
                        </DialogTrigger>
                        <Button variant="destructive" className="flex-1" onClick={() => deleteCompany.mutate(company.id)}>
                          Delete
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div className="pl-16 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Positions ({company.positions.length})
                  </h4>
                  <Button variant="outline" size="sm" onClick={() => handleAddPosition(company.id)}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Position
                  </Button>
                </div>
                {company.positions.map((position) => (
                  <div key={position.id} className="border-l-2 border-primary pl-4 py-2">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <h5 className="font-semibold">{position.title}</h5>
                        <p className="text-sm text-muted-foreground">
                          {position.startDate} - {position.endDate || 'Present'}
                          {position.employmentType && ` · ${position.employmentType}`}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEditPosition(position, company.id)}>
                          <Pencil className="w-3 h-3" />
                        </Button>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Delete Position?</DialogTitle>
                              <DialogDescription>Are you sure you want to delete this position?</DialogDescription>
                            </DialogHeader>
                            <div className="flex gap-2">
                              <DialogTrigger asChild>
                                <Button variant="outline" className="flex-1">Cancel</Button>
                              </DialogTrigger>
                              <Button variant="destructive" className="flex-1" onClick={() => deletePosition.mutate(position.id)}>
                                Delete
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{position.description}</p>
                    {position.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {position.skills.map((skill) => (
                          <span key={skill} className="text-xs bg-muted px-2 py-1 rounded-full">{skill}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">No companies yet. Add your first one!</p>
        </div>
      )}

      <Dialog open={isPositionDialogOpen} onOpenChange={(open) => {
        setIsPositionDialogOpen(open);
        if (!open) resetPositionForm();
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPosition ? 'Edit Position' : 'Add Position'}</DialogTitle>
            <DialogDescription>Fill out position details</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePositionSubmit} className="space-y-4 mt-4">
            {!editingPosition && (
              <div>
                <Label htmlFor="companyId">Company *</Label>
                <Select value={positionForm.companyId} onValueChange={(value) => setPositionForm({ ...positionForm, companyId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select company" />
                  </SelectTrigger>
                  <SelectContent>
                    {companies?.map((company) => (
                      <SelectItem key={company.id} value={company.id}>{company.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label htmlFor="title">Position Title *</Label>
              <Input
                id="title"
                value={positionForm.title}
                onChange={(e) => setPositionForm({ ...positionForm, title: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="employmentType">Employment Type</Label>
              <Select value={positionForm.employmentType} onValueChange={(value) => setPositionForm({ ...positionForm, employmentType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Internship">Internship</SelectItem>
                  <SelectItem value="Freelance">Freelance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  placeholder="e.g., Sep 2023"
                  value={positionForm.startDate}
                  onChange={(e) => setPositionForm({ ...positionForm, startDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  placeholder="e.g., Present or Mar 2024"
                  value={positionForm.endDate}
                  onChange={(e) => setPositionForm({ ...positionForm, endDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                rows={3}
                value={positionForm.description}
                onChange={(e) => setPositionForm({ ...positionForm, description: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="skills">Skills (comma-separated)</Label>
              <Input
                id="skills"
                placeholder="React, Node.js, TypeScript"
                value={positionForm.skills}
                onChange={(e) => setPositionForm({ ...positionForm, skills: e.target.value })}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsPositionDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={savePosition.isPending}>
                {savePosition.isPending ? (
                  <><Loader2 className="mr-2 w-4 h-4 animate-spin" />Saving...</>
                ) : (
                  <>{editingPosition ? 'Update' : 'Create'}</>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
