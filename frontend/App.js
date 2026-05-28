import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView, Alert, Modal } from 'react-native';
import { PieChart } from "react-native-chart-kit";
import axios from 'axios';

const Stack = createStackNavigator();
const screenWidth = Dimensions.get("window").width;
const API_URL = "http://192.168.0.9:3000"; // Ajuste seu IP aqui se mudar

function HomeScreen({ user }) {
  const [chartData, setChartData] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [mesSelecionado, setMesSelecionado] = useState(new Date().getMonth());
  const [modalVisible, setModalVisible] = useState(false);

  // Estados para o formulário
  const [desc, setDesc] = useState('');
  const [valor, setValor] = useState('');
  const [catId, setCatId] = useState('');

  const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

  const carregarDados = async () => {
    try {
      const resT = await axios.get(`${API_URL}/transactions`);
      const resC = await axios.get(`${API_URL}/categories`);
      
      setCategories(resC.data);
      const filtradas = resT.data.filter(t => new Date(t.date).getMonth() === mesSelecionado);
      setTransactions(filtradas);

      const cores = ["#FF5733", "#33FF57", "#3357FF", "#F333FF", "#FFC300", "#00FFF0"];
      const dadosFormatados = filtradas.map((item, index) => ({
        name: (item.category?.displayName || "Geral"),
        population: Number(item.value),
        color: cores[index % cores.length],
        legendFontColor: "#7F7F7F",
        legendFontSize: 11
      }));
      setChartData(dadosFormatados);
    } catch (error) { console.log(error); }
  };

  const salvarTransacao = async () => {
    if (!desc || !valor || !catId) return Alert.alert("Erro", "Preencha tudo!");
    try {
      await axios.post(`${API_URL}/transactions`, {
        description: desc,
        value: Number(valor),
        date: new Date().toISOString(),
        categoryId: catId
      });
      setModalVisible(false);
      setDesc(''); setValor('');
      carregarDados();
    } catch (e) { Alert.alert("Erro ao salvar"); }
  };

  const deletarTransacao = (id) => {
    Alert.alert("Excluir", "Deseja apagar?", [
      { text: "Não" },
      { text: "Sim", onPress: async () => {
        await axios.delete(`${API_URL}/transactions/${id}`);
        carregarDados();
      }}
    ]);
  };

  useEffect(() => { carregarDados(); }, [mesSelecionado]);

  return (
    <View style={{flex: 1}}>
      <ScrollView contentContainerStyle={[styles.container, { paddingTop: 60 }]}>
        <Text style={styles.welcome}>Bem-vinda, {user}! 👋</Text>
        
        <View style={styles.filtroContainer}>
          {meses.map((mes, index) => (
            <TouchableOpacity key={mes} onPress={() => setMesSelecionado(index)}
              style={[styles.mesBotao, mesSelecionado === index && styles.mesAtivo]}>
              <Text style={{ color: mesSelecionado === index ? '#fff' : '#666', fontSize: 11 }}>{mes}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {chartData.length > 0 ? (
          <PieChart data={chartData} width={screenWidth + 50} height={200} chartConfig={{ color: (c=1)=>`black` }} accessor={"population"} backgroundColor={"transparent"} absolute />
        ) : <Text style={{ marginVertical: 40 }}>Vazio em {meses[mesSelecionado]} 🍃</Text>}

        <Text style={styles.chartTitle}>Histórico</Text>
        <View style={{ width: '90%', marginTop: 10 }}>
          {transactions.map((item) => (
            <TouchableOpacity key={item.id} onLongPress={() => deletarTransacao(item.id)} style={styles.card}>
              <View><Text style={{ fontWeight: 'bold' }}>{item.description}</Text><Text style={{ fontSize: 12 }}>{item.category?.displayName}</Text></View>
              <Text style={{ color: '#E91E63', fontWeight: 'bold' }}>R$ {Number(item.value).toFixed(2)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* BOTÃO FLUTUANTE ADICIONAR */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={{color: '#fff', fontSize: 30}}>+</Text>
      </TouchableOpacity>

      {/* MODAL DE CADASTRO */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.title}>Nova Transação</Text>
            <TextInput placeholder="Descrição" style={styles.input} value={desc} onChangeText={setDesc} />
            <TextInput placeholder="Valor" style={styles.input} keyboardType="numeric" value={valor} onChangeText={setValor} />
            
            <Text style={{alignSelf: 'flex-start', marginLeft: '10%', marginBottom: 5}}>Selecione a Categoria:</Text>
            <ScrollView style={{maxHeight: 100, width: '80%'}}>
              {categories.map(c => (
                <TouchableOpacity key={c.id} onPress={() => setCatId(c.id)} style={[styles.catItem, catId === c.id && {backgroundColor: '#4CAF50'}]}>
                  <Text style={{color: catId === c.id ? '#fff' : '#333'}}>{c.displayName}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={[styles.button, {marginTop: 20}]} onPress={salvarTransacao}>
              <Text style={styles.buttonText}>Salvar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(false)}><Text style={{marginTop: 15, color: 'red'}}>Cancelar</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// --- TELA DE LOGIN (Simplificada) ---
function LoginScreen({ navigation, setUser }) {
  const [name, setName] = useState('');
  return (
    <View style={styles.container}>
      <Text style={[styles.title, {marginTop: 150}]}>Finance App 💰</Text>
      <TextInput style={styles.input} placeholder="Seu nome" value={name} onChangeText={setName} />
      <TouchableOpacity style={styles.button} onPress={() => { if(name) {setUser(name); navigation.replace('Home');} }}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [user, setUser] = useState('');
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login">{(props) => <LoginScreen {...props} setUser={setUser} />}</Stack.Screen>
        <Stack.Screen name="Home">{(props) => <HomeScreen {...props} user={user} />}</Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', backgroundColor: '#f5f5f5', paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { width: '80%', height: 50, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 15, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  button: { width: '80%', height: 50, backgroundColor: '#4CAF50', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  welcome: { fontSize: 22, fontWeight: 'bold' },
  chartTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  filtroContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginVertical: 15 },
  mesBotao: { padding: 8, margin: 2, borderRadius: 10, backgroundColor: '#ddd' },
  mesAtivo: { backgroundColor: '#4CAF50' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#4CAF50', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '90%', backgroundColor: '#fff', borderRadius: 20, padding: 20, alignItems: 'center' },
  catItem: { padding: 10, borderBottomWidth: 1, borderColor: '#eee', width: '100%' }
});