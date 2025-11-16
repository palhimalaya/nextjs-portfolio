'use client';

import { useState, useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ProjectCard } from './project-card';
import { ProjectFilters } from './project-filters';
import { useInfiniteScroll } from '@/lib/use-infinite-scroll';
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

interface ProjectsResponse {
  data: Project[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function ProjectGrid() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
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
    queryKey: ['projects', searchQuery, showFeaturedOnly, selectedTags],
    queryFn: async ({ pageParam = 1 }): Promise<ProjectsResponse> => {
      const params = new URLSearchParams({
        page: pageParam.toString(),
        pageSize: '9',
      });
      if (searchQuery) params.set('search', searchQuery);
      if (showFeaturedOnly) params.set('featured', 'true');
      if (selectedTags.length > 0) params.set('tags', selectedTags.join(','));

      const response = await fetch(`/api/projects?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch projects');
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
  const allProjects = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data]);

  // Fetch all projects to get available tags (separate query, cached)
  const { data: allProjectsData } = useQuery({
    queryKey: ['all-projects-tags'],
    queryFn: async () => {
      const response = await fetch('/api/projects?pageSize=1000');
      if (!response.ok) throw new Error('Failed to fetch projects');
      return response.json();
    },
    staleTime: 60000, // Cache for 1 minute
  });

  // Extract unique technologies from ALL projects
  const availableTags = useMemo(() => {
    if (!allProjectsData?.data || allProjectsData.data.length === 0) return [];
    const tags = new Set<string>();
    allProjectsData.data.forEach((project: Project) => {
      project.technologies.forEach((tech) => tags.add(tech));
    });
    return Array.from(tags).sort();
  }, [allProjectsData]);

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

  return (
    <div>
      <ProjectFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTags={selectedTags}
        onTagToggle={handleTagToggle}
        availableTags={availableTags}
        showFeaturedOnly={showFeaturedOnly}
        onFeaturedChange={setShowFeaturedOnly}
      />

      {isLoading ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
        </div>
      ) : allProjects.length === 0 ? (
        <div className="text-center text-gray-500 dark:text-gray-400 min-h-[400px] flex items-center justify-center">
          <div>
            <p className="text-xl font-semibold mb-2">No projects found</p>
            <p className="text-sm">
              {searchQuery || selectedTags.length > 0
                ? 'Try adjusting your filters'
                : 'Check back soon for updates!'}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>

          {/* Infinite scroll trigger */}
          <div ref={observerTarget} className="w-full py-8 flex justify-center">
            {isFetchingNextPage && (
              <Loader2 className="w-6 h-6 animate-spin text-gray-500" />
            )}
            {!hasNextPage && allProjects.length > 0 && (
              <p className="text-sm text-muted-foreground">
                No more projects to load
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
