import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Article } from '@/services/api';
import { useStore } from '@/store/useStore';
import i18n from '@/i18n/translations';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/te';

dayjs.extend(relativeTime);

export function ArticleCard({ article, onPress }: { article: Article; onPress: () => void }) {
  const { language, isBookmarked, toggleBookmark } = useStore();

  const title = language === 'telugu' ? article.title_te || article.title_en : article.title_en || article.title_te;
  const summary = language === 'telugu' ? article.summary_te || article.summary_en : article.summary_en || article.summary_te;

  const timeAgo = dayjs(article.published_at || article.scraped_at).fromNow();
  const bookmarked = isBookmarked(article.id);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {article.image_url && (
        <Image source={{ uri: article.image_url }} style={styles.image} resizeMode="cover" />
      )}
      <View style={styles.content}>
        <View style={styles.metaRow}>
          {article.category_label_en && (
            <Text style={styles.category}>{article.category_label_en}</Text>
          )}
          <Text style={styles.source}>{article.source_name}</Text>
          <Text style={styles.time}>{timeAgo}</Text>
        </View>

        <Text style={[styles.title, language === 'telugu' && styles.teluguText]} numberOfLines={2}>
          {title || 'Untitled'}
        </Text>

        {summary && (
          <Text style={[styles.summary, language === 'telugu' && styles.teluguText]} numberOfLines={2}>
            {summary}
          </Text>
        )}

        <TouchableOpacity
          style={styles.bookmarkBtn}
          onPress={() => toggleBookmark(article.id)}
        >
          <Text style={styles.bookmarkIcon}>{bookmarked ? '🔖' : '📑'}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginHorizontal: 12,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: '#E8EAF0',
  },
  content: {
    padding: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  category: {
    backgroundColor: '#0B3D91',
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
    textTransform: 'uppercase',
  },
  source: {
    fontSize: 11,
    color: '#888',
    flex: 1,
  },
  time: {
    fontSize: 11,
    color: '#AAA',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
    lineHeight: 22,
  },
  summary: {
    fontSize: 13,
    color: '#555',
    lineHeight: 19,
  },
  teluguText: {
    fontFamily: 'System',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    padding: 6,
  },
  bookmarkIcon: {
    fontSize: 16,
  }
});