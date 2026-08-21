import axios from 'axios';
import Constants from 'expo-constants';

const API_BASE = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export interface Article {
  id: string;
  title_en: string | null;
  title_te: string | null;
  summary_en: string | null;
  summary_te: string | null;
  body_en: string | null;
  body_te: string | null;
  image_url: string | null;
  source_url: string;
  region: 'ap' | 'tg' | 'national' | 'international' | 'general';
  language: 'telugu' | 'english' | 'both';
  published_at: string | null;
  scraped_at: string;
  source_name: string;
  source_lang: string;
  category_slug: string | null;
  category_label_en: string | null;
  category_label_te: string | null;
}

export interface ArticlesResponse {
  articles: Article[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Region {
  slug: string;
  label_en: string;
  label_te: string;
}

export interface Category {
  slug: string;
  label_en: string;
  label_te: string;
}

export async function fetchArticles(params: {
  region?: string;
  language?: string;
  category?: string;
  page?: number;
  limit?: number;
  search?: string;
}): Promise<ArticlesResponse> {
  const response = await api.get('/articles', { params });
  return response.data;
}

export async function fetchArticle(id: string): Promise<Article> {
  const response = await api.get(`/articles/${id}`);
  return response.data;
}

export async function fetchRegions(): Promise<Region[]> {
  const response = await api.get('/regions');
  return response.data;
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await api.get('/categories');
  return response.data;
}

export async function fetchSources() {
  const response = await api.get('/sources');
  return response.data;
}