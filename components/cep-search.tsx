import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, Alert, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator,
  Button,
  Card,
  Dialog,
  HelperText,
  Menu,
  Portal,
  Text,
  TextInput,
} from 'react-native-paper';

/** Tipo para representar um estado brasileiro com UF e nome completo */
type BrazilianState = {
  uf: string;
  name: string;
};

/** Tipo para armazenar a resposta da API ViaCEP com dados de endereço */
type ViaCepResponse = {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
};

/** Função que retorna um array com todos os 27 estados brasileiros */
function getBrazilianStates(): BrazilianState[] {
  return [
    { uf: 'AC', name: 'Acre' },
    { uf: 'AL', name: 'Alagoas' },
    { uf: 'AP', name: 'Amapa' },
    { uf: 'AM', name: 'Amazonas' },
    { uf: 'BA', name: 'Bahia' },
    { uf: 'CE', name: 'Ceara' },
    { uf: 'DF', name: 'Distrito Federal' },
    { uf: 'ES', name: 'Espirito Santo' },
    { uf: 'GO', name: 'Goias' },
    { uf: 'MA', name: 'Maranhao' },
    { uf: 'MT', name: 'Mato Grosso' },
    { uf: 'MS', name: 'Mato Grosso do Sul' },
    { uf: 'MG', name: 'Minas Gerais' },
    { uf: 'PA', name: 'Para' },
    { uf: 'PB', name: 'Paraiba' },
    { uf: 'PR', name: 'Parana' },
    { uf: 'PE', name: 'Pernambuco' },
    { uf: 'PI', name: 'Piaui' },
    { uf: 'RJ', name: 'Rio de Janeiro' },
    { uf: 'RN', name: 'Rio Grande do Norte' },
    { uf: 'RS', name: 'Rio Grande do Sul' },
    { uf: 'RO', name: 'Rondonia' },
    { uf: 'RR', name: 'Roraima' },
    { uf: 'SC', name: 'Santa Catarina' },
    { uf: 'SP', name: 'Sao Paulo' },
    { uf: 'SE', name: 'Sergipe' },
    { uf: 'TO', name: 'Tocantins' },
  ];
}

