'use client';

import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, Github, Calendar, Eye, Loader2 } from 'lucide-react';
import { CopyCodeBlocks } from '@/components/copy-code-button';
import { highlightCodeBlocks } from '@/lib/highlight';
import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';

interface PageProps {
  params: Promise<{ id: string }>;
}

interface Project {
  id: string;
  title: string;
  description: string;
  content: string | null;
  images: string[];
  demoUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  featured: boolean;
  views: number;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
}

interface RelatedProject {
  id: string;
  title: string;
  description: string;
  images: string[];
  technologies: string[];
}

interface ProjectResponse {
  project: Project;
  relatedProjects: RelatedProject[];
}

export default function ProjectDetailPage({ params }: PageProps) {
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);

  useEffect(() => {
    params.then(setResolvedParams);
  }, [params]);

  const { data, isLoading, error } = useQuery<ProjectResponse>({
    queryKey: ['project', resolvedParams?.id],
    queryFn: async () => {
      if (!resolvedParams?.id) throw new Error('No project ID');
      const response = await fetch(`/api/projects/${resolvedParams.id}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('NOT_FOUND');
        }
        throw new Error('Failed to fetch project');
      }
      return response.json();
    },
    enabled: !!resolvedParams?.id,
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

  const { project, relatedProjects } = data;

  return (
    <div className="min-h-screen bg-background">
      <CopyCodeBlocks />
      
      {/* Cover Image with Gradient Overlay */}
      {project.images.length > 0 && (
        <div className="relative w-full h-[400px] md:h-[500px]">
          <Image
            src={project.images[0]}
            alt={project.title}
            fill
            className="object-cover"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/50 to-transparent" />
        </div>
      )}

      <div className="container max-w-4xl mx-auto px-4 py-8">
        {/* Header with Back Button and Action Buttons */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/projects">
            <Button variant="ghost" size="sm" className="hover:-translate-x-1 transition-transform">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Projects
            </Button>
          </Link>
          
          {/* Action Buttons */}
          {(project.demoUrl || project.githubUrl) && (
            <div className="flex gap-2">
              {project.demoUrl && (
                <Link href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" className="gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Live Demo
                  </Button>
                </Link>
              )}
              {project.githubUrl && (
                <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Github className="w-4 h-4" />
                    Source
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Featured Badge */}
        {project.featured && (
          <Badge className="mb-4 bg-linear-to-r from-yellow-500 to-orange-500 border-0 text-white px-4 py-1.5">
            ⭐ Featured Project
          </Badge>
        )}

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-tight">
          {project.title}
        </h1>

        {/* Meta Information */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b">
          {project.user && (
            <div className="flex items-center gap-2">
              {project.user.image && (
                <Image
                  src={project.user.image}
                  alt={project.user.name || 'Author'}
                  width={32}
                  height={32}
                  className="rounded-full"
                  unoptimized
                />
              )}
              <span className="font-medium text-foreground">
                {project.user.name || 'Anonymous'}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{format(new Date(project.createdAt), 'MMM dd, yyyy')}</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            <span>{project.views} views</span>
          </div>
        </div>

        {/* Technologies Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {project.technologies.map((tech: string) => (
            <Badge key={tech} variant="outline" className="text-sm">
              #{tech}
            </Badge>
          ))}
        </div>

        {/* Description */}
        <p className="text-lg text-muted-foreground leading-relaxed mb-8">
          {project.description}
        </p>

        {/* Project Content */}
        {project.content && (
          <div className="mb-12">
            <div
              className="prose prose-lg dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: highlightCodeBlocks(project.content) }}
            />
          </div>
        )}

        {/* Image Gallery */}
        {project.images.length > 1 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Gallery</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.images.slice(1).map((image: string, index: number) => (
                <div
                  key={index}
                  className="relative aspect-video rounded-lg overflow-hidden border bg-muted hover:border-primary transition-colors group"
                >
                  <Image
                    src={image}
                    alt={`${project.title} - Image ${index + 2}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="mt-16 pt-12 border-t">
            <h2 className="text-2xl font-bold mb-6">Related Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedProjects.map((related) => (
                <Link
                  key={related.id}
                  href={`/projects/${related.id}`}
                  className="group block border rounded-lg overflow-hidden hover:border-primary transition-colors"
                >
                  {related.images.length > 0 ? (
                    <div className="relative aspect-video">
                      <Image
                        src={related.images[0]}
                        alt={related.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="relative aspect-video bg-linear-to-br from-primary/10 via-primary/5 to-background flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-4xl font-bold text-primary/30 mb-2">
                          {related.title.charAt(0)}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                      {related.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {related.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {related.technologies.slice(0, 3).map((tech: string) => (
                        <Badge key={tech} variant="outline" className="text-xs">
                          {tech}
                        </Badge>
                      ))}
                      {related.technologies.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{related.technologies.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
