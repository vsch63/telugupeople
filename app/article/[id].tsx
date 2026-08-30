import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  Share
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useArticle } from '@/hooks/useArticles';
import { useStore } from '@/store/useStore';
// Lazy-load sqlite to avoid native module eval at bundle load
async function getSqlite() {
  const mod = await import('@/db/sqlite');
  return {
    addToHistory: mod.addToHistory,
    saveBookmark: mod.saveBookmark,
    removeBookmark: mod.removeBookmark,
  };
}
import { useSpeech } from '@/hooks/useSpeech';
import i18n from '@/i18n/translations';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ArticleScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const { language, isBookmarked, toggleBookmark } = useStore();
  const { data: article, isLoading, error, refetch } = useArticle(id as string);
  const { speak, stop, speaking } = useSpeech();
  const [bookmarked, setBookmarked] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (article) {
      setBookmarked(isBookmarked(article.id));
      getSqlite().then(({ addToHistory }) => addToHistory(article));
    }
  }, [article]);

  const handleBookmark = async () => {
    if (!article) return;
    toggleBookmark(article.id);
    const newBookmarked = !bookmarked;
    setBookmarked(newBookmarked);
    const { saveBookmark, removeBookmark } = await getSqlite();
    if (newBookmarked) {
      await saveBookmark(article);
    } else {
      await removeBookmark(article.id);
    }
  };

  const handleSpeak = () => {
    if (!article) return;
    // Prefer Telugu content if available, otherwise English
    const text = article.body_te || article.summary_te || article.body_en || article.summary_en || article.title_te || article.title_en || '';
    if (text) {
      // Clean HTML and let useSpeech auto-detect Telugu vs English from the actual text
      const cleanText = text.replace(/<[^>]*>/g, '');
      if (speaking) {
        stop();
      } else {
        speak(cleanText);
      }
    }
  };

  const handleShare = () => {
    if (!article) return;
    Share.share({
      title: article.title_en || article.title_te || 'Telugu People Article',
      message: article.source_url,
      url: article.source_url
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color="#0B3D91" />
        <Text style={styles.loadingText}>{i18n.t('loading')}</Text>
      </SafeAreaView>
    );
  }

  if (error || !article) {
    return (
      <SafeAreaView style={styles.error}>
        <Text style={styles.errorText}>{i18n.t('error')}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
          <Text style={styles.retryText}>{i18n.t('retry')}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const title = language === 'telugu' ? article.title_te || article.title_en : article.title_en || article.title_te;
  const body = language === 'telugu' ? article.body_te || article.body_en : article.body_en || article.body_te;
  const summary = language === 'telugu' ? article.summary_te || article.summary_en : article.summary_en || article.summary_te;

  const hasImage = article.image_url && !imageError;

  // Dynamic styles that depend on safe area insets
  const dynamicStyles = {
    content: {
      paddingBottom: 140 + insets.bottom,
    },
    actionBar: {
      position: 'absolute' as const,
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: 'row' as const,
      backgroundColor: '#FFF',
      borderTopWidth: 1,
      borderTopColor: '#EEE',
      paddingVertical: 12,
      paddingHorizontal: 20,
      paddingBottom: 24 + insets.bottom,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 5,
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={dynamicStyles.content}>
        {hasImage && (
          <Image
            source={{ uri: article.image_url }}
            style={styles.heroImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}

        <View style={styles.articleHeader}>
          {article.category_label_en && (
            <View style={styles.categoryRow}>
              <Text style={styles.category}>{article.category_label_en}</Text>
            </View>
          )}
          <Text style={styles.title}>{title}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.source}>{article.source_name}</Text>
            <Text style={styles.time}>
              {new Date(article.published_at || article.scraped_at).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {summary && (
          <View style={styles.summary}>
            <Text style={styles.summaryText}>{summary.replace(/<[^>]*>/g, '')}</Text>
          </View>
        )}

        <View style={styles.body}>
          {body ? (
            <Text style={[styles.bodyText, language === 'telugu' && styles.teluguText]}>
              {body.replace(/<[^>]*>/g, '\n\n')}
            </Text>
          ) : (
            <Text style={styles.bodyText}>No content available</Text>
          )}
        </View>

        <View style={styles.sourceLink}>
          <TouchableOpacity onPress={() => router.push({ pathname: '/', params: { openUrl: article.source_url } })}>
            <Text style={styles.sourceLinkText}>Read full article on {article.source_name}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <View style={dynamicStyles.actionBar}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
          <Text style={styles.actionIcon}>📤</Text>
          <Text style={styles.actionLabel}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handleBookmark}>
          <Text style={styles.actionIcon}>{bookmarked ? '🔖' : '📑'}</Text>
          <Text style={styles.actionLabel}>{bookmarked ? 'Saved' : i18n.t('bookmark')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handleSpeak}>
          <Text style={styles.actionIcon}>{speaking ? '⏹' : '🔊'}</Text>
          <Text style={styles.actionLabel}>{speaking ? 'Stop' : 'Listen'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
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
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#CC0000',
    marginBottom: 12,
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#0B3D91',
    borderRadius: 8,
  },
  retryText: {
    color: '#FFF',
    fontWeight: '600',
  },
  heroImage: {
    width: '100%',
    height: 240,
  },
  articleHeader: {
    padding: 20,
    paddingBottom: 12,
  },
  categoryRow: {
    marginBottom: 10,
  },
  category: {
    backgroundColor: '#0B3D91',
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A1A1A',
    lineHeight: 32,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  source: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
  summary: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#0B3D91',
  },
  summaryText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  body: {
    paddingHorizontal: 20,
  },
  bodyText: {
    fontSize: 16,
    color: '#1A1A1A',
    lineHeight: 28,
  },
  teluguText: {
    // Telugu text rendering works with system fonts
  },
  sourceLink: {
    padding: 20,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  sourceLinkText: {
    fontSize: 14,
    color: '#0B3D91',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#555',
  },
});