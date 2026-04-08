import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

/**
 * TELA MODAL
 * Uma tela modal que aparece sobre o conteúdo principal
 * Pode ser usada para confirmações, alertas ou diálogos importantes
 */
export default function ModalScreen() {
  return (
    <View style={styles.container}>
      {/* Título do modal */}
      <Text style={styles.title}>Modal</Text>

      {/* 
        Link que retorna à tela anterior
        href="/" - volta para a home
        dismissTo - fecha o modal
      */}
      <Link href="/" dismissTo style={styles.button}>
        <Text style={styles.buttonText}>Voltar</Text>
      </Link>
    </View>
  );
}

/**
 * Estilos do modal
 */
const styles = StyleSheet.create({
  // Container principal centralizado
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Fundo branco
    alignItems: 'center', // Centraliza horizontalmente
    justifyContent: 'center', // Centraliza verticalmente
  },
  // Estilo do título
  title: {
    fontSize: 22,
    color: '#000000', // Preto
    marginBottom: 20,
  },
  // Estilo do botão de voltar
  button: {
    backgroundColor: '#2B7FE6', // Azul
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  // Estilo do texto do botão
  buttonText: {
    color: '#fff', // Branco
    fontWeight: '600',
  },
});