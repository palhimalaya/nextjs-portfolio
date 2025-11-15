import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { CopyCodeBlocks } from '@/components/copy-code-button';
import { highlightCodeBlocks } from '@/lib/highlight';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getProject(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
  });

  if (!project) {
    return null;
  }

  return project;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <CopyCodeBlocks />
      <div className="container max-w-5xl mx-auto px-4 py-8 md:py-16">
        {/* Back Button */}
        <Link href="/#projects">
          <Button variant="ghost" size="sm" className="mb-8 hover:-translate-x-1 transition-transform">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Button>
        </Link>

        {/* Header Section */}
        <div className="space-y-6 mb-12">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight flex-1">
                {project.title}
              </h1>
              {project.featured && (
                <Badge className="bg-linear-to-r from-yellow-500 to-orange-500 border-0 text-white px-4 py-1.5 shrink-0">
                  ⭐ Featured
                </Badge>
              )}
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {project.description}
            </p>
          </div>
          
          {/* Technologies */}
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech: string) => (
              <Badge key={tech} variant="secondary" className="px-3 py-1">
                {tech}
              </Badge>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-4">
            {project.demoUrl && (
              <Link href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="gap-2">
                  <ExternalLink className="w-4 h-4" />
                  Live Demo
                </Button>
              </Link>
            )}
            {project.githubUrl && (
              <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="lg" className="gap-2">
                  <Github className="w-4 h-4" />
                  View Source
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Main Image */}
        {project.images.length > 0 && (
          <div className="mb-12">
            <div className="relative aspect-video max-w-4xl mx-auto rounded-xl overflow-hidden border-2 shadow-xl">
              <Image
                src={project.images[0]}
                alt={project.title}
                fill
                className="object-cover"
                priority
                unoptimized
              />
            </div>
          </div>
        )}

        {/* Content - Single Column */}
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Long Description */}
          {project.longDescription && (
            <section>
              <h2 className="text-2xl font-bold mb-4">Overview</h2>
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {project.longDescription}
                </p>
              </div>
            </section>
          )}

          {/* Rich Content */}
          {project.content && (
            <section>
              <h2 className="text-2xl font-bold mb-4">Details</h2>
              <div
                className="prose prose-lg dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: highlightCodeBlocks(project.content) }}
              />
            </section>
          )}

          {/* Image Gallery */}
          {project.images.length > 1 && (
            <section>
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

          {/* Project Info */}
          <section className="border rounded-lg p-6 bg-muted/50">
            <h3 className="text-lg font-semibold mb-4">Project Information</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Technologies</p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech: string) => (
                    <Badge key={tech} variant="secondary">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
              
              {(project.demoUrl || project.githubUrl) && (
                <div className="flex flex-wrap gap-3 pt-4 border-t">
                  {project.demoUrl && (
                    <Link 
                      href={project.demoUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <Button>
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Live Demo
                      </Button>
                    </Link>
                  )}
                  {project.githubUrl && (
                    <Link 
                      href={project.githubUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline">
                        <Github className="w-4 h-4 mr-2" />
                        View Code
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Back to Projects */}
        <div className="mt-16 pt-8 border-t flex justify-center max-w-4xl mx-auto">
          <Link href="/#projects">
            <Button variant="outline" size="lg">
              <ArrowLeft className="w-4 h-4 mr-2" />
              View All Projects
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
