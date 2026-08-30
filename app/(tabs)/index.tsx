import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView
} from 'react-native';
import { router } from 'expo-router';
import { useArticles } from '@/hooks/useArticles';
import { useStore } from '@/store/useStore';
import { ArticleCard } from '@/components/ArticleCard';
import { CategoryTabs } from '@/components/CategoryTabs';
import { LanguageToggle } from '@/components/LanguageToggle';
import { fetchCategories } from '@/services/api';
import i18n from '@/i18n/translations';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { language } = useStore();
  const [selectedRegion, setSelectedRegion] = useState<'ap' | 'tg' | 'national' | 'international'>('ap');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState([]);

  // Fetch articles for selected region - only TeluguPeople.com source
  const articlesQuery = useArticles({
    region: selectedRegion,
    language,
    category: selectedCategory,
    source: 'telugupeople'
  });

  // Fetch categories for tabs
  React.useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  const onRefresh = useCallback(async () => {
    await articlesQuery.refetch();
  }, [articlesQuery]);

  const isLoading = articlesQuery.isLoading;
  const isRefreshing = articlesQuery.isFetching;

  const items = articlesQuery.data?.articles || [];

  // Deduplicate by source_url (primary) and content_hash (fallback)
  // Must be before early return for hooks rules
  const uniqueItems = useMemo(() => {
    const seenUrls = new Set();
    const seenHashes = new Set();
    return items.filter(item => {
      // First try source_url as primary deduplication key
      const urlKey = item.source_url;
      if (urlKey && seenUrls.has(urlKey)) return false;
      if (urlKey) seenUrls.add(urlKey);

      // Fallback to content_hash
      const hashKey = item.content_hash;
      if (hashKey && seenHashes.has(hashKey)) return false;
      if (hashKey) seenHashes.add(hashKey);

      return true;
    });
  }, [items]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0B3D91" />
        <Text style={styles.loadingText}>{i18n.t('loading')}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.appTitle}>Telugu People</Text>
          <LanguageToggle />
        </View>

        {/* Region tabs - AP and TG side by side */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.regionTabsContainer}
          contentContainerStyle={styles.regionTabs}
        >
          {[
            { slug: 'ap', label_en: 'Andhra Pradesh', label_te: 'ఆంధ్రప్రదేశ్' },
            { slug: 'tg', label_en: 'Telangana', label_te: 'తెలంగాణ' },
            { slug: 'national', label_en: 'National', label_te: 'జాతీయ' },
            { slug: 'international', label_en: 'International', label_te: 'అంతర్జాతీయ' }
          ].map((region) => (
            <TouchableOpacity
              key={region.slug}
              style={[
                styles.regionTab,
                selectedRegion === region.slug && styles.activeRegionTab
              ]}
              onPress={() => {
                setSelectedRegion(region.slug as any);
                setSelectedCategory(null);
              }}
            >
              <Text style={[
                styles.regionTabText,
                selectedRegion === region.slug && styles.activeRegionTabText
              ]}>
                {language === 'telugu' ? region.label_te : region.label_en}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Category tabs */}
        <CategoryTabs
          categories={categories}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      <FlatList
        data={uniqueItems}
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
            <Text style={styles.emptySub} onPress={onRefresh}>{i18n.t('retry')}</Text>
          </View>
        }
        contentContainerStyle={dynamicStyles(insets).listContent}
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
  regionTabsContainer: {
    marginBottom: 8,
  },
  regionTabs: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8,
    paddingHorizontal: 12,
  },
  regionTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F2F5',
    flex: 1,
    alignItems: 'center',
  },
  activeRegionTab: {
    backgroundColor: '#0B3D91',
  },
  regionTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
  },
  activeRegionTabText: {
    color: '#FFF',
  },
  listContent: {
    paddingBottom: 100, // Space for tab bar
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptySub: {
    color: '#0B3D91',
    marginTop: 8,
    textDecorationLine: 'underline',
  },
});

// Dynamic styles that depend on safe area insets
const dynamicStyles = (insets: { bottom: number }) => StyleSheet.create({
  listContent: {
    paddingBottom: 100 + insets.bottom,
  },
});