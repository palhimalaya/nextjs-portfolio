'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/rich-text-editor';
import { CopyCodeBlocks } from '@/components/copy-code-button';
import { HighlightedContent } from '@/components/highlighted-content';
import { ArrowLeft, Loader2, Upload, X, Image as ImageIcon, Eye, Edit } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface Project {
  id: string;
  title: string;
  description: string;
  longDescription?: string | null;
  content?: string | null;
  images: string[];
  demoUrl?: string | null;
  githubUrl?: string | null;
  technologies: string[];
  featured: boolean;
}

const initialFormData = {
  title: '',
  description: '',
  longDescription: '',
  content: '',
  images: [] as string[],
  demoUrl: '',
  githubUrl: '',
  technologies: '',
  featured: false,
};

export default function ProjectEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams?.get('id');
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState(initialFormData);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  // Fetch project if editing
  const { data: project, isLoading: loadingProject } = useQuery<Project>({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });
      if (!res.ok) throw new Error('Failed to fetch project');
      return res.json();
    },
    enabled: !!projectId,
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't keep in cache
  });

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title,
        description: project.description,
        longDescription: project.longDescription || '',
        content: project.content || '',
        images: project.images,
        demoUrl: project.demoUrl || '',
        githubUrl: project.githubUrl || '',
        technologies: project.technologies.join(', '),
        featured: project.featured,
      });
    }
  }, [project]);

  const uploadFiles = async (files: File[]): Promise<string[]> => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) throw new Error('Upload failed');
    const data = await response.json();
    return data.files.map((f: { url: string }) => f.url);
  };

  const saveProject = useMutation({
    mutationFn: async (data: typeof formData) => {
      const url = projectId ? `/api/projects/${projectId}` : '/api/projects';
      const method = projectId ? 'PATCH' : 'POST';
      
      const payload = {
        ...data,
        technologies: data.technologies
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Save failed:', errorData);
        throw new Error('Failed to save project');
      }
      const result = await response.json();
      return result;
    },
    onSuccess: (data) => {
      // Invalidate both the projects list AND the specific project cache
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      // Also set the updated data directly to avoid stale cache
      if (projectId) {
        queryClient.setQueryData(['project', projectId], data);
      }
      toast.success(projectId ? 'Project updated!' : 'Project created!');
      router.push('/admin/projects');
    },
    onError: () => {
      toast.error('Failed to save project');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      let imageUrls = formData.images;

      if (files.length > 0) {
        setUploading(true);
        imageUrls = await uploadFiles(files);
        setUploading(false);
      }

      const dataToSave = {
        ...formData,
        images: imageUrls,
      };
      saveProject.mutate(dataToSave);
    } catch (error) {
      setUploading(false);
      toast.error('Failed to upload images');
    }
  };

  const removeImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    });
  };

  if (loadingProject) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container max-w-5xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 bg-background border rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-4">
            <Link href="/admin/projects">
              <Button variant="ghost" size="sm" className="hover:-translate-x-1 transition-transform">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="h-8 w-px bg-border" />
            <h1 className="text-2xl md:text-3xl font-bold">
              {projectId ? 'Edit Project' : 'Create New Project'}
            </h1>
          </div>
          <Button
            type="button"
            variant={isPreview ? "default" : "outline"}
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
        </div>

        {/* Preview Mode */}
        {isPreview ? (
          <div className="space-y-8">
            {/* Preview Header */}
            <div className="text-center space-y-4">
              {formData.featured && (
                <Badge variant="default" className="mb-2">Featured Project</Badge>
              )}
              <h1 className="text-3xl md:text-4xl font-bold">{formData.title || 'Untitled Project'}</h1>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                {formData.description || 'No description provided'}
              </p>
            </div>

            {/* Preview Main Image */}
            {formData.images.length > 0 && (
              <div className="max-w-4xl mx-auto">
                <div className="relative aspect-video rounded-xl overflow-hidden border shadow-lg">
                  <Image
                    src={formData.images[0]}
                    alt={formData.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              </div>
            )}

            {/* Preview Content */}
            <div className="max-w-4xl mx-auto space-y-8">
              {formData.longDescription && (
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Overview</h2>
                  <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {formData.longDescription}
                  </p>
                </Card>
              )}

              {formData.content && (
                <Card className="p-6">
                  <CopyCodeBlocks />
                  <HighlightedContent
                    html={formData.content}
                    className="prose prose-sm dark:prose-invert max-w-none"
                  />
                </Card>
              )}

              {/* Preview Info Card */}
              <Card className="p-6 space-y-6">
                {formData.technologies && (
                  <div>
                    <h3 className="font-semibold mb-3">Technologies Used</h3>
                    <div className="flex flex-wrap gap-2">
                      {formData.technologies.split(',').map((tech, i) => (
                        <Badge key={i} variant="secondary">
                          {tech.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {(formData.demoUrl || formData.githubUrl) && (
                  <div>
                    <h3 className="font-semibold mb-3">Project Links</h3>
                    <div className="flex gap-3">
                      {formData.demoUrl && (
                        <Button variant="default" size="sm" asChild>
                          <a href={formData.demoUrl} target="_blank" rel="noopener noreferrer">
                            View Demo
                          </a>
                        </Button>
                      )}
                      {formData.githubUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={formData.githubUrl} target="_blank" rel="noopener noreferrer">
                            View Code
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </Card>

              {/* Preview Gallery */}
              {formData.images.length > 1 && (
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">Gallery</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {formData.images.slice(1).map((url, index) => (
                      <div key={index} className="relative aspect-video rounded-lg overflow-hidden border">
                        <Image
                          src={url}
                          alt={`Gallery ${index + 1}`}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>
        ) : (
          /* Edit Mode - Form */
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <section className="border rounded-lg p-6 space-y-6 bg-background shadow-sm">
            <div>
              <h2 className="text-xl font-semibold mb-1">Basic Information</h2>
              <p className="text-sm text-muted-foreground">Essential project details</p>
            </div>
            
            <div>
              <Label htmlFor="title" className="text-base font-medium">Project Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="My Awesome Project"
                required
                className="mt-2 h-12 text-base"
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-base font-medium">Short Description *</Label>
              <Textarea
                id="description"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="A brief description that appears on project cards (1-2 sentences)"
                required
                className="mt-2 text-base"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Keep it concise - this appears on the project card
              </p>
            </div>

            <div>
              <Label htmlFor="longDescription" className="text-base font-medium">Detailed Description</Label>
              <Textarea
                id="longDescription"
                rows={5}
                value={formData.longDescription}
                onChange={(e) => setFormData({ ...formData, longDescription: e.target.value })}
                placeholder="A more detailed overview of the project (2-3 paragraphs)"
                className="mt-2 text-base"
              />
              <p className="text-xs text-muted-foreground mt-2">
                This appears in the Overview section of the project detail page
              </p>
            </div>
          </section>

          {/* Rich Content */}
          <section className="border rounded-lg p-6 space-y-4 bg-background shadow-sm">
            <div>
              <h2 className="text-xl font-semibold mb-1">Rich Content</h2>
              <p className="text-sm text-muted-foreground">
                Write detailed project information with formatting, images, lists, and more
              </p>
            </div>
            <RichTextEditor
              content={formData.content}
              onChange={(content: string) => setFormData({ ...formData, content })}
              placeholder="Describe the project's features, technical challenges, solutions, and key outcomes..."
            />
          </section>

          {/* Images */}
          <section className="border rounded-lg p-6 space-y-4 bg-background shadow-sm">
            <div>
              <h2 className="text-xl font-semibold mb-1">Project Images *</h2>
              <p className="text-sm text-muted-foreground">
                Upload project screenshots or mockups. The first image will be used as the cover.
              </p>
            </div>

            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors bg-muted/50">
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-10 h-10 text-muted-foreground" />
                <span className="text-sm font-medium">Click to upload images</span>
                <span className="text-xs text-muted-foreground">
                  PNG, JPG, WebP (max 10MB each)
                </span>
              </div>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {files.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ImageIcon className="w-4 h-4" />
                <span>{files.length} new image(s) selected</span>
              </div>
            )}

            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {formData.images.map((url, index) => (
                  <div key={index} className="relative group">
                    <div className="relative aspect-video rounded-lg overflow-hidden border bg-muted">
                      <Image
                        src={url}
                        alt={`Preview ${index + 1}`}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {index === 0 && (
                      <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Links & Meta */}
          <section className="border rounded-lg p-6 space-y-6 bg-background shadow-sm">
            <div>
              <h2 className="text-xl font-semibold mb-1">Links & Details</h2>
              <p className="text-sm text-muted-foreground">Project URLs and metadata</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="demoUrl" className="text-base font-medium">Live Demo URL</Label>
                <Input
                  id="demoUrl"
                  type="url"
                  placeholder="https://example.com"
                  value={formData.demoUrl}
                  onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                  className="mt-2 h-12"
                />
              </div>

              <div>
                <Label htmlFor="githubUrl" className="text-base font-medium">GitHub Repository URL</Label>
                <Input
                  id="githubUrl"
                  type="url"
                  placeholder="https://github.com/username/repo"
                  value={formData.githubUrl}
                  onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                  className="mt-2 h-12"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="technologies" className="text-base font-medium">Technologies Used *</Label>
              <Input
                id="technologies"
                placeholder="Next.js, React, TypeScript, Tailwind CSS"
                value={formData.technologies}
                onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                required
                className="mt-2 h-12"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Separate with commas
              </p>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
              <input
                type="checkbox"
                id="featured"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-5 h-5 rounded border-gray-300"
              />
              <div>
                <Label htmlFor="featured" className="cursor-pointer font-medium text-base">
                  Mark as Featured Project
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Featured projects appear at the top with a special badge
                </p>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="sticky bottom-4 bg-background/95 backdrop-blur border rounded-lg p-4 shadow-lg flex gap-3">
            <Link href="/admin/projects" className="flex-1">
              <Button type="button" variant="outline" className="w-full" size="lg">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              className="flex-1"
              size="lg"
              disabled={saveProject.isPending || uploading}
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Uploading Images...
                </>
              ) : saveProject.isPending ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>{projectId ? 'Update Project' : 'Create Project'}</>
              )}
            </Button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
