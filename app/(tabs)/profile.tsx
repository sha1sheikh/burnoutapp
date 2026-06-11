import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Switch,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [valuesMode, setValuesMode] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email ?? '');

      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, values_mode')
        .eq('id', user.id)
        .single();

      if (profile) {
        setDisplayName(profile.display_name ?? '');
        setValuesMode(profile.values_mode);
      }
    }
    load();
  }, []);

  async function save() {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('profiles')
        .upsert({ id: user.id, display_name: displayName.trim() || null, values_mode: valuesMode });
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function toggleValuesMode(value: boolean) {
    setValuesMode(value);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('profiles')
        .upsert({ id: user.id, values_mode: value });
    }
  }

  function confirmSignOut() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pt-8 pb-12"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-3xl font-bold text-ink mb-10">Profile</Text>

        {/* Account info */}
        <View className="mb-8">
          <Text className="text-xs text-muted uppercase tracking-widest mb-4">Account</Text>
          <View className="bg-card border border-border rounded-3xl overflow-hidden">
            <View className="px-5 py-4 border-b border-border">
              <Text className="text-xs text-muted mb-1">Email</Text>
              <Text className="text-ink">{email}</Text>
            </View>
            <View className="px-5 py-4">
              <Text className="text-xs text-muted mb-2">Display name</Text>
              <TextInput
                className="text-ink text-base"
                placeholder="Your name"
                placeholderTextColor="#78716C"
                value={displayName}
                onChangeText={setDisplayName}
                returnKeyType="done"
                onSubmitEditing={save}
              />
            </View>
          </View>

          <Pressable
            className={`mt-3 rounded-2xl py-3 px-5 items-center ${saving ? 'bg-primary/60' : 'bg-primary'}`}
            onPress={save}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text className="text-white font-semibold">
                {saved ? 'Saved ✓' : 'Save changes'}
              </Text>
            )}
          </Pressable>
        </View>

        {/* Settings */}
        <View className="mb-8">
          <Text className="text-xs text-muted uppercase tracking-widest mb-4">Preferences</Text>
          <View className="bg-card border border-border rounded-3xl px-5 py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 mr-4">
                <Text className="text-ink font-medium">Faith framing</Text>
                <Text className="text-muted text-xs mt-0.5 leading-4">
                  Islamic context, quotes, and terminology. Turn off for a neutral experience.
                </Text>
              </View>
              <Switch
                value={valuesMode}
                onValueChange={toggleValuesMode}
                trackColor={{ false: '#E7E5E4', true: '#52B788' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Sign out */}
        <Pressable
          className="bg-card border border-border rounded-3xl py-4 items-center active:opacity-70"
          onPress={confirmSignOut}
        >
          <Text className="text-critical font-medium">Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
