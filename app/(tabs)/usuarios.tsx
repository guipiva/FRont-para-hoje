import { SafeAreaView, StyleSheet } from 'react-native';
import { UserManagement } from '@/components/user-management';

/**
 * TELA DE GERENCIAMENTO DE USUÁRIOS
 * Esta tela permite criar, listar, atualizar e deletar usuários
 */
export default function UsuariosScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <UserManagement />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
});
