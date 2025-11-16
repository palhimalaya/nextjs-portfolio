'use client';

import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Eye, Calendar, Loader2 } from 'lucide-react';
import { highlightCodeBlocks } from '@/lib/highlight';
import { CopyCodeBlocks } from '@/components/copy-code-button';
import { formatDistanceToNow, format } from 'date-fns';
import Comments from '@/components/comments';
import { useQuery } from '@tanstack/react-query';

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  views: number;
  readTime: number | null;
  publishedAt: string;
  createdAt: string;
  tags: string[];
  featured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    color: string | null;
  };
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface RelatedArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  publishedAt: string;
  views: number;
  category: {
    id: string;
    name: string;
    color: string | null;
  };
}

interface ArticleResponse {
  article: Article;
  relatedArticles: RelatedArticle[];
}

export default function ArticlePage({ params }: PageProps) {
  const [resolvedParams, setResolvedParams] = useState<{ slug: string } | null>(null);

  useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  const { data, isLoading, error } = useQuery<ArticleResponse>({
    queryKey: ['article', resolvedParams?.slug],
    queryFn: async () => {
      if (!resolvedParams?.slug) throw new Error('No article slug');
      const response = await fetch(`/api/articles/${resolvedParams.slug}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('NOT_FOUND');
        }
        throw new Error('Failed to fetch article');
      }
      return response.json();
    },
    enabled: !!resolvedParams?.slug,
  });

  if (error?.message === 'NOT_FOUND') {
    notFound();
  }

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const { article, relatedArticles } = data;

  return (
    <div className="min-h-screen bg-background">
      <CopyCodeBlocks />
      
      {/* Cover Image */}
      {article.coverImage && (
        <div className="relative w-full h-[400px] md:h-[500px]">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            className="object-cover"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/50 to-transparent" />
        </div>
      )}

      <div className="container max-w-4xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/articles">
          <Button variant="ghost" size="sm" className="mb-8 hover:-translate-x-1 transition-transform">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Articles
          </Button>
        </Link>

        {/* Article Header */}
        <article className="space-y-6 mb-12">
          <div className="flex items-center gap-2">
            <Link href={`/articles?category=${article.category.slug}`}>
              <Badge
                variant="secondary"
                className="cursor-pointer hover:opacity-80 transition"
                style={{
                  backgroundColor: article.category.color + '20' || undefined,
                  color: article.category.color || undefined,
                }}
              >
                {article.category.name}
              </Badge>
            </Link>
            {article.featured && (
              <Badge className="bg-yellow-500 text-black">Featured</Badge>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            {article.title}
          </h1>

          <p className="text-xl text-muted-foreground leading-relaxed">
            {article.excerpt}
          </p>

          {/* Article Meta */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground py-6 border-y">
            {article.user.image && article.user.name && (
              <div className="flex items-center gap-2">
                <Image
                  src={article.user.image}
                  alt={article.user.name}
                  width={32}
                  height={32}
                  className="rounded-full"
                  unoptimized
                />
                <span className="font-medium">{article.user.name}</span>
              </div>
            )}
            {article.publishedAt && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{format(new Date(article.publishedAt), 'MMMM d, yyyy')}</span>
              </div>
            )}
            {article.readTime && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{article.readTime} min read</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              <span>{article.views} views</span>
            </div>
          </div>

          {/* Tags */}
          {article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </article>

        {/* Article Content */}
        <div
          className="prose prose-lg dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: highlightCodeBlocks(article.content) }}
        />

        {/* Comments Section */}
        <div className="mt-16 pt-8 border-t">
          <Comments articleSlug={article.slug} />
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="mt-16 pt-8 border-t">
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedArticles.map((related) => (
                <Link key={related.id} href={`/articles/${related.slug}`}>
                  <div className="group space-y-3">
                    {related.coverImage && (
                      <div className="relative aspect-video rounded-lg overflow-hidden">
                        <Image
                          src={related.coverImage}
                          alt={related.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                          unoptimized
                        />
                      </div>
                    )}
                    <Badge
                      variant="secondary"
                      className="text-xs"
                      style={{
                        backgroundColor: related.category.color + '20' || undefined,
                        color: related.category.color || undefined,
                      }}
                    >
                      {related.category.name}
                    </Badge>
                    <h3 className="font-semibold group-hover:text-primary transition line-clamp-2">
                      {related.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Back to Articles */}
        <div className="mt-16 pt-8 border-t flex justify-center">
          <Link href="/articles">
            <Button variant="outline" size="lg">
              <ArrowLeft className="w-4 h-4 mr-2" />
              View All Articles
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
