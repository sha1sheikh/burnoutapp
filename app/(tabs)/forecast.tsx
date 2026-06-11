import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ForecastScreen() {
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pt-8 pb-12"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-10">
          <Text className="text-3xl font-bold text-ink">Forecast</Text>
          <Text className="text-muted mt-1">14-day burnout risk</Text>
        </View>

        <View className="bg-card border border-border rounded-3xl p-6">
          <Text className="text-xs text-muted uppercase tracking-widest mb-3">Coming soon</Text>
          <Text className="text-ink text-lg font-semibold mb-2">
            Your personalised forecast
          </Text>
          <Text className="text-muted text-sm leading-6">
            Once you complete the burnout trap diagnostic and log a few daily check-ins,
            your 14-day risk forecast will appear here with a clear explanation of what's
            driving it and one targeted antidote.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
