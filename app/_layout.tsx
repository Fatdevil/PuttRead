import { Stack } from 'expo-router';
import { colors } from '../src/theme/colors';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'PuttRead', headerShown: false }} />
      <Stack.Screen name="calibration" options={{ title: 'Calibration' }} />
      <Stack.Screen name="new-scan" options={{ title: 'New Scan' }} />
      <Stack.Screen name="history" options={{ title: 'History' }} />
    </Stack>
  );
}
