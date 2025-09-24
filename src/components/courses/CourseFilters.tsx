import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, X } from 'lucide-react';
import { CourseFilters as CourseFiltersType } from '@/types/courseNew';

interface CourseFiltersProps {
  filters: CourseFiltersType;
  onFiltersChange: (filters: CourseFiltersType) => void;
  availableFilters: {
    masterschools: string[];
    schools: string[];
    difficulties: string[];
    topics: string[];
    teachers: string[];
    skills: string[];
    stats: string[];
  };
  isOpen: boolean;
  onToggle: () => void;
}

export const CourseFilters: React.FC<CourseFiltersProps> = ({
  filters,
  onFiltersChange,
  availableFilters,
  isOpen,
  onToggle
}) => {
  const updateFilter = (key: keyof CourseFiltersType, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleArrayFilter = (key: keyof CourseFiltersType, value: string) => {
    const currentArray = (filters[key] as string[]) || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    updateFilter(key, newArray);
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    Array.isArray(value) ? value.length > 0 : value !== undefined && value !== ''
  );

  return (
    <div className="mb-6">
      {/* Filter Toggle Button */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <Button
            onClick={onToggle}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-2">
                Active
              </Badge>
            )}
          </Button>
          
          {hasActiveFilters && (
            <Button onClick={clearFilters} variant="ghost" size="sm">
              <X className="w-4 h-4 mr-1" />
              Clear All
            </Button>
          )}
        </div>

        {/* Search */}
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search courses..."
            value={filters.search || ''}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Filter Panel */}
      {isOpen && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filter Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Masterschool Filter */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Masterschool</Label>
                <div className="space-y-2">
                  {availableFilters.masterschools.map((school) => (
                    <div key={school} className="flex items-center space-x-2">
                      <Checkbox
                        id={`masterschool-${school}`}
                        checked={(filters.masterschool || []).includes(school)}
                        onCheckedChange={() => toggleArrayFilter('masterschool', school)}
                      />
                      <Label htmlFor={`masterschool-${school}`} className="text-sm">
                        {school}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* School Filter */}
              <div>
                <Label className="text-sm font-medium mb-2 block">School</Label>
                <div className="space-y-2">
                  {availableFilters.schools.map((school) => (
                    <div key={school} className="flex items-center space-x-2">
                      <Checkbox
                        id={`school-${school}`}
                        checked={(filters.school_name || []).includes(school)}
                        onCheckedChange={() => toggleArrayFilter('school_name', school)}
                      />
                      <Label htmlFor={`school-${school}`} className="text-sm">
                        {school}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Difficulty Filter */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Difficulty</Label>
                <div className="space-y-2">
                  {availableFilters.difficulties.map((difficulty) => (
                    <div key={difficulty} className="flex items-center space-x-2">
                      <Checkbox
                        id={`difficulty-${difficulty}`}
                        checked={(filters.difficulty_level || []).includes(difficulty)}
                        onCheckedChange={() => toggleArrayFilter('difficulty_level', difficulty)}
                      />
                      <Label htmlFor={`difficulty-${difficulty}`} className="text-sm capitalize">
                        {difficulty}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Topic Filter */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Topic</Label>
                <div className="space-y-2">
                  {availableFilters.topics.map((topic) => (
                    <div key={topic} className="flex items-center space-x-2">
                      <Checkbox
                        id={`topic-${topic}`}
                        checked={(filters.topic || []).includes(topic)}
                        onCheckedChange={() => toggleArrayFilter('topic', topic)}
                      />
                      <Label htmlFor={`topic-${topic}`} className="text-sm">
                        {topic}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills Filter */}
              {availableFilters.skills.length > 0 && (
                <div>
                  <Label className="text-sm font-medium mb-2 block">Master Skills</Label>
                  <div className="space-y-2">
                    {availableFilters.skills.map((skill) => (
                      <div key={skill} className="flex items-center space-x-2">
                        <Checkbox
                          id={`skill-${skill}`}
                          checked={(filters.master_skill_linked || []).includes(skill)}
                          onCheckedChange={() => toggleArrayFilter('master_skill_linked', skill)}
                        />
                        <Label htmlFor={`skill-${skill}`} className="text-sm">
                          {skill}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats Filter */}
              {availableFilters.stats.length > 0 && (
                <div>
                  <Label className="text-sm font-medium mb-2 block">Linked Stats</Label>
                  <div className="space-y-2">
                    {availableFilters.stats.map((stat) => (
                      <div key={stat} className="flex items-center space-x-2">
                        <Checkbox
                          id={`stat-${stat}`}
                          checked={(filters.stats_linked || []).includes(stat)}
                          onCheckedChange={() => toggleArrayFilter('stats_linked', stat)}
                        />
                        <Label htmlFor={`stat-${stat}`} className="text-sm">
                          {stat}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Completion Filter */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Progress</Label>
                <Select
                  value={filters.completed?.toString() || 'all'}
                  onValueChange={(value) => 
                    updateFilter('completed', value === 'all' ? undefined : value === 'true')
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All courses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All courses</SelectItem>
                    <SelectItem value="false">In progress</SelectItem>
                    <SelectItem value="true">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