export function CepSearch() {
  const router = useRouter();

  // Estado para armazenar o CEP digitado no formato "XXXXX-XXX"
  const [cep, setCep] = useState('');
  
  // Estado para armazenar o número do endereço digitado pelo usuário
  const [numero, setNumero] = useState('');
  
  // Estado para armazenar o complemento do endereço (apto, loja, etc)
  const [complemento, setComplemento] = useState('');
  
  // Estado para armazenar o UF (estado) selecionado
  const [estado, setEstado] = useState('');
  
  // Estado que indica se uma requisição está em andamento (para mostrar spinner)
  const [loading, setLoading] = useState(false);
  
  // Estado que controla se o menu de seleção de estados está aberto
  const [stateMenuVisible, setStateMenuVisible] = useState(false);
  
  // Estado para armazenar mensagens de erro
  const [errorMessage, setErrorMessage] = useState('');
  
  // Estado que armazena os dados do endereço retornados pela API ViaCEP
  const [address, setAddress] = useState<ViaCepResponse | null>(null);

  // Memo que extrai apenas os dígitos do CEP (remove formatação e hífens)
  const cepDigits = useMemo(() => cep.replace(/\D/g, ''), [cep]);

  /** Função que formata o CEP enquanto o usuário digita (adiciona o hífen automaticamente) */
  const formatCep = (value: string) => {
    // Remove qualquer caractere que não seja dígito
    const digits = value.replace(/\D/g, '').slice(0, 8);

    // Se tem 5 dígitos ou menos, retorna sem formatação
    if (digits.length <= 5) {
      return digits;
    }

    // Se tem mais de 5, formata como XXXXX-XXX
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  };

  /** Memo que retorna o nome completo do estado baseado no UF selecionado */
  const selectedStateLabel = useMemo(() => {
    const selected = getBrazilianStates().find((item) => item.uf === estado);
    return selected ? `${selected.name} (${selected.uf})` : '';
  }, [estado]);

  /** 
   * Função que busca o endereço na API ViaCEP usando o CEP digitado
   * - Valida se o CEP tem 8 dígitos
   * - Faz requisição para https://viacep.com.br/ws/{cep}/json/
   * - Preenche os campos automaticamente com os dados retornados
   * - Trata erros e exibe mensagens apropriadas
   */
  const handleSearch = async () => {
    // Valida se o CEP tem exatamente 8 dígitos
    if (cepDigits.length !== 8) {
      setAddress(null);
      setErrorMessage('Digite um CEP valido com 8 numeros.');
      return;
    }

    // Inicia o carregamento e limpa mensagens de erro anteriores
    setLoading(true);
    setErrorMessage('');

    try {
      // Faz a requisição para a API ViaCEP com timeout/abort
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout

      const response = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`, { signal: controller.signal });
      clearTimeout(timeoutId);

      // Verifica se a resposta foi bem-sucedida
      if (!response.ok) {
        throw new Error('Falha na consulta do CEP.');
      }

      // Converte a resposta em JSON
      const data: ViaCepResponse = await response.json();

      // Verifica se a API retornou um erro (CEP não encontrado)
      if (data.erro) {
        setAddress(null);
        setComplemento('');
        setEstado('');
        setErrorMessage('CEP nao encontrado. Tente novamente.');
        return;
      }

      // Se tudo correu bem, atualiza os estados com os dados retornados
      setAddress(data);
      setComplemento(data.complemento || '');
      setEstado(data.uf || '');
    } catch {
      // Se ocorrer erro na requisição, limpa dados e exibe mensagem
      setAddress(null);
      setComplemento('');
      setEstado('');
      // Detecta se foi aborto por timeout
      // (AbortError é lançado quando controller.abort() é chamado)
      setErrorMessage('Nao foi possivel consultar o CEP. Verifique a conexao e tente novamente.');
    } finally {
      // Finaliza o carregamento em qualquer situação
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.innerContainer}>
        {/* Input para o usuário digitar o CEP */}
        <TextInput
          label="Digite o CEP"
          mode="outlined"
          keyboardType="number-pad"
          value={cep}
          onChangeText={(value) => setCep(formatCep(value))}
          maxLength={9}
          placeholder="Ex: 01001000"
          textColor="#000000"
          activeOutlineColor="#2B7FE6"
          style={styles.input}
        />

        {/* Botão para acionar a busca do CEP na API ViaCEP */}
        <Button mode="contained" buttonColor="#2B7FE6" onPress={handleSearch} disabled={loading} style={styles.button}>
          Buscar CEP
        </Button>

        {/* Spinner de carregamento que aparece enquanto a requisição está em andamento */}
        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator animating size="small" />
            <Text>Carregando dados...</Text>
          </View>
        )}

        {/* Exibe mensagens de erro quando algo dá errado */}
        <HelperText type="error" visible={Boolean(errorMessage)}>
          {errorMessage}
        </HelperText>

        {/* Card que contém os dados do endereço retornados pela API */}
        <Card style={styles.card}>
          <Card.Content>
            {/* Título da seção "Dados do endereço" */}
            <Text variant="titleMedium" style={[styles.sectionTitle, { color: '#000000' }]}>
              Dados do endereco
            </Text>

            {/* Campos de endereço que vêm da API ViaCEP (somente leitura) */}
            <TextInput label="Logradouro" mode="outlined" value={address?.logradouro ?? ''} editable={false} textColor="#000000" style={styles.input} />
            <TextInput label="Bairro" mode="outlined" value={address?.bairro ?? ''} editable={false} textColor="#000000" style={styles.input} />
            <TextInput label="Cidade" mode="outlined" value={address?.localidade ?? ''} editable={false} textColor="#000000" style={styles.input} />
            
            {/* Menu dropdown para selecionar o estado (UF) */}
            <Menu
              visible={stateMenuVisible}
              onDismiss={() => setStateMenuVisible(false)}
              anchor={
                <Pressable style={styles.stateSelectTrigger} onPress={() => setStateMenuVisible(true)}>
                  <Text style={styles.stateLabel}>Estado</Text>
                  <Text>{selectedStateLabel || 'Selecionar estado'}</Text>
                </Pressable>
              }>
              {/* Lista rolável com todos os 27 estados brasileiros */}
              <ScrollView style={styles.menuScroll}>
                {getBrazilianStates().map((item) => (
                  <Menu.Item
                    key={item.uf}
                    title={`${item.name} (${item.uf})`}
                    onPress={() => {
                      setEstado(item.uf);
                      setStateMenuVisible(false);
                    }}
                  />
                ))}
              </ScrollView>
            </Menu>

            {/* Input para o usuário digitar o número do endereço */}
            <TextInput
              label="Numero"
              mode="outlined"
              keyboardType="number-pad"
              value={numero}
              onChangeText={setNumero}
              placeholder="Digite o numero"
              textColor="#000000"
              activeOutlineColor="#2B7FE6"
              style={styles.input}
            />
            
            {/* Input para o usuário digitar complementos (apto, sala, etc) */}
            <TextInput
              label="Complemento"
              mode="outlined"
              value={complemento}
              onChangeText={setComplemento}
              placeholder="Digite o complemento"
              textColor="#000000"
              activeOutlineColor="#2B7FE6"
              style={styles.input}
            />

            {/* Botão para enviar o cadastro (função a ser implementada) */}
            <View style={styles.buttonWrapper}>
              <Button 
                mode="contained" 
                buttonColor="#2B7FE6" 
                onPress={async () => {
                  if (!address) {
                    Alert.alert('Erro', 'Por favor, busque um CEP primeiro');
                    return;
                  }

                  try {
                    // Salva os dados do CEP no AsyncStorage
                    const cepData = {
                      cep: cep,
                      logradouro: address.logradouro,
                      bairro: address.bairro,
                      cidade: address.localidade,
                      estado: estado,
                      numero: numero,
                      complemento: complemento,
                    };

                    await AsyncStorage.setItem('cepData', JSON.stringify(cepData));

                    // Navega para a aba de usuários
                    router.push('/usuarios');
                  } catch (error) {
                    Alert.alert('Erro', 'Erro ao passar dados para cadastro');
                    console.error('Erro:', error);
                  }
                }}
                style={styles.button}
              >
                Cadastrar
              </Button>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}

/** Estilos para o componente CepSearch */
const isWebPlatform = Platform.OS === 'web';
const screenWidth = Dimensions.get('window').width;
const maxWidth = Math.min(screenWidth, 900);
const containerPadding = isWebPlatform ? Math.max(16, screenWidth * 0.08) : 12;
const cardMargin = isWebPlatform ? 16 : 12;
const inputMargin = isWebPlatform ? 14 : 10;

const styles = StyleSheet.create({
  // Container principal - define layout e cores de fundo
  container: {
    flex: 1,
    padding: containerPadding,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  innerContainer: {
    width: isWebPlatform ? maxWidth : '100%',
    flex: 1,
  },
  // Estilo dos inputs/campos de texto
  input: {
    marginBottom: inputMargin,
    backgroundColor: '#F9F9F9',
    fontSize: isWebPlatform ? 16 : 14,
  },
  // Estilo do botão de busca
  button: {
    marginTop: 4,
    marginBottom: inputMargin,
    backgroundColor: '#2B7FE6',
    height: isWebPlatform ? 50 : 44,
    justifyContent: 'center',
  },
  // Estilo da caixa de carregamento
  loadingBox: {
    marginTop: inputMargin,
    marginBottom: inputMargin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  // Estilo do card que contém os dados
  card: {
    marginTop: inputMargin,
    marginBottom: cardMargin,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  // Estilo do título "Dados do endereço"
  sectionTitle: {
    marginBottom: inputMargin,
    fontSize: isWebPlatform ? 18 : 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  // Estilo do wrapper do botão cadastrar
  buttonWrapper: {
    marginTop: inputMargin,
    alignItems: 'center',
  },
  // Estilo do trigger do menu de seleção de estado
  stateSelectTrigger: {
    borderWidth: 1,
    borderColor: '#D0D0D0',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: inputMargin,
    backgroundColor: '#F9F9F9',
  },
  // Estilo do label "Estado"
  stateLabel: {
    fontSize: isWebPlatform ? 13 : 12,
    marginBottom: 4,
    color: '#666',
    fontWeight: '500',
  },
  // Estilo da lista rolável do menu
  menuScroll: {
    maxHeight: 300,
  },
  title: {
    marginBottom: inputMargin,
    fontSize: isWebPlatform ? 18 : 16,
    fontWeight: '600',
  },
});
