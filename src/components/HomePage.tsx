'use client';

import { useRef, useState, useEffect } from 'react';
import { ProjectCarousel } from '@/components/ProjectCarousel';
import { ProjectModal } from '@/components/ProjectModal';
import { PersonalDetails } from '@/types/personal';
import { Project } from '@/types/project';

interface HomePageProps {
  personal: PersonalDetails;
  projects: Project[];
}

export function HomePage({ personal, projects }: HomePageProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null);

  const handleProjectSelect = (project: Project, rect: DOMRect) => {
    setSourceRect(rect);
    setSelectedProject(project);
  };

  // Disable arrow keys when modal is open to prevent carousel from moving
  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Projects Section */}
      <section className="flex-1 min-h-0 pb-[10svh] flex flex-col">
        <h2 className="hidden text-xl font-bold text-[#000000] tracking-tight mb-6 flex-shrink-0 max-w-7xl mx-auto px-8 w-full">Selected Projects</h2>
        <div className="flex-1 min-h-0">
          {projects.length === 0 ? (
            <p className="text-base text-[#424242] leading-relaxed">No projects added yet. Start adding your projects to the projects.csv file!</p>
          ) : (
            <ProjectCarousel
              ref={carouselRef}
              projects={projects}
              onProjectSelect={handleProjectSelect}
            />
          )}
        </div>
      </section>

      {/* Project Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          sourceRect={sourceRect}
          onClose={() => {
            setSelectedProject(null);
            setSourceRect(null);
          }}
        />
      )}
    </div>
  );
}
