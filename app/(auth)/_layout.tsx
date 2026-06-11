import { Redirect, Stack } from 'expo-router';
import { useSession } from '@/context/auth';

export default function AuthLayout() {
  const session = useSession();

  if (session === undefined) return null;
  if (session) return <Redirect href="/(tabs)" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="verify" />
    </Stack>
  );
}
