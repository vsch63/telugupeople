import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useStore } from '@/store/useStore';
import { LanguageToggle } from '@/components/LanguageToggle';
import i18n from '@/i18n/translations';
import * as Notifications from 'expo-notifications';

export default function SettingsScreen() {
  const { language, setLanguage } = useStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    checkNotificationPermissions();
  }, []);

  const checkNotificationPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setNotificationsEnabled(status === 'granted');
  };

  const requestNotificationPermissions = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setNotificationsEnabled(status === 'granted');
    if (status !== 'granted') {
      Alert.alert(
        'Permissions needed',
        'Enable notifications to receive breaking news alerts.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appTitle}>{i18n.t('settings')}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{i18n.t('language')}</Text>
        <LanguageToggle />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{i18n.t('theme')}</Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>{i18n.t('dark_mode')}</Text>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            thumbColor={darkMode ? '#0B3D91' : '#FFF'}
            trackColor={{ false: '#DDD', true: '#0B3D91' }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Breaking News Alerts</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={requestNotificationPermissions}
            thumbColor={notificationsEnabled ? '#0B3D91' : '#FFF'}
            trackColor={{ false: '#DDD', true: '#0B3D91' }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>{i18n.t('version')}</Text>
          <Text style={styles.settingValue}>1.0.0</Text>
        </View>
        <TouchableOpacity style={styles.link} onPress={() => Alert.alert('Telugu People', 'A news aggregator for Andhra Pradesh & Telangana')}>
          <Text style={styles.linkText}>About Telugu People</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.link} onPress={() => Alert.alert('Data Sources', 'OneIndia Telugu RSS, TeluguPeople.com (scraped)')}>
          <Text style={styles.linkText}>Data Sources</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0B3D91',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
  },
  settingValue: {
    fontSize: 16,
    color: '#888',
  },
  link: {
    paddingVertical: 12,
  },
  linkText: {
    fontSize: 16,
    color: '#0B3D91',
    fontWeight: '600',
  },
});