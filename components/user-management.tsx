import { useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Pressable, FlatList, RefreshControl, Dimensions, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Button,
  Dialog,
  Portal,
  TextInput,
  Card,
  ActivityIndicator,
  FAB,
  Menu,
  PaperProvider,
} from 'react-native-paper';

// Ao rodar no emulador Android (Android Studio), use 10.0.2.2 para acessar o host
// Para dispositivo físico, troque para o IP do host, por exemplo: http://192.168.x.y:3333
const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3333' : 'http://localhost:3333';

const isWebPlatform = Platform.OS === 'web';
const screenWidth = Dimensions.get('window').width;
const maxWidth = Math.min(screenWidth, 900);
const containerPadding = isWebPlatform ? Math.max(16, screenWidth * 0.08) : 12;
const cardMargin = isWebPlatform ? 16 : 12;
const inputMargin = isWebPlatform ? 14 : 10;

type Usuario = {
  ID_US: number;
  NOME_US: string;
  EMAIL_US: string;
  CPF_US: string;
  CEP_US: string;
  LOGRADOURO_US: string;
  BAIRRO_US: string;
  CIDADE_US: string;
  ESTADO_US: string;
  NUMERO_US: string;
  COMPLEMENTO_US: string;
};

type FormData = {
  nome: string;
  email: string;
  cpf: string;
  cep: string;
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
  numero: string;
  complemento: string;
};

