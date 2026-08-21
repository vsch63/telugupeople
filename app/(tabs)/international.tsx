import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import { router } from 'expo-router';
import { useArticles } from '@/hooks/useArticles';
import { useStore } from '@/store/useStore';
import { ArticleCard } from '@/components/ArticleCard';
import { CategoryTabs } from '@/components/CategoryTabs';
import { LanguageToggle } from '@/components/LanguageToggle';
import { fetchCategories } from '@/services/api';
import i18n from '@/i18n/translations';

export default function InternationalScreen() {
  const { language } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState([]);

  const articles = useArticles({ region: 'international', language, category: selectedCategory });

  React.useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  const onRefresh = useCallback(async () => {
    await articles.refetch();
  }, [articles]);

  const isLoading = articles.isLoading;
  const isRefreshing = articles.isFetching;

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0B3D91" />
        <Text style={styles.loadingText}>{i18n.t('loading')}</Text>
      </View>
    );
  }

  const items = articles.data?.articles || [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.appTitle}>{i18n.t('international')}</Text>
          <LanguageToggle />
        </View>
        <CategoryTabs categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
            onPress={() => router.push(`/article/${item.id}`)}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#0B3D91']}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text>{i18n.t('no_articles')}</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
  },
  header: {
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0B3D91',
  },
  listContent: {
    paddingBottom: 20,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});