'use client';

import { useQuery } from '@tanstack/react-query';
import { ProjectCard } from './project-card';
import { Loader2 } from 'lucide-react';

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
  order: number;
  createdAt: string;
  updatedAt: string;
}

async function fetchProjects(): Promise<Project[]> {
  const response = await fetch('/api/projects');
  if (!response.ok) {
    throw new Error('Failed to fetch projects');
  }
  return response.json();
}

export function ProjectGrid() {
  const { data: projects, isLoading, error } = useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 min-h-[400px] flex items-center justify-center">
        <div>
          <p className="text-xl font-semibold mb-2">Failed to load projects</p>
          <p className="text-sm">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="text-center text-gray-500 dark:text-gray-400 min-h-[400px] flex items-center justify-center">
        <div>
          <p className="text-xl font-semibold mb-2">No projects yet</p>
          <p className="text-sm">Check back soon for updates!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project, index) => (
        <ProjectCard key={project.id} project={project} index={index} />
      ))}
    </div>
  );
}
