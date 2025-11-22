import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CarritoProvider } from '@/context/CarritoContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <CarritoProvider>
        <Stack>

          {/* Pantalla inicial */}
          <Stack.Screen name="index" options={{ headerShown: false }} />

          {/* Autenticación */}
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="registro" options={{ headerShown: false }} />
          <Stack.Screen name="recuperarcontrasena" options={{ headerShown: false }} />

          {/* Tabs (Dashboard principal) */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          {/* Otras pantallas */}
          <Stack.Screen name="localizacion" options={{ title: 'Verificar' }} />

        </Stack>

        <StatusBar style="auto" />
      </CarritoProvider>
    </ThemeProvider>
  );
}
