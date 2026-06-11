import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ToolkitScreen() {
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pt-8 pb-12"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-10">
          <Text className="text-3xl font-bold text-ink">Toolkit</Text>
          <Text className="text-muted mt-1">Dopamine reset & boundaries</Text>
        </View>

        <View className="bg-card border border-border rounded-3xl p-6 mb-4">
          <Text className="text-xs text-muted uppercase tracking-widest mb-3">Coming soon</Text>
          <Text className="text-ink text-lg font-semibold mb-2">Tech reset checklist</Text>
          <Text className="text-muted text-sm leading-6">
            A one-time setup guide to reduce digital noise: phone wallpaper,
            notification settings, greyscale mode, and scheduled tech-free zones.
          </Text>
        </View>

        <View className="bg-card border border-border rounded-3xl p-6">
          <Text className="text-xs text-muted uppercase tracking-widest mb-3">Coming soon</Text>
          <Text className="text-ink text-lg font-semibold mb-2">Opportunity-cost helper</Text>
          <Text className="text-muted text-sm leading-6">
            Before you say yes to another commitment, pause and ask: what am I really
            saying no to?
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
