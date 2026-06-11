import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formattedDate() {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export default function TodayScreen() {
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [hasTrapScores, setHasTrapScores] = useState<boolean | null>(null);
  const [valuesMode, setValuesMode] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, values_mode')
        .eq('id', user.id)
        .single();

      if (profile) {
        setDisplayName(profile.display_name);
        setValuesMode(profile.values_mode);
      }

      const { data: scores } = await supabase
        .from('trap_scores')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      setHasTrapScores(!!scores && scores.length > 0);
    }
    load();
  }, []);

  const name = displayName || 'there';

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pt-8 pb-12"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-10">
          <Text className="text-3xl font-bold text-ink">
            {greeting()}, {name}
          </Text>
          <Text className="text-muted mt-1">{formattedDate()}</Text>
        </View>

        {/* Diagnostic prompt (if no scores yet) */}
        {hasTrapScores === false && (
          <Pressable
            className="bg-primary rounded-3xl p-6 mb-6 active:opacity-80"
            onPress={() => router.push('/diagnostic')}
          >
            <Text className="text-white text-xs uppercase tracking-widest mb-2">Start here</Text>
            <Text className="text-white text-xl font-bold leading-tight">
              Discover your burnout traps
            </Text>
            <Text className="text-white/80 text-sm mt-2 leading-5">
              A short quiz to map your dominant patterns — takes about 3 minutes.
            </Text>
            <Text className="text-white mt-4 font-semibold">Begin →</Text>
          </Pressable>
        )}

        {/* Daily check-in card (placeholder for Phase 3) */}
        {hasTrapScores && (
          <View className="bg-card border border-border rounded-3xl p-6 mb-6">
            <Text className="text-xs text-muted uppercase tracking-widest mb-3">Today</Text>
            <Text className="text-ink text-lg font-semibold mb-1">How's your energy?</Text>
            <Text className="text-muted text-sm">Daily check-in coming in the next update.</Text>
          </View>
        )}

        {/* Forecast teaser */}
        <Pressable
          className="bg-card border border-border rounded-3xl p-6 mb-6 active:opacity-80"
          onPress={() => router.push('/(tabs)/forecast')}
        >
          <Text className="text-xs text-muted uppercase tracking-widest mb-2">14-day outlook</Text>
          <Text className="text-ink text-lg font-semibold">Burnout forecast</Text>
          <Text className="text-muted text-sm mt-1">
            {hasTrapScores
              ? 'Your personalised risk forecast will appear here.'
              : 'Complete your diagnostic to unlock your forecast.'}
          </Text>
        </Pressable>

        {/* Anchor quote (values mode) */}
        {valuesMode && (
          <View className="mt-4 px-2">
            <Text className="text-muted text-sm italic leading-6 text-center">
              "In the remembrance of Allah do hearts find rest."
            </Text>
            <Text className="text-muted/60 text-xs text-center mt-1">Qur'an 13:28</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
