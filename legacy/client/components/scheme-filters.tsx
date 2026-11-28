import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Filter, ArrowUpDown, X } from "lucide-react";
import { translations } from "@/lib/translations";
import type { Scheme, UserProfile } from "@shared/schema";
import { LanguageKey } from "@/lib/translations";


interface SchemeFiltersProps {
  schemes: Array<Scheme & { score?: number }>; 
  onFilteredSchemesChange: (filteredSchemes: Scheme[]) => void; 
  language: string; 
  userProfile: UserProfile | null; 
}

export default function SchemeFilters({
  schemes,
  onFilteredSchemesChange,
  language, 
  userProfile 
}: SchemeFiltersProps) {
  
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTargetGroups, setSelectedTargetGroups] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('relevance');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [showFilters, setShowFilters] = useState(false);
  
  const t = translations[language as LanguageKey] || translations.en;

  const categories = [
    { id: 'all', label: t.allSchemes, value: 'all' },
    { id: 'farmer', label: t.farmerSchemes, value: 'farmer' },
    { id: 'general', label: t.generalSchemes, value: 'general' },
    { id: 'bpl', label: t.bplSchemes, value: 'bpl' }
  ];

  const sortOptions = [
    { id: 'relevance', label: t.sortByRelevance, value: 'relevance' },
    { id: 'name', label: t.sortByName, value: 'title' },
    { id: 'category', label: t.sortByCategory, value: 'category' },
    { id: 'documents', label: t.sortByDocumentsRequired, value: 'documentsRequired' }
  ];

  const applyFilters = useCallback(() => {
    console.log("SCHEME_FILTERS_APPLY_FILTERS: Running filters with:", { selectedCategories, selectedTargetGroups, sortBy, sortOrder }); 
    let filtered = [...schemes]; 

    if (selectedCategories.length > 0 && !selectedCategories.includes('all')) {
        filtered = filtered.filter(scheme => selectedCategories.includes(scheme.category));
    }

    if (selectedTargetGroups.length > 0) {
        filtered = filtered.filter(scheme => {
            const schemeTargetKeywords = scheme.targetGroup.toLowerCase().split('_').map(k => k.trim()).filter(Boolean);
            return selectedTargetGroups.some(filterTargetGroup => 
                schemeTargetKeywords.includes(filterTargetGroup.toLowerCase())
            );
        });
    }

    if (sortBy !== 'relevance') {
      filtered.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        if (sortBy === 'title' || sortBy === 'type' || sortBy === 'description') {
          aValue = a[sortBy as 'title' | 'type' | 'description'][language as keyof Scheme['title']] || a[sortBy as 'title' | 'type' | 'description'].en;
          bValue = b[sortBy as 'title' | 'type' | 'description'][language as keyof Scheme['title']] || b[sortBy as 'title' | 'type' | 'description'].en;
        }
        else if (sortBy === 'benefits' || sortBy === 'eligibility' || sortBy === 'documents' || sortBy === 'applicationProcess' || sortBy === 'keywords') {
          aValue = (a[sortBy as 'benefits' | 'eligibility' | 'documents' | 'applicationProcess' | 'keywords'][language as keyof Scheme['title']] || []).join(' ');
          bValue = (b[sortBy as 'benefits' | 'eligibility' | 'documents' | 'applicationProcess' | 'keywords'][language as keyof Scheme['title']] || []).join(' ');
        }
        else {
          aValue = a[sortBy as keyof Scheme];
          bValue = b[sortBy as keyof Scheme];
        }

        if (aValue === null || aValue === undefined) aValue = '';
        if (bValue === null || bValue === undefined) bValue = '';

        const comparison = String(aValue).localeCompare(String(bValue), language);

        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    console.log("SCHEME_FILTERS_APPLY_FILTERS: Result filtered schemes count:", filtered.length); 
    onFilteredSchemesChange(filtered);
  }, [schemes, selectedCategories, selectedTargetGroups, sortBy, sortOrder, onFilteredSchemesChange, language]); 

  // --- UPDATED: useEffect to apply filters when schemes prop changes or internal filter state changes ---
  useEffect(() => {
    // Only apply filters if schemes data is actually available (not empty from initial useQuery state)
    if (schemes && schemes.length > 0) { 
        applyFilters();
    } else if (schemes && schemes.length === 0) {
        // If schemes are explicitly empty (e.g., no search results), update display to empty
        onFilteredSchemesChange([]);
    }
    // No need for a separate dependency on applyFilters here, as it's a useCallback
    // and its dependencies already include selectedCategories etc.
  }, [schemes, applyFilters]); // Depend on schemes, and applyFilters for memoization

  // Profile-based auto-filtering logic
  useEffect(() => {
    console.log("SCHEME_FILTERS_PROFILE_EFFECT: userProfile changed:", userProfile); 
    if (userProfile) {
      const newCategories: string[] = [];
      const newTargetGroups: string[] = [];

      const occupation = userProfile.occupation?.toLowerCase();
      if (occupation === 'farmer') newCategories.push('farmer');
      else if (occupation === 'student') newTargetGroups.push('youth');
      else if (occupation === 'employee') newTargetGroups.push('citizens');
      else if (occupation === 'business') newTargetGroups.push('entrepreneurs');
      else if (occupation === 'other') newTargetGroups.push('all_citizens');

      const category = userProfile.category?.toLowerCase();
      if (category === 'general') newCategories.push('general');
      else if (category === 'bpl') newCategories.push('bpl');
      else if (category === 'sc-st') newTargetGroups.push('sc_st');
      else if (category === 'obc') newTargetGroups.push('obc');
      else if (category === 'minority') newTargetGroups.push('minority');
      else if (category === 'women') newTargetGroups.push('women');
      else if (category === 'pwd') newTargetGroups.push('pwd');
      else if (category === 'senior_citizen') newTargetGroups.push('senior_citizen');
      else if (category === 'other') newTargetGroups.push('all_citizens');

      const isCurrentCategoryMatchingProfile = newCategories.every(cat => selectedCategories.includes(cat)) && newCategories.length === selectedCategories.length;
      const isCurrentTargetGroupMatchingProfile = newTargetGroups.every(group => selectedTargetGroups.includes(group)) && newTargetGroups.length === selectedTargetGroups.length;

      if (selectedCategories.length === 0 || selectedCategories.includes('all')) {
        if (!isCurrentCategoryMatchingProfile) {
            setSelectedCategories(newCategories);
        }
      }
      if (selectedTargetGroups.length === 0 || !isCurrentTargetGroupMatchingProfile) {
        if (newTargetGroups.length > 0) {
            setSelectedTargetGroups(newTargetGroups);
        } else if (selectedTargetGroups.length > 0) {
            setSelectedTargetGroups([]); 
        }
      }

      setSortBy('relevance');
      setSortOrder('desc');

    } else if (userProfile === null) { 
      setSelectedCategories([]);
      setSelectedTargetGroups([]);
      setSortBy('relevance');
      setSortOrder('desc');
    }
  }, [userProfile, selectedCategories, selectedTargetGroups]); 

  const handleCategoryChange = (categoryValue: string) => {
    if (categoryValue === 'all') {
      setSelectedCategories(['all']);
      setSelectedTargetGroups([]);
    } else {
      setSelectedCategories(prevSelected => {
        let newSelection = prevSelected.filter(cat => cat !== 'all');
        if (newSelection.includes(categoryValue)) {
          newSelection = newSelection.filter(cat => cat !== categoryValue);
        } else {
          newSelection = [...newSelection, categoryValue];
        }
        return newSelection.length === 0 ? ['all'] : newSelection;
      });
      setSelectedTargetGroups([]);
    }
    setSortBy('relevance');
    setSortOrder('desc');
  };

  const handleSortChange = (newSortBy: string) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedTargetGroups([]);
    setSortBy('relevance');
    setSortOrder('desc');
  };

  const isAllSchemesSelected = selectedCategories.length === 0 || selectedCategories.includes('all');
  const isAnyFilterActive = !isAllSchemesSelected || selectedTargetGroups.length > 0 || sortBy !== 'relevance' || sortOrder !== 'desc';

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
        
        {isAnyFilterActive && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="flex items-center space-x-1 text-gray-500"
          >
            <X className="w-4 h-4" />
            <span>{t.clearFilters}</span>
          </Button>
        )}
      </div>

      {showFilters && (
        <Card className="p-4 space-y-4">
          {/* Category Filter (Primary scheme categories) */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">{t.filterByCategory}</h4>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge
                  key={category.id}
                  variant={selectedCategories.includes(category.value) ? "default" : "outline"}
                  className={`cursor-pointer transition-colors ${
                    selectedCategories.includes(category.value)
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

          {/* Display active profile-driven target group filters */}
          {selectedTargetGroups.length > 0 && (
              <div className="pt-2">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                      {t.filteredByProfileCategory}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                      {selectedTargetGroups.map(group => (
                          <Badge key={group} variant="secondary" className="capitalize bg-purple-100 text-purple-800">
                              {t[('category' + group.charAt(0).toUpperCase() + group.slice(1)) as keyof typeof t] || 
                               t[('occupation' + group.charAt(0).toUpperCase() + group.slice(1)) as keyof typeof t] || 
                               group}
                              <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setSelectedTargetGroups([])} />
                          </Badge>
                      ))}
                  </div>
              </div>
          )}


          {/* Sort Options */}
          <div className="pt-2">
            <h4 className="text-sm font-medium text-gray-700 mb-2">{t.sortBy}</h4>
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