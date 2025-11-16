'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Trash2, Check, X, Eye, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

interface Comment {
  id: string;
  content: string;
  isAnonymous: boolean;
  isApproved: boolean;
  createdAt: string;
  article: {
    id: string;
    title: string;
    slug: string;
  };
  user: {
    id: string;
    name: string | null;
    email: string;
  };
}

export default function CommentsManagementPage() {
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);
  const [filteredArticleId, setFilteredArticleId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  // Get articleId from URL params on mount
  useEffect(() => {
    const articleId = searchParams.get('articleId');
    if (articleId) {
      setFilteredArticleId(articleId);
    }
  }, [searchParams]);

  // Fetch all comments (with optional filter by article)
  const { data: comments, isLoading } = useQuery<Comment[]>({
    queryKey: ['admin-comments', filteredArticleId],
    queryFn: async () => {
      const url = filteredArticleId 
        ? `/api/admin/comments?articleId=${filteredArticleId}`
        : '/api/admin/comments';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch comments');
      return response.json();
    },
  });

  // Approve/Unapprove comment mutation
  const toggleApproveMutation = useMutation({
    mutationFn: async ({ id, isApproved }: { id: string; isApproved: boolean }) => {
      const response = await fetch(`/api/admin/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isApproved }),
      });
      if (!response.ok) throw new Error('Failed to update comment');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-comments'] });
      toast.success('Comment updated successfully');
    },
    onError: () => {
      toast.error('Failed to update comment');
    },
  });

  // Delete comment mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/comments/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete comment');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-comments'] });
      toast.success('Comment deleted successfully');
      setSelectedComment(null);
    },
    onError: () => {
      toast.error('Failed to delete comment');
    },
  });

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Loading comments...</div>
      </div>
    );
  }

  const pendingComments = comments?.filter(c => !c.isApproved) || [];
  const approvedComments = comments?.filter(c => c.isApproved) || [];
  
  // Get the article title from first comment if filtered
  const filteredArticleTitle = filteredArticleId && comments && comments.length > 0
    ? comments[0].article.title
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Comments Management</h1>
        <p className="text-muted-foreground mt-2">
          Manage article comments, approve or delete
        </p>
      </div>

      {/* Filter Banner */}
      {filteredArticleId && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1">
                  <MessageSquare className="w-3 h-3" />
                  Filtered
                </Badge>
                <span className="text-sm">
                  Showing comments for: <strong>{filteredArticleTitle || 'Selected Article'}</strong>
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilteredArticleId(null);
                  window.history.pushState({}, '', '/admin/comments');
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Clear Filter
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Comments</CardTitle>
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{comments?.length || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Badge variant="secondary">{pendingComments.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingComments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <Badge variant="default">{approvedComments.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedComments.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Comments Section */}
      {pendingComments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge variant="secondary">{pendingComments.length}</Badge>
              Pending Approval
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Article</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingComments.map((comment) => (
                  <TableRow key={comment.id}>
                    <TableCell>
                      <Link 
                        href={`/articles/${comment.article.slug}`}
                        className="text-primary hover:underline"
                        target="_blank"
                      >
                        {comment.article.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {comment.isAnonymous ? (
                        <span className="text-muted-foreground italic">Anonymous</span>
                      ) : (
                        <div>
                          <div className="font-medium">{comment.user.name || 'No name'}</div>
                          <div className="text-xs text-muted-foreground">{comment.user.email}</div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="max-w-md">
                      <p className="line-clamp-2 text-sm">{comment.content}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(comment.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedComment(comment)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => toggleApproveMutation.mutate({ id: comment.id, isApproved: true })}
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteMutation.mutate(comment.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* All Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle>All Comments</CardTitle>
        </CardHeader>
        <CardContent>
          {comments && comments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No comments yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Article</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comments?.map((comment) => (
                  <TableRow key={comment.id}>
                    <TableCell>
                      {comment.isApproved ? (
                        <Badge variant="default">
                          <Check className="w-3 h-3 mr-1" />
                          Approved
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          Pending
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link 
                        href={`/articles/${comment.article.slug}`}
                        className="text-primary hover:underline"
                        target="_blank"
                      >
                        {comment.article.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {comment.isAnonymous ? (
                        <span className="text-muted-foreground italic">Anonymous</span>
                      ) : (
                        <div>
                          <div className="font-medium">{comment.user.name || 'No name'}</div>
                          <div className="text-xs text-muted-foreground">{comment.user.email}</div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="max-w-md">
                      <p className="line-clamp-2 text-sm">{comment.content}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(comment.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedComment(comment)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleApproveMutation.mutate({ 
                            id: comment.id, 
                            isApproved: !comment.isApproved 
                          })}
                        >
                          {comment.isApproved ? (
                            <><X className="w-4 h-4 mr-1" /> Unapprove</>
                          ) : (
                            <><Check className="w-4 h-4 mr-1" /> Approve</>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteMutation.mutate(comment.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Comment Detail Dialog */}
      <Dialog open={!!selectedComment} onOpenChange={(open) => !open && setSelectedComment(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Comment Details</DialogTitle>
            <DialogDescription>
              Full comment information
            </DialogDescription>
          </DialogHeader>
          {selectedComment && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold">Article:</label>
                <Link 
                  href={`/articles/${selectedComment.article.slug}`}
                  className="text-primary hover:underline block mt-1"
                  target="_blank"
                >
                  {selectedComment.article.title}
                </Link>
              </div>
              <div>
                <label className="text-sm font-semibold">User:</label>
                <div className="mt-1">
                  {selectedComment.isAnonymous ? (
                    <span className="text-muted-foreground italic">Anonymous</span>
                  ) : (
                    <div>
                      <div>{selectedComment.user.name || 'No name'}</div>
                      <div className="text-sm text-muted-foreground">{selectedComment.user.email}</div>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold">Status:</label>
                <div className="mt-1">
                  {selectedComment.isApproved ? (
                    <Badge variant="default">Approved</Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold">Date:</label>
                <div className="mt-1 text-sm text-muted-foreground">
                  {formatDate(selectedComment.createdAt)}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold">Comment:</label>
                <div className="mt-1 p-4 bg-muted rounded-lg">
                  {selectedComment.content}
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  variant="default"
                  onClick={() => {
                    toggleApproveMutation.mutate({ 
                      id: selectedComment.id, 
                      isApproved: !selectedComment.isApproved 
                    });
                    setSelectedComment(null);
                  }}
                >
                  {selectedComment.isApproved ? 'Unapprove' : 'Approve'}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deleteMutation.mutate(selectedComment.id)}
                >
                  Delete
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSelectedComment(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
