'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Loader2, Eye, EyeOff, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { usePagination, PaginatedResponse } from '@/lib/use-pagination';
import { SearchBar } from '@/components/search-bar';
import { PaginationControls } from '@/components/pagination-controls';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  published: boolean;
  featured: boolean;
  views: number;
  publishedAt: string | null;
  createdAt: string;
  category: {
    id: string;
    name: string;
    color: string | null;
  };
  user: {
    id: string;
    name: string | null;
  };
  _count?: {
    comments: number;
  };
}

export default function ArticlesPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pagination = usePagination(10);

  // Fetch articles
  const { data, isLoading } = useQuery<PaginatedResponse<Article>>({
    queryKey: ['articles', pagination.page, pagination.search],
    queryFn: async () => {
      const response = await fetch(`/api/articles?${pagination.getQueryParams()}`);
      if (!response.ok) throw new Error('Failed to fetch articles');
      return response.json();
    },
  });

  // Delete article mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/articles/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete article');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      toast.success('Article deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  const articles = data?.data || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Articles</h1>
          <p className="text-muted-foreground mt-1">
            Manage your blog articles
          </p>
        </div>
        <Link href="/admin/articles/editor">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Article
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <SearchBar
        value={pagination.searchInput}
        onChange={pagination.setSearchInput}
        onSubmit={pagination.handleSearch}
        onClear={pagination.handleClearSearch}
        placeholder="Search articles by title, excerpt, or tags..."
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Published</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {articles && articles.length > 0 ? (
                articles.map((article) => (
                  <TableRow key={article.id}>
                    <TableCell className="whitespace-normal align-top">
                      <div className="space-y-1 max-w-[320px]">
                        <div className="font-medium">{article.title}</div>
                        <div className="text-sm text-muted-foreground line-clamp-1 wrap-break-word">
                          {article.excerpt}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        style={{
                          backgroundColor: article.category.color + '20',
                          color: article.category.color || 'inherit',
                        }}
                      >
                        {article.category.name}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {article.published ? (
                          <Badge className="gap-1">
                            <Eye className="w-3 h-3" />
                            Published
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1">
                            <EyeOff className="w-3 h-3" />
                            Draft
                          </Badge>
                        )}
                        {article.featured && (
                          <Badge variant="default">Featured</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{article.views} views</Badge>
                    </TableCell>
                    <TableCell>
                      {article.publishedAt ? (
                        <span className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(article.publishedAt), {
                            addSuffix: true,
                          })}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="max-w-[220px] ml-auto overflow-x-auto">
                        <div className="flex gap-2 justify-end min-w-max">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/admin/comments?articleId=${article.id}`)}
                          className="relative"
                          title="View comments"
                        >
                          <MessageSquare className="w-4 h-4" />
                          {article._count && article._count.comments > 0 && (
                            <Badge
                              variant="secondary"
                              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                            >
                              {article._count.comments}
                            </Badge>
                          )}
                        </Button>
                        <Link href={`/articles/${article.slug}`}>
                          <Button variant="ghost" size="sm" title="View article">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Link href={`/admin/articles/editor?id=${article.id}`}>
                          <Button variant="ghost" size="sm" title="Edit article">
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(article.id, article.title)}
                          disabled={deleteMutation.isPending}
                          title="Delete article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    {pagination.search ? 'No articles found matching your search.' : 'No articles yet. Create your first article to get started.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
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
