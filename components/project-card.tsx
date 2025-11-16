'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, Github, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Project {
  id: string;
  title: string;
  description: string;
  longDescription?: string | null;
  images: string[];
  demoUrl?: string | null;
  githubUrl?: string | null;
  technologies: string[];
  featured: boolean;
}

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group h-full"
    >
      <Card className="overflow-hidden border-2 hover:border-primary transition-all duration-300 h-full flex flex-col bg-card/50 backdrop-blur">
        {/* Image Section */}
        <Link href={`/projects/${project.id}`} className="block relative h-56 w-full overflow-hidden bg-muted">
          {project.images.length > 0 ? (
            <>
              <Image
                src={project.images[0]}
                alt={project.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
                unoptimized
              />
              <div className="absolute inset-0 bg-linear-to-t from-background/80 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </>
          ) : (
            <div className="flex items-center justify-center h-full bg-linear-to-br from-primary/10 via-primary/5 to-background">
              <div className="text-center p-6">
                <div className="text-6xl font-bold text-primary/20 mb-2">
                  {project.title.charAt(0).toUpperCase()}
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                  {project.title}
                </div>
              </div>
            </div>
          )}
          {project.featured && (
            <Badge className="absolute top-3 right-3 bg-linear-to-r from-yellow-500 to-orange-500 border-0 shadow-lg">
              ⭐ Featured
            </Badge>
          )}
        </Link>
        
        <CardHeader className="space-y-2">
          <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors">
            <Link href={`/projects/${project.id}`}>{project.title}</Link>
          </CardTitle>
          <CardDescription className="line-clamp-2 text-sm leading-relaxed">
            {project.description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col justify-between gap-4">
          {/* Technologies */}
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <Badge key={tech} variant="secondary" className="text-xs font-medium">
                {tech}
              </Badge>
            ))}
            {project.technologies.length > 4 && (
              <Badge variant="secondary" className="text-xs">
                +{project.technologies.length - 4}
              </Badge>
            )}
          </div>
          
          {/* Actions */}
          <div className="space-y-2">
            <Link href={`/projects/${project.id}`} className="block">
              <Button variant="default" className="w-full group/btn">
                View Project
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
            
            <div className="flex gap-2">
              {project.demoUrl && (
                <Link
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button variant="outline" size="sm" className="w-full">
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                    Demo
                  </Button>
                </Link>
              )}
              {project.githubUrl && (
                <Link
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button variant="outline" size="sm" className="w-full">
                    <Github className="w-3.5 h-3.5 mr-1.5" />
                    Code
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
