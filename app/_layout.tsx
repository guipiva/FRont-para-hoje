import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { Provider as PaperProvider } from 'react-native-paper';

import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * CONFIGURAÇÃO DE ROTEAMENTO
 * Define qual tela será renderizada como raiz (anchor)
 */
export const unstable_settings = {
  anchor: '(tabs)', // Define as abas como entrada principal
};

/**
 * LAYOUT RAIZ DA APLICAÇÃO
 * Define:
 * - Tema global (Light/Dark)
 * - Provider do React Navigation
 * - Provider do React Native Paper (componentes Material Design)
 * - Estrutura de navegação da aplicação
 */
export default function RootLayout() {
  // Detecta se o usuário prefere tema claro ou escuro
  const colorScheme = useColorScheme();

  return (
    // Provider do React Native Paper para componentes Material Design
    <PaperProvider>
      {/* Provider de tema do React Navigation */}
      <ThemeProvider value={DefaultTheme}>
        {/* Stack de navegação */}
        <Stack>
          {/* Tela principal (abas) - sem header padrão */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          
          {/* Modal - apresentado sobre a tela anterior */}
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        
        {/* Status bar estilizado conforme tema */}
        <StatusBar style="auto" />
      </ThemeProvider>
    </PaperProvider>
  );
}
