import { StyleSheet, Text, View } from 'react-native';

/**
 * TELA EXPLORAR (Segunda aba da aplicação)
 * Tela destinada para futuras funcionalidades
 * No momento serve como espaço para novas features
 */
export default function ExploreScreen() {
  return (
    <View style={styles.container}>
      {/* Título da página */}
      <Text style={styles.title}>Explorar</Text>
      
      {/* Texto informativo sobre a tela */}
      <Text style={styles.subtitle}>
        Aqui você pode adicionar novas funcionalidades futuramente.
      </Text>
    </View>
  );
}

/**
 * Estilos da tela Explorar
 */
const styles = StyleSheet.create({
  // Container principal com fundo branco
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 8,
  },
  // Estilo do título
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000', // Título em preto
    marginBottom: 8,
  },
  // Estilo do subtítulo/descrição
  subtitle: {
    fontSize: 14,
    color: '#333', // Cinza mais escuro para o texto descritivo
  },
});