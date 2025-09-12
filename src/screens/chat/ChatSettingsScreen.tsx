import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { ChatStackParamList } from '../../types/navigation';

type ChatSettingsScreenNavigationProp = StackNavigationProp<ChatStackParamList, 'ChatSettings'>;
type ChatSettingsScreenRouteProp = RouteProp<ChatStackParamList, 'ChatSettings'>;

export default function ChatSettingsScreen() {
  const navigation = useNavigation<ChatSettingsScreenNavigationProp>();
  const route = useRoute<ChatSettingsScreenRouteProp>();
  const { t } = useTranslation();
  
  const { chatId } = route.params;
  
  const [settings, setSettings] = useState({
    muteNotification: false,
    customNotification: false,
    protectedChat: false,
    hideChatHistory: false,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const renderSettingItem = (
    icon: string,
    title: string,
    settingKey: keyof typeof settings,
    onPress?: () => void
  ) => (
    <TouchableOpacity 
      style={styles.settingItem}
      onPress={onPress || (() => toggleSetting(settingKey))}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon as any} size={24} color="#4CAF50" />
        <Text style={styles.settingTitle}>{title}</Text>
      </View>
      {onPress ? (
        <Ionicons name="chevron-forward" size={20} color="#666" />
      ) : (
        <Switch
          value={settings[settingKey]}
          onValueChange={() => toggleSetting(settingKey)}
          trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
          thumbColor={settings[settingKey] ? 'white' : '#F4F3F4'}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chat Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          {renderSettingItem('notifications-off', t('muteNotification'), 'muteNotification')}
          {renderSettingItem('notifications', t('customNotification'), 'customNotification')}
          {renderSettingItem('shield-checkmark', t('protectedChat'), 'protectedChat')}
          {renderSettingItem('eye-off', t('hideChatHistory'), 'hideChatHistory')}
        </View>

        <View style={styles.section}>
          {renderSettingItem('people', t('addToGroup'), 'muteNotification', () => {
            // Handle add to group
          })}
          {renderSettingItem('color-palette', t('customColorChat'), 'muteNotification', () => {
            // Handle custom color
          })}
          {renderSettingItem('image', t('customBackgroundChat'), 'muteNotification', () => {
            // Handle custom background
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: 'white',
    marginTop: 10,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
  },
});
