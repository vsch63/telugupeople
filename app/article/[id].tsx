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
import { addToHistory, saveBookmark, removeBookmark } from '@/db/sqlite';
import i18n from '@/i18n/translations';
import { Speech } from 'expo-speech';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams();
  const { language, isBookmarked, toggleBookmark } = useStore();
  const { data: article, isLoading, error, refetch } = useArticle(id as string);
  const [bookmarked, setBookmarked] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (article) {
      setBookmarked(isBookmarked(article.id));
      addToHistory(article);
    }
  }, [article]);

  const handleBookmark = async () => {
    if (!article) return;
    toggleBookmark(article.id);
    const newBookmarked = !bookmarked;
    setBookmarked(newBookmarked);
    if (newBookmarked) {
      await saveBookmark(article);
    } else {
      await removeBookmark(article.id);
    }
  };

  const handleSpeak = () => {
    if (!article) return;
    const text = language === 'telugu'
      ? article.body_te || article.body_en || article.summary_te || article.summary_en
      : article.body_en || article.body_te || article.summary_en || article.summary_te;
    if (text) {
      setSpeaking(true);
      Speech.speak(text.replace(/<[^>]*>/g, ''), {
        language: language === 'telugu' ? 'te-IN' : 'en-US',
        onDone: () => setSpeaking(false),
        onStopped: () => setSpeaking(false),
        onError: () => setSpeaking(false)
      });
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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {article.image_url && (
          <Image source={{ uri: article.image_url }} style={styles.heroImage} resizeMode="cover" />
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
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
          <Text style={styles.actionIcon}>📤</Text>
          <Text style={styles.actionLabel}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handleBookmark}>
          <Text style={styles.actionIcon}>{bookmarked ? '🔖' : '📑'}</Text>
          <Text style={styles.actionLabel}>{bookmarked ? 'Saved' : i18n.t('bookmark')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handleSpeak} disabled={speaking}>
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
  content: {
    paddingBottom: 100,
  },
  heroImage: {
    width: '100%',
    height: 240,
    backgroundColor: '#E8EAF0',
  },
  articleHeader: {
    padding: 16,
  },
  categoryRow: {
    marginBottom: 8,
  },
  category: {
    backgroundColor: '#0B3D91',
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
    lineHeight: 28,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  source: {
    fontSize: 13,
    color: '#666',
  },
  time: {
    fontSize: 13,
    color: '#999',
  },
  summary: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8F9FA',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEE',
    marginBottom: 16,
  },
  summaryText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  body: {
    paddingHorizontal: 16,
  },
  bodyText: {
    fontSize: 16,
    color: '#1A1A1A',
    lineHeight: 26,
  },
  teluguText: {
    // Telugu text rendering works with system fonts
  },
  sourceLink: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  sourceLinkText: {
    fontSize: 14,
    color: '#0B3D91',
    textDecorationLine: 'underline',
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 22,
    marginBottom: 2,
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#555',
  },
});