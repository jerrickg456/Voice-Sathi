import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Filter, ArrowUpDown, X } from "lucide-react";
import { translations } from "@/lib/translations";
import type { Scheme } from "@shared/schema";

interface SchemeFiltersProps {
  language: string;
  schemes: Scheme[];
  onFilteredSchemesChange: (filteredSchemes: Scheme[]) => void;
}

const categories = [
  { id: 'all', label: 'All Schemes', value: null },
  { id: 'farmer', label: 'Farmer Schemes', value: 'farmer' },
  { id: 'general', label: 'General Schemes', value: 'general' },
  { id: 'bpl', label: 'BPL Schemes', value: 'bpl' }
];

const sortOptions = [
  { id: 'name', label: 'By Name', value: 'title' },
  { id: 'category', label: 'By Category', value: 'category' },
  { id: 'documents', label: 'By Documents Required', value: 'documentsRequired' }
];

export default function SchemeFilters({ language, schemes, onFilteredSchemesChange }: SchemeFiltersProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showFilters, setShowFilters] = useState(false);
  
  const t = translations[language] || translations.en;

  const applyFilters = () => {
    let filtered = [...schemes];

    // Apply category filter
    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(scheme => scheme.category === selectedCategory);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Scheme];
      let bValue: any = b[sortBy as keyof Scheme];

      // Handle null/undefined values
      if (aValue === null || aValue === undefined) aValue = '';
      if (bValue === null || bValue === undefined) bValue = '';

      // Convert to string for comparison
      aValue = String(aValue).toLowerCase();
      bValue = String(bValue).toLowerCase();

      if (sortOrder === 'asc') {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });

    onFilteredSchemesChange(filtered);
  };

  const handleCategoryChange = (categoryValue: string | null) => {
    setSelectedCategory(categoryValue);
    // Apply filters immediately
    setTimeout(applyFilters, 0);
  };

  const handleSortChange = (newSortBy: string) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
    setTimeout(applyFilters, 0);
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSortBy('title');
    setSortOrder('asc');
    onFilteredSchemesChange(schemes);
  };

  // Apply filters when schemes change
  React.useEffect(() => {
    applyFilters();
  }, [schemes]);

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-1"
          >
            <Filter className="w-4 h-4" />
            <span>{t.filter}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSortChange(sortBy)}
            className="flex items-center space-x-1"
          >
            <ArrowUpDown className="w-4 h-4" />
            <span>{t.sort}</span>
          </Button>
        </div>
        
        {(selectedCategory || sortBy !== 'title') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="flex items-center space-x-1 text-gray-500"
          >
            <X className="w-4 h-4" />
            <span>Clear</span>
          </Button>
        )}
      </div>

      {showFilters && (
        <Card className="p-4 space-y-4">
          {/* Category Filter */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Filter by Category</h4>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge
                  key={category.id}
                  variant={selectedCategory === category.value ? "default" : "outline"}
                  className={`cursor-pointer transition-colors ${
                    selectedCategory === category.value
                      ? 'bg-gov-blue text-white'
                      : 'hover:bg-gray-100'
                  }`}
                  onClick={() => handleCategoryChange(category.value)}
                >
                  {category.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Sort by</h4>
            <div className="flex flex-wrap gap-2">
              {sortOptions.map((option) => (
                <Badge
                  key={option.id}
                  variant={sortBy === option.value ? "default" : "outline"}
                  className={`cursor-pointer transition-colors ${
                    sortBy === option.value
                      ? 'bg-gov-orange text-white'
                      : 'hover:bg-gray-100'
                  }`}
                  onClick={() => handleSortChange(option.value)}
                >
                  {option.label}
                  {sortBy === option.value && (
                    <span className="ml-1">
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}