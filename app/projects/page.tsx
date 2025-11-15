import { Footer } from '@/components/footer';
import { ProjectGrid } from '@/components/project-grid';

export default function ProjectsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-slide-up">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              My Projects
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A collection of projects I've worked on, showcasing my skills and experience
            </p>
          </div>
          
          <ProjectGrid />
        </div>
      </main>

      <Footer />
    </div>
  );
}
