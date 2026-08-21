import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Category } from '@/services/api';
import { useStore } from '@/store/useStore';
import i18n from '@/i18n/translations';

export function CategoryTabs({
  categories,
  selected,
  onSelect
}: {
  categories: Category[];
  selected: string | null;
  onSelect: (slug: string | null) => void;
}) {
  const { language } = useStore();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={[styles.tab, selected === null && styles.activeTab]}
        onPress={() => onSelect(null)}
      >
        <Text style={[styles.tabText, selected === null && styles.activeText]}>
          {i18n.t('cat_general')}
        </Text>
      </TouchableOpacity>

      {categories.map((cat) => (
        <TouchableOpacity
          key={cat.slug}
          style={[styles.tab, selected === cat.slug && styles.activeTab]}
          onPress={() => onSelect(cat.slug)}
        >
          <Text style={[styles.tabText, selected === cat.slug && styles.activeText]}>
            {language === 'telugu' ? cat.label_te : cat.label_en}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  content: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#F0F2F5',
  },
  activeTab: {
    backgroundColor: '#0B3D91',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
  },
  activeText: {
    color: '#FFF',
  }
});