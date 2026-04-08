import { Tabs } from 'expo-router';
import React from 'react';
import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';

/**
 * LAYOUT DE NAVEGAÇÃO COM ABAS (Tab Navigation)
 * Define as duas principais abas da aplicação:
 * 1. Home (Buscar CEP) - Aba inicial com o formulário
 * 2. Explore - Aba secundária para futuras funcionalidades
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Não mostra header padrão
        tabBarButton: HapticTab, // Usa feedback háptico nos botões
        tabBarStyle: {
          backgroundColor: '#FFFFFF', // Fundo branco da barra de abas
          borderTopWidth: 1, // Borda superior
          borderTopColor: '#E0E0E0', // Cor cinza clara
          elevation: 3, // Sombra no Android
          height: 50, // Altura reduzida
        },
        tabBarActiveTintColor: '#2B7FE6', // Ícone azul quando aba ativa
        tabBarInactiveTintColor: '#CCCCCC', // Ícone cinza quando inativo
      }}>
      
      {/* ABA 1: HOME - Tela de busca de CEP */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={26} name="house.fill" color={color} />
          ),
        }}
      />

      {/* ABA 2: EXPLORE - Tela para futuras funcionalidades */}
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Buscar',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={26} name="magnifyingglass" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}