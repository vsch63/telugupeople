import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useStore } from '@/store/useStore';
import i18n from '@/i18n/translations';

export function LanguageToggle() {
  const { language, setLanguage } = useStore();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, language === 'english' && styles.active]}
        onPress={() => setLanguage('english')}
      >
        <Text style={[styles.text, language === 'english' && styles.activeText]}>
          {i18n.t('english')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, language === 'telugu' && styles.active]}
        onPress={() => setLanguage('telugu')}
      >
        <Text style={[styles.text, language === 'telugu' && styles.activeText]}>
          {i18n.t('telugu')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#E8EAF0',
    borderRadius: 20,
    padding: 2,
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  active: {
    backgroundColor: '#0B3D91',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  activeText: {
    color: '#FFF',
  }
});