export function UserManagement() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    nome: '',
    email: '',
    cpf: '',
    cep: '',
    logradouro: '',
    bairro: '',
    cidade: '',
    estado: '',
    numero: '',
    complemento: '',
  });

  // Carrega a lista de usuários
  const carregarUsuarios = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/usuarios`);
      if (response.ok) {
        const data = await response.json();
        setUsuarios(data);
      } else {
        Alert.alert('Erro', 'Erro ao carregar usuários');
      }
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      Alert.alert('Erro', 'Erro de conexão ao carregar usuários');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Filtra usuários baseado no termo de busca
  const usuariosFiltrados = useMemo(() => {
    if (!searchTerm.trim()) {
      return usuarios;
    }
    
    const term = searchTerm.toLowerCase().trim();
    return usuarios.filter(
      (usuario) =>
        usuario.NOME_US.toLowerCase().includes(term) ||
        usuario.EMAIL_US.toLowerCase().includes(term) ||
        usuario.CPF_US.toLowerCase().includes(term)
    );
  }, [usuarios, searchTerm]);

  useEffect(() => {
    carregarUsuarios();
    
    // Verifica se existem dados de CEP para preencher o formulário
    const carregarCepData = async () => {
      try {
        const cepDataJson = await AsyncStorage.getItem('cepData');
        if (cepDataJson) {
          const cepData = JSON.parse(cepDataJson);
          setFormData((prev) => ({
            ...prev,
            cep: cepData.cep || '',
            logradouro: cepData.logradouro || '',
            bairro: cepData.bairro || '',
            cidade: cepData.cidade || '',
            estado: cepData.estado || '',
            numero: cepData.numero || '',
            complemento: cepData.complemento || '',
          }));
          
          // Abre o diálogo de cadastro automaticamente
          setDialogVisible(true);
          
          // Remove os dados do AsyncStorage após usar
          await AsyncStorage.removeItem('cepData');
        }
      } catch (error) {
        console.error('Erro ao carregar dados do CEP:', error);
      }
    };

    carregarCepData();
  }, [carregarUsuarios]);

  const limparFormulario = () => {
    setFormData({
      nome: '',
      email: '',
      cpf: '',
      cep: '',
      logradouro: '',
      bairro: '',
      cidade: '',
      estado: '',
      numero: '',
      complemento: '',
    });
    setSelectedUsuario(null);
    setIsEditing(false);
  };

  const abrirDialogoCadastro = () => {
    limparFormulario();
    setDialogVisible(true);
  };

  const abrirDialogoEdicao = (usuario: Usuario) => {
    setSelectedUsuario(usuario);
    setFormData({
      nome: usuario.NOME_US,
      email: usuario.EMAIL_US,
      cpf: usuario.CPF_US,
      cep: usuario.CEP_US,
      logradouro: usuario.LOGRADOURO_US,
      bairro: usuario.BAIRRO_US,
      cidade: usuario.CIDADE_US,
      estado: usuario.ESTADO_US,
      numero: usuario.NUMERO_US,
      complemento: usuario.COMPLEMENTO_US,
    });
    setIsEditing(true);
    setDialogVisible(true);
    setMenuVisible(false);
  };

  const abrirDialogoDelecao = (usuario: Usuario) => {
    setSelectedUsuario(usuario);
    setDeleteDialogVisible(true);
    setMenuVisible(false);
  };

  const salvarUsuario = async () => {
    // Validação básica
    if (!formData.nome.trim()) {
      Alert.alert('Erro', 'Nome é obrigatório');
      return;
    }
    if (!formData.email.trim()) {
      Alert.alert('Erro', 'Email é obrigatório');
      return;
    }

    try {
      setLoading(true);

      if (isEditing && selectedUsuario) {
        // Atualizar usuário existente
        const response = await fetch(`${API_URL}/usuarios/${selectedUsuario.ID_US}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          Alert.alert('Sucesso', 'Usuário atualizado com sucesso');
          await carregarUsuarios();
        } else {
          Alert.alert('Erro', 'Erro ao atualizar usuário');
        }
      } else {
        // Criar novo usuário
        const response = await fetch(`${API_URL}/usuarios`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          Alert.alert('Sucesso', 'Usuário cadastrado com sucesso');
          await carregarUsuarios();
        } else {
          Alert.alert('Erro', 'Erro ao cadastrar usuário');
        }
      }

      setDialogVisible(false);
      limparFormulario();
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
      Alert.alert('Erro', 'Erro de conexão ao salvar usuário');
    } finally {
      setLoading(false);
    }
  };

  const deletarUsuario = async () => {
    if (!selectedUsuario) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/usuarios/${selectedUsuario.ID_US}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        Alert.alert('Sucesso', 'Usuário deletado com sucesso');
        await carregarUsuarios();
      } else {
        Alert.alert('Erro', 'Erro ao deletar usuário');
      }

      setDeleteDialogVisible(false);
      setSelectedUsuario(null);
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      Alert.alert('Erro', 'Erro de conexão ao deletar usuário');
    } finally {
      setLoading(false);
    }
  };

  const renderUsuarioCard = ({ item }: { item: Usuario }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{item.NOME_US}</Text>
            <Text style={styles.cardSubtitle}>{item.EMAIL_US}</Text>
            <Text style={styles.cardText}>CPF: {item.CPF_US}</Text>
            {item.LOGRADOURO_US && (
              <Text style={styles.cardText}>
                {item.LOGRADOURO_US}, {item.NUMERO_US}
                {item.COMPLEMENTO_US ? ` - ${item.COMPLEMENTO_US}` : ''}
              </Text>
            )}
            {item.CIDADE_US && (
              <Text style={styles.cardText}>
                {item.CIDADE_US}, {item.ESTADO_US}
              </Text>
            )}
          </View>

          <Menu
            visible={menuVisible && selectedUsuario?.ID_US === item.ID_US}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <Pressable
                onPress={() => {
                  setSelectedUsuario(item);
                  setMenuVisible(true);
                }}
              >
                <Text style={styles.menuBtn}>⋮</Text>
              </Pressable>
            }
          >
            <Menu.Item
              onPress={() => abrirDialogoEdicao(item)}
              title="Editar"
            />
            <Menu.Item
              onPress={() => abrirDialogoDelecao(item)}
              title="Deletar"
            />
          </Menu>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading && usuarios.length === 0) {
    return (
      <View style={styles.container}>
        <ActivityIndicator animating size="large" />
      </View>
    );
  }

  return (
    <PaperProvider>
      <View style={styles.container}>
        <View style={styles.innerContainer}>
          {/* Campo de Busca */}
          <TextInput
            label="Buscar usuário..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            mode="outlined"
            left={<TextInput.Icon icon="magnify" />}
            style={styles.searchInput}
            placeholder="Nome, email ou CPF"
          />

          <FlatList
            data={usuariosFiltrados}
            renderItem={renderUsuarioCard}
            keyExtractor={(item) => item.ID_US.toString()}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={() => {
                setRefreshing(true);
                carregarUsuarios();
              }} />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {searchTerm ? 'Nenhum usuário encontrado' : 'Nenhum usuário cadastrado'}
                </Text>
              </View>
            }
            contentContainerStyle={usuariosFiltrados.length === 0 ? styles.flexGrow : {}}
          />
        </View>

        <FAB
          icon="plus"
          style={styles.fab}
          onPress={abrirDialogoCadastro}
          label="Novo"
        />

        {/* Diálogo para Cadastro/Edição */}
        <Portal>
          <Dialog
            visible={dialogVisible}
            onDismiss={() => {
              setDialogVisible(false);
              limparFormulario();
            }}
          >
            <Dialog.Title>
              {isEditing ? 'Editar Usuário' : 'Novo Usuário'}
            </Dialog.Title>
            <ScrollView style={styles.dialogContent}>
              <Dialog.Content>
                <TextInput
                  label="Nome *"
                  value={formData.nome}
                  onChangeText={(text) =>
                    setFormData({ ...formData, nome: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />

                <TextInput
                  label="Email *"
                  value={formData.email}
                  onChangeText={(text) =>
                    setFormData({ ...formData, email: text })
                  }
                  mode="outlined"
                  style={styles.input}
                  keyboardType="email-address"
                />

                <TextInput
                  label="CPF"
                  value={formData.cpf}
                  onChangeText={(text) =>
                    setFormData({ ...formData, cpf: text })
                  }
                  mode="outlined"
                  style={styles.input}
                  keyboardType="numeric"
                />

                <TextInput
                  label="CEP"
                  value={formData.cep}
                  onChangeText={(text) =>
                    setFormData({ ...formData, cep: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />

                <TextInput
                  label="Logradouro"
                  value={formData.logradouro}
                  onChangeText={(text) =>
                    setFormData({ ...formData, logradouro: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />

                <TextInput
                  label="Número"
                  value={formData.numero}
                  onChangeText={(text) =>
                    setFormData({ ...formData, numero: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />

                <TextInput
                  label="Complemento"
                  value={formData.complemento}
                  onChangeText={(text) =>
                    setFormData({ ...formData, complemento: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />

                <TextInput
                  label="Bairro"
                  value={formData.bairro}
                  onChangeText={(text) =>
                    setFormData({ ...formData, bairro: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />

                <TextInput
                  label="Cidade"
                  value={formData.cidade}
                  onChangeText={(text) =>
                    setFormData({ ...formData, cidade: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />

                <TextInput
                  label="Estado"
                  value={formData.estado}
                  onChangeText={(text) =>
                    setFormData({ ...formData, estado: text })
                  }
                  mode="outlined"
                  style={styles.input}
                />
              </Dialog.Content>
            </ScrollView>

            <Dialog.Actions>
              <Button
                onPress={() => {
                  setDialogVisible(false);
                  limparFormulario();
                }}
              >
                Cancelar
              </Button>
              <Button onPress={salvarUsuario} mode="contained">
                {isEditing ? 'Atualizar' : 'Cadastrar'}
              </Button>
            </Dialog.Actions>
          </Dialog>

          {/* Diálogo de Confirmação de Deleção */}
          <Dialog
            visible={deleteDialogVisible}
            onDismiss={() => setDeleteDialogVisible(false)}
          >
            <Dialog.Title>Confirmação</Dialog.Title>
            <Dialog.Content>
              <Text style={styles.confirmText}>
                Tem certeza que deseja deletar o usuário "
                {selectedUsuario?.NOME_US}"?
              </Text>
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setDeleteDialogVisible(false)}>
                Cancelar
              </Button>
              <Button onPress={deletarUsuario} mode="contained" textColor="white">
                Deletar
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: containerPadding,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  innerContainer: {
    width: isWebPlatform ? maxWidth : '100%',
    flex: 1,
  },
  searchInput: {
    marginBottom: inputMargin + 4,
    backgroundColor: '#FFFFFF',
    fontSize: isWebPlatform ? 16 : 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  flexGrow: {
    flexGrow: 1,
  },
  emptyText: {
    fontSize: isWebPlatform ? 18 : 16,
    color: '#999',
    textAlign: 'center',
  },
  card: {
    marginBottom: cardMargin,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: isWebPlatform ? 18 : 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: isWebPlatform ? 15 : 14,
    color: '#666',
    marginBottom: 6,
  },
  cardText: {
    fontSize: isWebPlatform ? 14 : 12,
    color: '#999',
    marginTop: 4,
    lineHeight: isWebPlatform ? 20 : 18,
  },
  menuBtn: {
    fontSize: isWebPlatform ? 28 : 24,
    paddingHorizontal: isWebPlatform ? 16 : 12,
    paddingVertical: isWebPlatform ? 12 : 8,
    color: '#2B7FE6',
  },
  fab: {
    position: 'absolute',
    margin: isWebPlatform ? 24 : 16,
    right: 0,
    bottom: 0,
  },
  dialogContent: {
    maxHeight: isWebPlatform ? 600 : '80%',
  },
  input: {
    marginBottom: inputMargin,
    backgroundColor: '#FFFFFF',
    fontSize: isWebPlatform ? 16 : 14,
  },
  confirmText: {
    fontSize: isWebPlatform ? 16 : 14,
    color: '#333',
    lineHeight: isWebPlatform ? 24 : 20,
  },
});
