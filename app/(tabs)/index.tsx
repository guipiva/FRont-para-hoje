import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { CepSearch } from '@/components/cep-search';

/**
 * TELA HOME (Primeira aba da aplicação)
 * Esta é a tela principal que exibe o componente de busca de CEP
 * Fica dentro de uma SafeAreaView para respeitar as áreas seguras do dispositivo
 */
export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Título da página */}
      <Text style={styles.title}>Consultar CEP</Text>
      
      {/* Componente principal que contém o formulário de busca de CEP */}
      <CepSearch />
    </SafeAreaView>
  );
}

/**
 * Estilos da tela Home
 */
const styles = StyleSheet.create({
  // Container principal com fundo branco e padding mínimo
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Fundo branco
    padding: 8,
    alignItems: 'center', // Centra horitzontalmente
  },
  // Estilo do título principal
  title: {
    fontSize: 22, // Fonte um pouco maior
    fontWeight: '600', // Semi-bold
    color: '#000000', // Preto para boa legibilidade
    marginBottom: 10,
    textAlign: 'center', // Texto centralizado
  },
});