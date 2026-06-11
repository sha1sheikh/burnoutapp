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
import { router, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [resent, setResent] = useState(false);

  async function verify() {
    if (code.trim().length !== 6) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    setLoading(true);
    setError('');

    const { error: authError } = await supabase.auth.verifyOtp({
      email: email!,
      token: code.trim(),
      type: 'email',
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }
    // SessionProvider will pick up the new session and redirect to (tabs)
  }

  async function resend() {
    setResending(true);
    setError('');
    await supabase.auth.signInWithOtp({
      email: email!,
      options: { shouldCreateUser: true },
    });
    setResending(false);
    setResent(true);
    setTimeout(() => setResent(false), 4000);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-bg"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-1 justify-center px-8">
        {/* Back */}
        <Pressable className="absolute top-16 left-8" onPress={() => router.back()}>
          <Text className="text-primary text-base">← Back</Text>
        </Pressable>

        {/* Heading */}
        <View className="mb-12">
          <Text className="text-3xl font-bold text-ink">Check your email</Text>
          <Text className="text-muted text-base mt-3 leading-6">
            We sent a 6-digit code to{'\n'}
            <Text className="text-ink font-medium">{email}</Text>
          </Text>
        </View>

        {/* Form */}
        <View className="gap-4">
          <Text className="text-sm text-muted uppercase tracking-widest">Verification code</Text>

          <TextInput
            className="bg-card border border-border rounded-2xl px-5 py-4 text-ink text-2xl tracking-[0.3em] text-center"
            placeholder="123456"
            placeholderTextColor="#78716C"
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
            value={code}
            onChangeText={(t) => { setCode(t.replace(/\D/g, '')); setError(''); }}
            onSubmitEditing={verify}
            returnKeyType="go"
          />

          {error ? (
            <Text className="text-critical text-sm">{error}</Text>
          ) : null}

          <Pressable
            className={`rounded-2xl py-4 items-center mt-2 ${loading ? 'bg-primary/60' : 'bg-primary'}`}
            onPress={verify}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-semibold text-base">Verify & sign in</Text>
            )}
          </Pressable>
        </View>

        {/* Resend */}
        <View className="mt-8 items-center">
          {resent ? (
            <Text className="text-primary-light text-sm">Code resent — check your inbox.</Text>
          ) : (
            <Pressable onPress={resend} disabled={resending}>
              <Text className="text-muted text-sm">
                {resending ? 'Resending…' : "Didn't get it? Resend code"}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
