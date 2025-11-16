'use client';

import { useState, useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ArticleFilters } from './article-filters';
import { useInfiniteScroll } from '@/lib/use-infinite-scroll';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Calendar, Clock } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  featured: boolean;
  published: boolean;
  publishedAt: Date | null;
  readTime: number | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  author: {
    id: string;
    name: string | null;
    email: string;
  };
  _count: {
    comments: number;
  };
}

interface ArticlesResponse {
  data: Article[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface ArticleGridProps {
  initialCategories: Array<{ id: string; name: string; slug: string }>;
}

export function ArticleGrid({ initialCategories }: ArticleGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  // Use React Query's infinite query with server-side filtering
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useInfiniteQuery({
    queryKey: ['articles', searchQuery, selectedCategory, showFeaturedOnly, selectedTags],
    queryFn: async ({ pageParam = 1 }): Promise<ArticlesResponse> => {
      const params = new URLSearchParams({
        page: pageParam.toString(),
        pageSize: '9',
      });
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory) params.set('categoryId', selectedCategory);
      if (showFeaturedOnly) params.set('featured', 'true');
      if (selectedTags.length > 0) {
        selectedTags.forEach(tag => params.append('tag', tag));
      }

      const response = await fetch(`/api/articles?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch articles');
      }
      return response.json();
    },
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages
        ? lastPage.page + 1
        : undefined;
    },
    initialPageParam: 1,
    staleTime: 30000,
  });

  // Flatten all pages into single array
  const allArticles = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data]);

  // Fetch all articles to get available tags (separate query, cached)
  const { data: allArticlesData } = useQuery({
    queryKey: ['all-articles-tags'],
    queryFn: async () => {
      const response = await fetch('/api/articles?pageSize=1000');
      if (!response.ok) throw new Error('Failed to fetch articles');
      return response.json();
    },
    staleTime: 60000, // Cache for 1 minute
  });

  // Extract unique tags from ALL articles
  const availableTags = useMemo(() => {
    if (!allArticlesData?.data || allArticlesData.data.length === 0) return [];
    const tags = new Set<string>();
    allArticlesData.data.forEach((article: Article) => {
      article.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [allArticlesData]);

  // Infinite scroll observer
  const observerTarget = useInfiniteScroll({
    onLoadMore: () => {
      if (hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    hasMore: hasNextPage ?? false,
    isLoading: isFetchingNextPage,
  });

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (error) {
    return (
      <div className="text-center text-red-500 min-h-[400px] flex items-center justify-center">
        <div>
          <p className="text-xl font-semibold mb-2">Failed to load articles</p>
          <p className="text-sm">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ArticleFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTags={selectedTags}
        onTagToggle={handleTagToggle}
        availableTags={availableTags}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categories={initialCategories}
        showFeaturedOnly={showFeaturedOnly}
        onFeaturedChange={setShowFeaturedOnly}
      />

      {isLoading ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
        </div>
      ) : allArticles.length === 0 ? (
        <div className="text-center text-gray-500 dark:text-gray-400 min-h-[400px] flex items-center justify-center">
          <div>
            <p className="text-xl font-semibold mb-2">No articles found</p>
            <p className="text-sm">
              {searchQuery || selectedTags.length > 0 || selectedCategory
                ? 'Try adjusting your filters'
                : 'Check back soon for new content!'}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allArticles.map((article) => (
              <Link key={article.id} href={`/articles/${article.slug}`}>
                <Card className="h-full hover:shadow-lg transition-shadow duration-300 cursor-pointer overflow-hidden group">
                  {article.coverImage ? (
                    <div className="relative w-full h-48 overflow-hidden">
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="relative w-full h-48 overflow-hidden bg-linear-to-br from-primary/10 via-primary/5 to-background flex items-center justify-center">
                      <div className="text-center p-6">
                        <div className="text-6xl font-bold text-primary/20 mb-2">
                          {article.title.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-sm text-muted-foreground font-medium line-clamp-2 px-4">
                          {article.title}
                        </div>
                      </div>
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {article.featured && (
                        <Badge variant="default" className="text-xs">
                          Featured
                        </Badge>
                      )}
                      {article.category && (
                        <Badge variant="outline" className="text-xs">
                          {article.category.name}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                      {article.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {article.excerpt && (
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                        {article.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                      {article.readTime && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{article.readTime} min read</span>
                        </div>
                      )}
                    </div>
                    {article.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {article.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {article.tags.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{article.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Infinite scroll trigger */}
          <div ref={observerTarget} className="w-full py-8 flex justify-center">
            {isFetchingNextPage && (
              <Loader2 className="w-6 h-6 animate-spin text-gray-500" />
            )}
            {!hasNextPage && allArticles.length > 0 && (
              <p className="text-sm text-muted-foreground">
                No more articles to load
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
