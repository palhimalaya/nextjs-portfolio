import { useState, useEffect, useRef } from 'react';

export interface PaginationState {
  page: number;
  pageSize: number;
  search: string;
  searchInput: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function usePagination(initialPageSize: number = 10, debounceMs: number = 500) {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(initialPageSize);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search effect
  useEffect(() => {
    // Clear any existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer
    debounceTimerRef.current = setTimeout(() => {
      if (search !== searchInput) {
        setSearch(searchInput);
        setPage(1);
      }
    }, debounceMs);

    // Cleanup on unmount or when searchInput changes
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchInput, debounceMs, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Immediately apply search on form submit
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setSearch(searchInput);
    setPage(1);
  };

  const handleClearSearch = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setSearchInput('');
    setSearch('');
    setPage(1);
  };

  const getQueryParams = () => {
    const params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('pageSize', pageSize.toString());
    if (search) params.set('search', search);
    return params.toString();
  };

  return {
    page,
    setPage,
    pageSize,
    search,
    searchInput,
    setSearchInput,
    handleSearch,
    handleClearSearch,
    getQueryParams,
  };
}
