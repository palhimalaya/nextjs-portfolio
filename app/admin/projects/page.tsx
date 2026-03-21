'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Loader2,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Github,
  FileEdit,
} from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePagination, PaginatedResponse } from '@/lib/use-pagination';
import { SearchBar } from '@/components/search-bar';
import { PaginationControls } from '@/components/pagination-controls';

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

export default function AdminProjectsPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pagination = usePagination(10);

  const { data, isLoading } = useQuery<PaginatedResponse<Project>>({
    queryKey: ['projects', pagination.page, pagination.search],
    queryFn: async () => {
      const res = await fetch(`/api/projects?${pagination.getQueryParams()}`);
      if (!res.ok) throw new Error('Failed to fetch projects');
      return res.json();
    },
  });

  const deleteProject = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete project');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted successfully!');
    },
    onError: () => {
      toast.error('Failed to delete project');
    },
  });

  const projects = data?.data || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Projects</h2>
          <p className="text-muted-foreground text-sm">
            Manage your portfolio projects
          </p>
        </div>
        <Link href="/admin/projects/editor">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Project
          </Button>
        </Link>
      </div>

      {/* Search */}
      <SearchBar
        value={pagination.searchInput}
        onChange={pagination.setSearchInput}
        onSubmit={pagination.handleSearch}
        onClear={pagination.handleClearSearch}
        placeholder="Search projects by title, description, or technology..."
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : projects && projects.length > 0 ? (
        <>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Image</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead className="hidden md:table-cell">Technologies</TableHead>
                  <TableHead className="hidden lg:table-cell">Links</TableHead>
                  <TableHead className="w-32 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div className="relative w-12 h-12 rounded overflow-hidden bg-muted">
                        {project.images[0] ? (
                          <Image
                            src={project.images[0]}
                            alt={project.title}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <FileEdit className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-normal align-top">
                      <div className="max-w-[320px]">
                        <div className="font-medium flex items-center gap-2">
                          {project.title}
                          {project.featured && (
                            <Badge variant="default" className="text-xs">Featured</Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground line-clamp-1 wrap-break-word mt-1">
                          {project.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {project.technologies.slice(0, 2).map((tech) => (
                          <Badge key={tech} variant="secondary" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                        {project.technologies.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{project.technologies.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex gap-2">
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="max-w-40 ml-auto overflow-x-auto">
                        <div className="flex justify-end gap-2 min-w-max">
                        <Link href={`/admin/projects/editor?id=${project.id}`}>
                          <Button variant="ghost" size="sm">
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Delete Project?</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to delete "{project.title}"? This action cannot be undone.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="flex gap-2 mt-4">
                              <DialogTrigger asChild>
                                <Button variant="outline" className="flex-1">Cancel</Button>
                              </DialogTrigger>
                              <Button 
                                variant="destructive" 
                                className="flex-1" 
                                onClick={() => deleteProject.mutate(project.id)}
                                disabled={deleteProject.isPending}
                              >
                                {deleteProject.isPending ? (
                                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting...</>
                                ) : (
                                  'Delete'
                                )}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <PaginationControls
            page={pagination.page}
            totalPages={totalPages}
            onPageChange={pagination.setPage}
          />
        </>
      ) : (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">
            {pagination.search ? 'No projects found matching your search.' : 'No projects yet. Create your first one!'}
          </p>
        </div>
      )}
    </div>
  );
}
