'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Mail, Clock, CheckCircle2, Reply, Trash2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { usePagination, PaginatedResponse } from '@/lib/use-pagination';
import { SearchBar } from '@/components/search-bar';
import { PaginationControls } from '@/components/pagination-controls';

interface Contact {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'UNREAD' | 'READ' | 'REPLIED';
  createdAt: string;
}

interface ContactsResponse {
  contacts: Contact[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export default function ContactsPage() {
  const queryClient = useQueryClient();
  const pagination = usePagination(10);

  const { data, isLoading } = useQuery<PaginatedResponse<Contact>>({
    queryKey: ['contacts', pagination.page, pagination.search],
    queryFn: async () => {
      const res = await fetch(`/api/contact?${pagination.getQueryParams()}`);
      if (!res.ok) throw new Error('Failed to fetch contacts');
      return res.json();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/contact/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success('Status updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/contact/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete contact');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success('Contact deleted');
    },
    onError: () => {
      toast.error('Failed to delete contact');
    },
  });

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete the message from ${name}?`)) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UNREAD':
        return 'bg-blue-500';
      case 'READ':
        return 'bg-yellow-500';
      case 'REPLIED':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'UNREAD':
        return <Mail className="w-4 h-4" />;
      case 'READ':
        return <Clock className="w-4 h-4" />;
      case 'REPLIED':
        return <CheckCircle2 className="w-4 h-4" />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const contacts = data?.data || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Contact Messages</h2>
          <p className="text-muted-foreground">
            View and manage contact form submissions
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          Total: {data?.total || 0} messages
        </div>
      </div>

      {/* Search Bar */}
      <SearchBar
        value={pagination.searchInput}
        onChange={pagination.setSearchInput}
        onSubmit={pagination.handleSearch}
        onClear={pagination.handleClearSearch}
        placeholder="Search by name, email, or message..."
      />

      {contacts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Mail className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No contact messages yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {contacts.map((contact) => (
            <Card key={contact.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{contact.name}</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {contact.email}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(contact.status)}>
                      {getStatusIcon(contact.status)}
                      <span className="ml-1">{contact.status}</span>
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {contact.message}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t">
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(contact.createdAt), 'PPpp')}
                  </p>
                  <div className="flex gap-2">
                    {contact.status === 'UNREAD' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStatusMutation.mutate({ id: contact.id, status: 'READ' })
                        }
                      >
                        <Clock className="w-4 h-4 mr-1" />
                        Mark as Read
                      </Button>
                    )}
                    {contact.status !== 'REPLIED' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateStatusMutation.mutate({ id: contact.id, status: 'REPLIED' })
                        }
                      >
                        <Reply className="w-4 h-4 mr-1" />
                        Mark as Replied
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(`mailto:${contact.email}`, '_blank')}
                    >
                      <Mail className="w-4 h-4 mr-1" />
                      Reply
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(contact.id, contact.name)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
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
