'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, Pencil, Trash2, Upload, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';

interface TechStack {
  id: string;
  name: string;
  icon: string;
  color?: string | null;
  order: number;
}

const initialFormData = {
  name: '',
  icon: '',
  color: '',
  order: 0,
};

export default function AdminTechStackPage() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TechStack | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: techStack, isLoading } = useQuery<TechStack[]>({
    queryKey: ['techstack'],
    queryFn: async () => {
      const res = await fetch('/api/techstack');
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

  const createOrUpdateTechStack = useMutation({
    mutationFn: async (data: typeof formData) => {
      const url = editingItem ? `/api/techstack/${editingItem.id}` : '/api/techstack';
      const method = editingItem ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save tech stack');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['techstack'] });
      toast.success(editingItem ? 'Tech stack updated!' : 'Tech stack created!');
      resetForm();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast.error('Failed to save tech stack');
    },
  });

  const deleteTechStack = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/techstack/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['techstack'] });
      toast.success('Tech stack deleted!');
    },
    onError: () => toast.error('Failed to delete'),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let iconUrl = formData.icon;
      if (iconFile) {
        setUploading(true);
        iconUrl = await uploadFile(iconFile);
        setUploading(false);
      }
      createOrUpdateTechStack.mutate({ ...formData, icon: iconUrl });
    } catch {
      setUploading(false);
      toast.error('Failed to upload icon');
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setIconFile(null);
    setEditingItem(null);
  };

  const handleEdit = (item: TechStack) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      icon: item.icon,
      color: item.color || '',
      order: item.order,
    });
    setIsDialogOpen(true);
  };

  // Filter and paginate
  const filteredTechStack = techStack?.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const totalPages = Math.ceil(filteredTechStack.length / itemsPerPage);
  const paginatedTechStack = filteredTechStack.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Tech Stack</h2>
          <p className="text-muted-foreground text-sm">
            Manage technologies displayed on your homepage
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Tech
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingItem ? 'Edit Technology' : 'Add New Technology'}</DialogTitle>
              <DialogDescription>
                {editingItem ? 'Update technology details' : 'Add a new technology to your stack'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Next.js"
                  required
                />
              </div>

              <div>
                <Label htmlFor="icon">Icon/Logo *</Label>
                <label className="flex items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors mt-2">
                  <div className="flex flex-col items-center gap-1">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Click to upload image</span>
                    <span className="text-xs text-muted-foreground">or enter emoji below</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setIconFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
                {(iconFile || (formData.icon && formData.icon.startsWith('http'))) && (
                  <div className="mt-2 flex items-center gap-2">
                    <Image
                      src={iconFile ? URL.createObjectURL(iconFile) : formData.icon}
                      alt="Preview"
                      width={40}
                      height={40}
                      className="object-contain"
                      unoptimized
                    />
                    <span className="text-sm text-muted-foreground">Preview</span>
                  </div>
                )}
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="⚡ or paste image URL"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="color">Gradient Colors (optional)</Label>
                <Input
                  id="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="from-blue-500 to-cyan-500"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Tailwind gradient classes
                </p>
              </div>

              <div>
                <Label htmlFor="order">Display Order</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={createOrUpdateTechStack.isPending || uploading}>
                  {uploading || createOrUpdateTechStack.isPending ? (
                    <><Loader2 className="mr-2 w-4 h-4 animate-spin" />Saving...</>
                  ) : (
                    <>{editingItem ? 'Update' : 'Create'}</>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search technologies..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : paginatedTechStack.length > 0 ? (
        <>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Order</TableHead>
                  <TableHead className="w-20">Icon</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="w-32 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedTechStack.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.order}</TableCell>
                    <TableCell>
                      {item.icon.startsWith('http') ? (
                        <Image src={item.icon} alt={item.name} width={32} height={32} className="object-contain" unoptimized />
                      ) : (
                        <span className="text-2xl">{item.icon}</span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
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
                              <DialogTitle>Delete Technology?</DialogTitle>
                              <DialogDescription>Are you sure you want to delete {item.name}?</DialogDescription>
                            </DialogHeader>
                            <div className="flex gap-2">
                              <DialogTrigger asChild>
                                <Button variant="outline" className="flex-1">Cancel</Button>
                              </DialogTrigger>
                              <Button variant="destructive" className="flex-1" onClick={() => deleteTechStack.mutate(item.id)}>
                                Delete
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredTechStack.length)} of {filteredTechStack.length} entries
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">
            {searchQuery ? 'No technologies found matching your search.' : 'No technologies yet. Add your first one!'}
          </p>
        </div>
      )}
    </div>
  );
}
