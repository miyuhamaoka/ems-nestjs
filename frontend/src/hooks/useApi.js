import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import apiCache from '../utils/apiCache';

// Custom hook for API calls with caching
export const useApi = (url, options = {}) => {
  const {
    params = {},
    dependencies = [],
    cache = true,
    cacheTTL = 5 * 60 * 1000, // 5 minutes
    immediate = true
  } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (forceRefresh = false) => {
    if (!url) return;

    const cacheKey = apiCache.generateKey(url, params);
    
    // Check cache first (unless force refresh)
    if (cache && !forceRefresh) {
      const cachedData = apiCache.get(cacheKey);
      if (cachedData) {
        setData(cachedData);
        setLoading(false);
        setError(null);
        return cachedData;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(url, { params });
      const responseData = response.data;
      
      setData(responseData);
      
      // Cache the response
      if (cache) {
        apiCache.set(cacheKey, responseData, cacheTTL);
      }
      
      return responseData;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, JSON.stringify(params), cache, cacheTTL]);

  // Refresh data
  const refresh = useCallback(() => {
    return fetchData(true);
  }, [fetchData]);

  // Mutate data optimistically
  const mutate = useCallback((newData) => {
    setData(newData);
    
    // Update cache
    if (cache) {
      const cacheKey = apiCache.generateKey(url, params);
      apiCache.set(cacheKey, newData, cacheTTL);
    }
  }, [url, JSON.stringify(params), cache, cacheTTL]);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [fetchData, immediate, ...dependencies]);

  return {
    data,
    loading,
    error,
    refresh,
    mutate,
    fetch: fetchData
  };
};

// Hook for POST/PUT/DELETE operations
export const useApiMutation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = useCallback(async (method, url, data = null, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios({
        method,
        url,
        data,
        ...options
      });

      // Invalidate related cache entries
      if (options.invalidateCache) {
        if (Array.isArray(options.invalidateCache)) {
          options.invalidateCache.forEach(pattern => {
            apiCache.invalidatePattern(pattern);
          });
        } else {
          apiCache.invalidatePattern(options.invalidateCache);
        }
      }

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const post = useCallback((url, data, options = {}) => {
    return mutate('POST', url, data, options);
  }, [mutate]);

  const put = useCallback((url, data, options = {}) => {
    return mutate('PUT', url, data, options);
  }, [mutate]);

  const del = useCallback((url, options = {}) => {
    return mutate('DELETE', url, null, options);
  }, [mutate]);

  return {
    loading,
    error,
    post,
    put,
    delete: del,
    mutate
  };
};

// Hook for paginated data
export const usePaginatedApi = (url, options = {}) => {
  const {
    initialPage = 1,
    initialLimit = 10,
    ...apiOptions
  } = options;

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const { data, loading, error, refresh, fetch } = useApi(url, {
    ...apiOptions,
    params: {
      ...apiOptions.params,
      page,
      limit
    },
    dependencies: [page, limit, ...(apiOptions.dependencies || [])]
  });

  const nextPage = useCallback(() => {
    if (data?.meta?.hasNextPage) {
      setPage(prev => prev + 1);
    }
  }, [data?.meta?.hasNextPage]);

  const prevPage = useCallback(() => {
    if (data?.meta?.hasPreviousPage) {
      setPage(prev => prev - 1);
    }
  }, [data?.meta?.hasPreviousPage]);

  const goToPage = useCallback((newPage) => {
    if (newPage >= 1 && newPage <= (data?.meta?.totalPages || 1)) {
      setPage(newPage);
    }
  }, [data?.meta?.totalPages]);

  const changeLimit = useCallback((newLimit) => {
    setLimit(newLimit);
    setPage(1); // Reset to first page when changing limit
  }, []);

  return {
    data: data?.data || [],
    meta: data?.meta || {},
    loading,
    error,
    refresh,
    fetch,
    page,
    limit,
    setPage: goToPage,
    setLimit: changeLimit,
    nextPage,
    prevPage
  };
};

export default useApi;