import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function sendOtp() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    setLoading(true);
    setError('');

    const { error: authError } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { shouldCreateUser: true },
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    router.push({ pathname: '/(auth)/verify', params: { email: trimmed } });
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-bg"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-1 justify-center px-8">
        {/* Brand */}
        <View className="mb-16">
          <Text className="text-4xl font-bold text-primary tracking-tight">Thabaat</Text>
          <Text className="text-base text-muted mt-2">Your burnout forecaster & coach</Text>
        </View>

        {/* Form */}
        <View className="gap-4">
          <Text className="text-sm text-muted uppercase tracking-widest">Your email</Text>

          <TextInput
            className="bg-card border border-border rounded-2xl px-5 py-4 text-ink text-base"
            placeholder="you@example.com"
            placeholderTextColor="#78716C"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoFocus
            value={email}
            onChangeText={(t) => { setEmail(t); setError(''); }}
            onSubmitEditing={sendOtp}
            returnKeyType="go"
          />

          {error ? (
            <Text className="text-critical text-sm">{error}</Text>
          ) : null}

          <Pressable
            className={`rounded-2xl py-4 items-center mt-2 ${loading ? 'bg-primary/60' : 'bg-primary'}`}
            onPress={sendOtp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-semibold text-base">Send verification code</Text>
            )}
          </Pressable>
        </View>

        <Text className="text-muted text-xs text-center mt-10 leading-5">
          We'll send a 6-digit code to your email.{'\n'}No password needed.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}
