'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Users, Mail, Shield, User, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import Image from 'next/image';
import { usePagination, PaginatedResponse } from '@/lib/use-pagination';
import { SearchBar } from '@/components/search-bar';
import { PaginationControls } from '@/components/pagination-controls';

interface UserType {
  id: string;
  name: string | null;
  email: string;
  role: 'USER' | 'ADMIN';
  emailVerified: string | null;
  image: string | null;
  createdAt: string;
}

export default function UsersPage() {
  const queryClient = useQueryClient();
  const pagination = usePagination(10);

  const { data, isLoading } = useQuery<PaginatedResponse<UserType>>({
    queryKey: ['users', pagination.page, pagination.search],
    queryFn: async () => {
      const res = await fetch(`/api/users?${pagination.getQueryParams()}`);
      if (!res.ok) throw new Error('Failed to fetch users');
      return res.json();
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error('Failed to update role');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User role updated successfully');
    },
    onError: () => {
      toast.error('Failed to update user role');
    },
  });

  const updateImageMutation = useMutation({
    mutationFn: async ({ userId, image }: { userId: string; image: string | null }) => {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update image');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Profile image updated successfully');
    },
    onError: () => {
      toast.error('Failed to update profile image');
    },
  });

  const handleImageUpload = async (userId: string, file: File) => {
    try {
      const formData = new FormData();
      formData.append('files', file);

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) {
        const error = await uploadRes.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await uploadRes.json();
      await updateImageMutation.mutateAsync({
        userId,
        image: data.files?.[0]?.url || null,
      });
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to upload image');
    }
  };

  const users = data?.data || [];
  const totalPages = data?.totalPages || 1;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Management</h2>
        <p className="text-muted-foreground">
          Manage user accounts and permissions
        </p>
      </div>

      {/* Search Bar */}
      <SearchBar
        value={pagination.searchInput}
        onChange={pagination.setSearchInput}
        onSubmit={pagination.handleSearch}
        onClear={pagination.handleClearSearch}
        placeholder="Search users by name or email..."
      />

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Users</CardDescription>
            <CardTitle className="text-3xl">{data?.total || 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Admins</CardDescription>
            <CardTitle className="text-3xl">
              {users.filter((u) => u.role === 'ADMIN').length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Regular Users</CardDescription>
            <CardTitle className="text-3xl">
              {users.filter((u) => u.role === 'USER').length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {users && users.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              {pagination.search ? 'No users found matching your search.' : 'No users yet'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {users?.map((user) => (
            <Card key={user.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                      <Image
                        src={user.image || '/profile.png'}
                        alt={user.name || 'User'}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="text-lg">
                        {user.name || 'Anonymous User'}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {user.email}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={user.role === 'ADMIN' ? 'default' : 'secondary'}
                    >
                      {user.role === 'ADMIN' ? (
                        <Shield className="w-3 h-3 mr-1" />
                      ) : (
                        <User className="w-3 h-3 mr-1" />
                      )}
                      {user.role}
                    </Badge>
                    <Select
                      value={user.role}
                      onValueChange={(role) =>
                        updateRoleMutation.mutate({ userId: user.id, role })
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USER">User</SelectItem>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <span>
                      Joined {format(new Date(user.createdAt), 'PPP')}
                    </span>
                    {user.emailVerified && (
                      <Badge variant="outline" className="text-green-600">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUpload(user.id, file);
                            e.currentTarget.value = '';
                          }
                        }}
                      />
                      <Button type="button" size="sm" variant="outline" asChild>
                        <span>Upload Photo</span>
                      </Button>
                    </label>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={!user.image}
                      onClick={() => updateImageMutation.mutate({ userId: user.id, image: null })}
                    >
                      Use Default
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      <PaginationControls
        page={pagination.page}
        totalPages={totalPages}
        onPageChange={pagination.setPage}
      />
    </div>
  );
}
