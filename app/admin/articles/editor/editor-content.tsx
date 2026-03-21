'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/rich-text-editor';
import { HighlightedContent } from '@/components/highlighted-content';
import { CopyCodeBlocks } from '@/components/copy-code-button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Loader2, Upload, X, Eye, Edit, Save } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface Category {
  id: string;
  name: string;
  color: string | null;
}

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  categoryId: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  readTime: number | null;
}

interface ArticleDetailResponse {
  article: Article;
}

interface ArticleFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  categoryId: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  readTime: number | null;
}

export default function ArticleEditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const articleId = searchParams.get('id');
  const queryClient = useQueryClient();

  const [isPreview, setIsPreview] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<ArticleFormData>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: null,
    categoryId: '',
    tags: [],
    featured: false,
    published: false,
    readTime: null,
  });
  const [tagInput, setTagInput] = useState('');

  // Fetch categories
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    },
  });

  // Fetch article if editing
  const { data: article, isLoading: isLoadingArticle } = useQuery<Article>({
    queryKey: ['article', articleId],
    queryFn: async () => {
      const response = await fetch(`/api/articles/${articleId}`);
      if (!response.ok) throw new Error('Failed to fetch article');
      const data = await response.json();

      if (data?.article) {
        return (data as ArticleDetailResponse).article;
      }

      return data as Article;
    },
    enabled: !!articleId,
  });

  // Load article data into form
  useEffect(() => {
    if (article) {
      setFormData({
        title: article.title ?? '',
        slug: article.slug ?? '',
        excerpt: article.excerpt ?? '',
        content: article.content ?? '',
        coverImage: article.coverImage ?? null,
        categoryId: article.categoryId ?? '',
        tags: article.tags ?? [],
        featured: article.featured ?? false,
        published: article.published ?? false,
        readTime: article.readTime,
      });
    }
  }, [article]);

  // Image upload
  const handleImageUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('files', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const data = await response.json();
      // API returns { files: [{ url, key }] }
      setFormData((prev) => ({ ...prev, coverImage: data.files[0].url }));
      toast.success('Cover image uploaded');
    } catch (error) {
      toast.error('Failed to upload image');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data: ArticleFormData) => {
      const url = articleId ? `/api/articles/${articleId}` : '/api/articles';
      const method = articleId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save article');
      }

      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      queryClient.invalidateQueries({ queryKey: ['article', articleId] });
      toast.success(articleId ? 'Article updated' : 'Article created');
      if (!articleId) {
        router.push(`/admin/articles/editor?id=${data.id}`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.slug || !formData.excerpt || !formData.categoryId) {
      toast.error('Please fill in all required fields');
      return;
    }

    saveMutation.mutate(formData);
  };

  // Generate slug from title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), tagInput.trim()],
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((t) => t !== tag) || [],
    });
  };

  // Calculate read time
  useEffect(() => {
    if (formData.content) {
      const text = formData.content.replace(/<[^>]*>/g, '');
      const words = text.split(/\s+/).length;
      const minutes = Math.ceil(words / 200); // Average reading speed
      setFormData((prev) => ({ ...prev, readTime: minutes }));
    }
  }, [formData.content]);

  if (isLoadingArticle) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/articles">
              <Button type="button" variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="h-8 w-px bg-border" />
            <h1 className="text-2xl md:text-3xl font-bold">
              {articleId ? 'Edit Article' : 'New Article'}
            </h1>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={isPreview ? 'default' : 'outline'}
              onClick={() => setIsPreview(!isPreview)}
              className="gap-2"
            >
              {isPreview ? (
                <>
                  <Edit className="w-4 h-4" />
                  Edit
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Preview
                </>
              )}
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save
            </Button>
          </div>
        </div>

        {/* Preview Mode */}
        {isPreview ? (
          <div className="space-y-8">
            {formData.coverImage && (
              <div className="max-w-4xl mx-auto">
                <div className="relative aspect-video rounded-xl overflow-hidden border shadow-lg">
                  <Image
                    src={formData.coverImage}
                    alt={formData.title || 'Cover image'}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              </div>
            )}
            
            <div className="max-w-4xl mx-auto space-y-6">
              <div>
                {formData.categoryId && categories && (
                  <Badge
                    className="mb-4"
                    style={{
                      backgroundColor:
                        categories.find((c) => c.id === formData.categoryId)?.color + '20' || undefined,
                      color: categories.find((c) => c.id === formData.categoryId)?.color || undefined,
                    }}
                  >
                    {categories.find((c) => c.id === formData.categoryId)?.name}
                  </Badge>
                )}
                <h1 className="text-4xl font-bold mb-4">
                  {formData.title || 'Untitled Article'}
                </h1>
                <p className="text-xl text-muted-foreground mb-4">
                  {formData.excerpt || 'No excerpt provided'}
                </p>
                {formData.readTime && (
                  <p className="text-sm text-muted-foreground">
                    {formData.readTime} min read
                  </p>
                )}
              </div>

              {formData.tags && formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}

              {formData.content && (
                <Card className="p-6">
                  <CopyCodeBlocks />
                  <HighlightedContent
                    html={formData.content}
                    className="prose prose-lg dark:prose-invert max-w-none"
                  />
                </Card>
              )}
            </div>
          </div>
        ) : (
          /* Edit Mode */
          <div className="grid md:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-6">
              <Card className="p-6 space-y-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setFormData({
                        ...formData,
                        title,
                        slug: articleId ? formData.slug : generateSlug(title),
                      });
                    }}
                    placeholder="Enter article title"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="slug">Slug *</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="article-url-slug"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="excerpt">Excerpt *</Label>
                  <Textarea
                    id="excerpt"
                    value={formData.excerpt}
                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                    placeholder="Brief description of the article"
                    rows={3}
                    required
                  />
                </div>
              </Card>

              <Card className="p-6">
                <Label className="mb-4 block">Content *</Label>
                <RichTextEditor
                  content={formData.content || ''}
                  onChange={(content) => setFormData({ ...formData, content })}
                  placeholder="Write your article content here..."
                />
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="p-6 space-y-4">
                <h3 className="font-semibold">Settings</h3>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, categoryId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="published"
                    checked={formData.published}
                    onChange={(e) =>
                      setFormData({ ...formData, published: e.target.checked })
                    }
                    className="rounded"
                  />
                  <Label htmlFor="published" className="cursor-pointer">
                    Published
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={formData.featured}
                    onChange={(e) =>
                      setFormData({ ...formData, featured: e.target.checked })
                    }
                    className="rounded"
                  />
                  <Label htmlFor="featured" className="cursor-pointer">
                    Featured
                  </Label>
                </div>

                {formData.readTime && (
                  <p className="text-sm text-muted-foreground">
                    Estimated read time: {formData.readTime} minutes
                  </p>
                )}
              </Card>

              <Card className="p-6 space-y-4">
                <h3 className="font-semibold">Cover Image</h3>
                {formData.coverImage ? (
                  <div className="relative aspect-video rounded-lg overflow-hidden border group">
                    <Image
                      src={formData.coverImage}
                      alt="Cover"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, coverImage: null })}
                      className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <Label
                      htmlFor="cover-upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition"
                    >
                      {isUploading ? (
                        <Loader2 className="w-8 h-8 animate-spin" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Click to upload cover image
                          </span>
                        </>
                      )}
                    </Label>
                    <Input
                      id="cover-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />
                  </div>
                )}
              </Card>

              <Card className="p-6 space-y-4">
                <h3 className="font-semibold">Tags</h3>
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Add tag"
                  />
                  <Button type="button" onClick={handleAddTag} variant="outline">
                    Add
                  </Button>
                </div>
                {formData.tags && formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1">
                        #{tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
