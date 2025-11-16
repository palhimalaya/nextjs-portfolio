'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Loader2, MessageSquare, Trash2, User } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import Link from 'next/link';
import Image from 'next/image';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isAnonymous: boolean;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface CommentsResponse {
  comments: Comment[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface CommentsProps {
  articleSlug: string;
}

export default function Comments({ articleSlug }: CommentsProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const { data, isLoading } = useQuery<CommentsResponse>({
    queryKey: ['comments', articleSlug, page],
    queryFn: async () => {
      const res = await fetch(
        `/api/articles/${articleSlug}/comments?page=${page}&pageSize=20`
      );
      if (!res.ok) throw new Error('Failed to fetch comments');
      return res.json();
    },
  });

  const postCommentMutation = useMutation({
    mutationFn: async (data: { content: string; isAnonymous: boolean }) => {
      const res = await fetch(`/api/articles/${articleSlug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to post comment');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', articleSlug] });
      setContent('');
      setIsAnonymous(false);
      toast.success('Comment posted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to delete comment');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', articleSlug] });
      toast.success('Comment deleted successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }
    postCommentMutation.mutate({ content, isAnonymous });
  };

  const handleDeleteComment = (commentId: string) => {
    if (confirm('Are you sure you want to delete this comment?')) {
      deleteCommentMutation.mutate(commentId);
    }
  };

  const canDeleteComment = (comment: Comment) => {
    if (!session?.user) return false;
    return (
      session.user.role === 'ADMIN' || session.user.id === comment.user.id
    );
  };

  const comments = data?.comments || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-6 h-6" />
        <h2 className="text-2xl font-bold">
          Comments {data && `(${data.total})`}
        </h2>
      </div>

      {/* Comment Form */}
      {session ? (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handlePostComment} className="space-y-4">
              <Textarea
                placeholder="Write your comment..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[120px]"
                maxLength={5000}
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="anonymous"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <label htmlFor="anonymous" className="text-sm cursor-pointer">
                    Post anonymously
                  </label>
                </div>
                <Button
                  type="submit"
                  disabled={postCommentMutation.isPending || !content.trim()}
                >
                  {postCommentMutation.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Post Comment
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">
              You need to be logged in to comment.
            </p>
            <Link href="/sign-in">
              <Button>Sign In to Comment</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Comments List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No comments yet. Be the first to comment!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <Card key={comment.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {comment.user.image && !comment.isAnonymous ? (
                      <Image
                        src={comment.user.image}
                        alt={comment.user.name || 'User'}
                        width={40}
                        height={40}
                        className="rounded-full"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <User className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">
                          {comment.user.name || 'Anonymous'}
                        </p>
                        {comment.isAnonymous && (
                          <Badge variant="secondary" className="text-xs">
                            Anonymous
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(comment.createdAt), 'PPp')}
                      </p>
                    </div>
                  </div>
                  {canDeleteComment(comment) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteComment(comment.id)}
                      disabled={deleteCommentMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{comment.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
