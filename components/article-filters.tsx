'use client';

import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, X, Star, Grid3x3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ArticleFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  availableTags: string[];
  selectedCategory: string | null;
  onCategoryChange: (categoryId: string | null) => void;
  categories: Array<{ id: string; name: string }>;
  showFeaturedOnly: boolean;
  onFeaturedChange: (featured: boolean) => void;
}

export function ArticleFilters({
  searchQuery,
  onSearchChange,
  selectedTags,
  onTagToggle,
  availableTags,
  selectedCategory,
  onCategoryChange,
  categories,
  showFeaturedOnly,
  onFeaturedChange,
}: ArticleFiltersProps) {
  const hasActiveFilters = searchQuery || selectedTags.length > 0 || selectedCategory || showFeaturedOnly;

  const clearAllFilters = () => {
    onSearchChange('');
    selectedTags.forEach((tag) => onTagToggle(tag));
    onCategoryChange(null);
    if (showFeaturedOnly) onFeaturedChange(false);
  };

  return (
    <div className="space-y-4 mb-6">
      {/* Compact Search and Filter Row */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-9 h-9 text-sm"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        
        <div className="flex gap-1.5">
          <Button
            variant={showFeaturedOnly ? 'default' : 'outline'}
            size="sm"
            onClick={() => onFeaturedChange(true)}
            className="gap-1.5 h-9 px-3 text-sm"
          >
            <Star className={`w-3.5 h-3.5 ${showFeaturedOnly ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">Featured</span>
          </Button>
          <Button
            variant={!showFeaturedOnly ? 'default' : 'outline'}
            size="sm"
            onClick={() => onFeaturedChange(false)}
            className="gap-1.5 h-9 px-3 text-sm"
          >
            <Grid3x3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">All</span>
          </Button>
        </div>
      </div>

      {/* Inline Categories */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground">Categories:</span>
          <Badge
            variant={!selectedCategory ? 'default' : 'secondary'}
            className="cursor-pointer transition-all text-xs py-0.5 px-2"
            onClick={() => onCategoryChange(null)}
          >
            All
          </Badge>
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <Badge
                key={category.id}
                variant={isSelected ? 'default' : 'secondary'}
                className={`cursor-pointer transition-all text-xs py-0.5 px-2 ${
                  isSelected ? 'shadow-sm' : 'hover:bg-accent'
                }`}
                onClick={() => onCategoryChange(category.id)}
              >
                {category.name}
                {isSelected && <X className="ml-1 h-2.5 w-2.5" />}
              </Badge>
            );
          })}
        </div>
      )}

      {/* Inline Tags */}
      {availableTags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground">Tags:</span>
          {availableTags.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <Badge
                key={tag}
                variant={isSelected ? 'default' : 'secondary'}
                className={`cursor-pointer transition-all text-xs py-0.5 px-2 ${
                  isSelected ? 'shadow-sm' : 'hover:bg-accent'
                }`}
                onClick={() => onTagToggle(tag)}
              >
                {tag}
                {isSelected && <X className="ml-1 h-2.5 w-2.5" />}
              </Badge>
            );
          })}
          {selectedTags.length > 0 && (
            <button
              onClick={() => selectedTags.forEach((tag) => onTagToggle(tag))}
              className="text-xs text-muted-foreground hover:text-foreground ml-1"
            >
              Clear ({selectedTags.length})
            </button>
          )}
        </div>
      )}

      {/* Compact Active Filters Indicator */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium">Active:</span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {searchQuery && (
              <span className="flex items-center gap-1">
                <Search className="w-3 h-3" />
                "{searchQuery}"
              </span>
            )}
            {showFeaturedOnly && (
              <span className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-current" />
                Featured
              </span>
            )}
            {selectedCategory && (
              <span>
                {categories.find((c) => c.id === selectedCategory)?.name}
              </span>
            )}
            {selectedTags.length > 0 && (
              <span>{selectedTags.length} {selectedTags.length === 1 ? 'tag' : 'tags'}</span>
            )}
          </div>
          <button
            onClick={clearAllFilters}
            className="text-xs hover:text-foreground underline ml-1"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
