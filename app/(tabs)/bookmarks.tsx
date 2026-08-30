import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { router } from 'expo-router';
import { useStore } from '@/store/useStore';
import { ArticleCard } from '@/components/ArticleCard';
import { LanguageToggle } from '@/components/LanguageToggle';
// Lazy-load sqlite to avoid native module eval at bundle load
async function getSqlite() {
  const mod = await import('@/db/sqlite');
  return {
    getBookmarks: mod.getBookmarks,
    removeBookmark: mod.removeBookmark,
  };
}
import i18n from '@/i18n/translations';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function BookmarksScreen() {
  const insets = useSafeAreaInsets();
  const { language, bookmarkedIds } = useStore();
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadBookmarks = useCallback(async () => {
    const { getBookmarks } = await getSqlite();
    const items = await getBookmarks();
    setBookmarks(items);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  // Auto-refresh when bookmarkedIds changes (bookmarks added/removed from other screens)
  useEffect(() => {
    if (!loading) {
      loadBookmarks();
    }
  }, [bookmarkedIds, loadBookmarks, loading]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBookmarks();
  }, [loadBookmarks]);

  // Show loading only on initial load, not on refresh
  if (loading && !refreshing) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0B3D91" />
        <Text style={styles.loadingText}>{i18n.t('loading')}</Text>
      </View>
    );
  }

  const dynamicStyles = {
    listContent: {
      paddingBottom: 100 + insets.bottom,
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.appTitle}>{i18n.t('bookmarks')}</Text>
          <LanguageToggle />
        </View>
      </View>

      {bookmarks.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{i18n.t('bookmarks')}</Text>
          <Text style={styles.emptySub}>No bookmarks yet. Tap the bookmark icon on any article to save it.</Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ArticleCard
              article={item}
              onPress={() => router.push(`/article/${item.id}`)}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#0B3D91']}
            />
          }
          contentContainerStyle={dynamicStyles.listContent}
        />
      )}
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
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0B3D91',
  },
  listContent: {
    paddingBottom: 100,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  emptySub: {
    color: '#888',
    textAlign: 'center',
  },
});