import { useQuery } from '@tanstack/react-query';
import { fetchArticles, fetchArticle, Article } from '@/services/api';
import { cacheArticle, getCachedArticles, getCachedArticle } from '@/db/sqlite';

export function useArticles(params: {
  region?: string;
  language?: string;
  category?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ['articles', params],
    queryFn: async () => {
      try {
        const res = await fetchArticles({ limit: 20, ...params });
        // Cache articles for offline access
        for (const article of res.articles) {
          await cacheArticle(article, params.region || 'general', params.language || 'english');
        }
        return res;
      } catch (err) {
        // Fallback to cached articles when offline
        console.log('Network error, using cache', err);
        const cached = await getCachedArticles(params.region || 'general', params.language || 'english');
        return {
          articles: cached,
          pagination: { page: 1, limit: 20, total: cached.length, totalPages: 1 }
        };
      }
    },
    staleTime: 5 * 60 * 1000, // 5 min
    refetchOnWindowFocus: true
  });
}

export function useArticle(id: string) {
  return useQuery({
    queryKey: ['article', id],
    queryFn: async () => {
      try {
        const article = await fetchArticle(id);
        await cacheArticle(article, article.region, article.language);
        return article;
      } catch (err) {
        const cached = await getCachedArticle(id);
        if (cached) return cached;
        throw err;
      }
    }
  });
}