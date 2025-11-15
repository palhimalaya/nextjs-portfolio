'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Briefcase, Calendar } from 'lucide-react';

interface Position {
  id: string;
  title: string;
  employmentType?: string | null;
  startDate: string;
  endDate?: string | null;
  description: string;
  skills: string[];
}

interface Company {
  id: string;
  name: string;
  logo?: string | null;
  location?: string | null;
  positions: Position[];
}

export function ExperienceSection({ companies }: { companies: Company[] }) {
  return (
    <div className="max-w-4xl mx-auto">
      {companies.map((company, companyIndex) => (
        <div key={company.id}>
          <div 
            className="flex gap-4 py-6 animate-fade-in"
            style={{ animationDelay: `${companyIndex * 0.1}s` }}
          >
            {/* Company Logo */}
            <div className="shrink-0">
              {company.logo ? (
                <div className="w-12 h-12 rounded overflow-hidden bg-muted">
                  <Image
                    src={company.logo}
                    alt={company.name}
                    width={48}
                    height={48}
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
              )}
            </div>

            {/* Company Info & Positions */}
            <div className="flex-1 min-w-0">
              {/* Company Header */}
              <div className="mb-3">
                <h3 className="text-xl font-bold">{company.name}</h3>
                {company.location && (
                  <p className="text-sm text-muted-foreground">{company.location}</p>
                )}
              </div>

              {/* Positions with Timeline */}
              <div className="relative">
                {company.positions.map((position, posIndex) => (
                  <PositionItem 
                    key={position.id}
                    position={position}
                    isLast={posIndex === company.positions.length - 1}
                  />
                ))}
              </div>
            </div>
          </div>
          
          {/* Horizontal Separator between companies */}
          {companyIndex < companies.length - 1 && (
            <div className="border-t border-border" />
          )}
        </div>
      ))}
    </div>
  );
}

function PositionItem({ position, isLast }: { position: Position; isLast: boolean }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const descriptionLength = position.description.length;
  const shouldTruncate = descriptionLength > 200;
  const displayDescription = shouldTruncate && !isExpanded 
    ? position.description.slice(0, 200) + '...' 
    : position.description;

  return (
    <div className="relative pb-8 last:pb-0">
      {/* Vertical Line */}
      {!isLast && (
        <div className="absolute left-0 top-2 bottom-0 w-0.5 bg-border" />
      )}
      
      {/* Timeline Dot */}
      <div className="absolute -left-1 top-2 w-2.5 h-2.5 rounded-full bg-primary border-2 border-background" />

      {/* Position Content */}
      <div className="ml-6">
        <div className="flex justify-between items-start gap-4 mb-1">
          <h4 className="font-semibold text-lg">{position.title}</h4>
          {position.employmentType && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded shrink-0">
              {position.employmentType}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Calendar className="w-4 h-4" />
          <span>
            {position.startDate} - {position.endDate || 'Present'}
          </span>
        </div>

        <p className="text-muted-foreground mb-2">
          {displayDescription}
          {shouldTruncate && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="ml-2 text-primary hover:underline text-sm font-medium"
            >
              {isExpanded ? '...see less' : '...see more'}
            </button>
          )}
        </p>

        {position.skills && position.skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {position.skills.map((skill) => (
              <span
                key={skill}
                className="text-xs bg-muted px-2 py-1 rounded-full"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
