'use client';

import { useQuery } from '@tanstack/react-query';
import { ProjectCard } from '@/components/project-card';
import { ExperienceSection } from '@/components/experience-section';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowRight, Code2, Palette, Rocket, Briefcase, Calendar, BookOpen, Loader2, MapPin } from 'lucide-react';
import Image from 'next/image';

interface TechStack {
  id: string;
  name: string;
  icon: string;
  color: string | null;
  order: number;
}

interface Position {
  id: string;
  title: string;
  employmentType: string | null;
  startDate: string;
  endDate: string | null;
  description: string;
  skills: string[];
  order: number;
}

interface Company {
  id: string;
  name: string;
  logo: string | null;
  location: string | null;
  order: number;
  positions: Position[];
}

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

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  publishedAt: Date | null;
  readTime: number | null;
  createdAt: Date;
  category: {
    id: string;
    name: string;
  } | null;
  user: {
    id: string;
    name: string | null;
  };
}

interface HomeData {
  techStack: TechStack[];
  companies: Company[];
  latestProjects: Project[];
  latestArticles: Article[];
  profileImage: string | null;
  heroStats: {
    projectsBuiltValue: string;
    yearsExperienceValue: string;
    clientFocusValue: string;
  };
}

export default function Home() {
  const { data, isLoading, isError } = useQuery<HomeData>({
    queryKey: ['homepage-data'],
    queryFn: async () => {
      const response = await fetch('/api/home');
      if (!response.ok) throw new Error('Failed to fetch homepage data');
      return response.json();
    },
    staleTime: 60000, // Cache for 1 minute
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-semibold mb-2 text-red-500">Failed to load page</p>
          <p className="text-sm text-muted-foreground">Please try refreshing the page</p>
        </div>
      </div>
    );
  }

  const { techStack, companies, latestProjects, latestArticles, profileImage, heroStats } = data;

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/40">
          <div className="absolute inset-0 -z-10 bg-linear-to-br from-sky-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900" />
          <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl -z-10" />
          <div className="absolute -bottom-48 -right-24 h-112 w-md rounded-full bg-blue-500/15 blur-3xl -z-10" />

          <div className="container mx-auto px-4 py-16 md:py-24 lg:py-28">
            <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
              <div className="animate-fade-in">
                <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground backdrop-blur">
                  <MapPin className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                  Based in Nepal, building worldwide
                </div>

                <h1 className="mt-6 max-w-2xl text-balance text-4xl font-semibold leading-[0.98] tracking-tight md:text-6xl">
                  Building products that are
                  <span className="font-display mt-1 block text-[1.14em] font-normal leading-[0.95] text-cyan-700 dark:text-cyan-400">
                    Fast. Intuitive. Reliable.
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                  I design and ship full-stack experiences with clean architecture, polished interaction,
                  and business-focused outcomes.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button size="lg" className="text-base sm:min-w-44" asChild>
                    <Link href="#projects">
                      Explore Projects
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="text-base sm:min-w-44" asChild>
                    <Link href="/contact">Start a Project</Link>
                  </Button>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-3 sm:max-w-md sm:gap-4">
                  <div className="rounded-xl border border-border/50 bg-background/70 p-3 backdrop-blur">
                    <p className="text-2xl font-semibold text-foreground md:text-3xl">{heroStats.projectsBuiltValue}</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">Projects Built</p>
                  </div>
                  <div className="rounded-xl border border-border/50 bg-background/70 p-3 backdrop-blur">
                    <p className="text-2xl font-semibold text-foreground md:text-3xl">{heroStats.yearsExperienceValue}</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">Years Experience</p>
                  </div>
                  <div className="rounded-xl border border-border/50 bg-background/70 p-3 backdrop-blur">
                    <p className="text-2xl font-semibold text-foreground md:text-3xl">{heroStats.clientFocusValue}</p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">Client Focus</p>
                  </div>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-sm animate-slide-up lg:max-w-md">
                <div className="absolute -inset-4 rounded-4xl bg-linear-to-tr from-cyan-500/20 via-blue-500/10 to-transparent blur-2xl" />
                <div className="relative overflow-hidden rounded-4xl border border-white/40 bg-background/80 p-3 shadow-2xl backdrop-blur dark:border-white/10">
                  <div className="relative aspect-4/5 overflow-hidden rounded-3xl">
                    <Image
                      src={profileImage || '/profile.png'}
                      alt="Profile portrait"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-transparent" />
                  </div>

                  <div className="absolute bottom-7 left-7 right-7 rounded-xl border border-white/20 bg-black/45 p-4 text-white backdrop-blur-md">
                    <p className="text-xs uppercase tracking-[0.16em] text-white/75">Full Stack Developer</p>
                    <p className="mt-1 text-lg font-semibold">Pal Himalaya</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tech Stack Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-slide-up">
              <div className="inline-flex items-center gap-2 text-primary mb-4">
                <Code2 className="w-6 h-6" />
                <span className="text-sm font-semibold uppercase tracking-wider">Tech Stack</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                Technologies I Work With
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Leveraging modern technologies to build scalable and performant applications
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
              {techStack.map((tech, index) => (
                <Card 
                  key={tech.id} 
                  className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in border-border/50"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <CardContent className="p-6 text-center">
                    <div 
                      className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl transform group-hover:scale-110 transition-transform ${
                        tech.color ? `bg-linear-to-br ${tech.color}` : 'bg-primary/10'
                      }`}
                    >
                      {tech.icon.startsWith('http') ? (
                        <Image 
                          src={tech.icon} 
                          alt={tech.name}
                          width={48}
                          height={48}
                          className="object-contain"
                          unoptimized
                        />
                      ) : (
                        tech.icon
                      )}
                    </div>
                    <h3 className="font-semibold">{tech.name}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-slide-up">
              <div className="inline-flex items-center gap-2 text-primary mb-4">
                <Briefcase className="w-6 h-6" />
                <span className="text-sm font-semibold uppercase tracking-wider">Experience</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                Professional Journey
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Years of experience building products that users love
              </p>
            </div>

            <ExperienceSection companies={companies} />
          </div>
        </section>

        {/* Featured Projects Section */}
        <section id="projects" className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-slide-up">
              <div className="inline-flex items-center gap-2 text-primary mb-4">
                <Rocket className="w-6 h-6" />
                <span className="text-sm font-semibold uppercase tracking-wider">Portfolio</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                Latest Projects
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Check out my recent work and side projects
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {latestProjects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>

            <div className="text-center">
              <Button size="lg" variant="outline" asChild>
                <Link href="/projects">
                  View All Projects
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Latest Articles Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-slide-up">
              <div className="inline-flex items-center gap-2 text-primary mb-4">
                <BookOpen className="w-6 h-6" />
                <span className="text-sm font-semibold uppercase tracking-wider">Blog</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                Latest Articles
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                Thoughts, tutorials, and insights about latest tech trends
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {latestArticles.map((article) => (
                <Card key={article.id} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                  <Link href={`/articles/${article.slug}`}>
                    {article.coverImage ? (
                      <div className="relative h-48 overflow-hidden">
                        <Image
                          src={article.coverImage}
                          alt={article.title}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="relative h-48 overflow-hidden bg-linear-to-br from-primary/10 via-primary/5 to-background flex items-center justify-center">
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
                    <CardContent className="p-6">
                      {article.category && (
                        <div className="text-xs font-semibold text-primary mb-2 uppercase tracking-wider">
                          {article.category.name}
                        </div>
                      )}
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {article.title}
                      </h3>
                      {article.excerpt && (
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {article.excerpt}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(article.publishedAt || article.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                        {article.readTime && (
                          <div>{article.readTime} min read</div>
                        )}
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <Button size="lg" variant="outline" asChild>
                <Link href="/articles">
                  View All Articles
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-linear-to-br from-primary/10 via-purple-500/10 to-primary/10 border-y border-border/50">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <Palette className="w-16 h-16 mx-auto mb-6 text-primary" />
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                Let's Build Something Great
              </h2>
              <p className="text-muted-foreground mb-8 text-lg">
                Have a project in mind? I'd love to hear about it and help bring your vision to life.
                Let's create something amazing together!
              </p>
              <Button size="lg" className="text-base" asChild>
                <Link href="/contact">
                  Start a Conversation
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
