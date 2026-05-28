import 'react-native-gesture-handler'; 
import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

const Stack = createStackNavigator();

// --- TELA DE LOGIN ---
function LoginScreen({ navigation, setUser }) {
  const [name, setName] = useState('');

  const handleLogin = () => {
    if (name.trim()) {
      setUser(name); // Salva o nome do usuário
      navigation.replace('Home'); // Vai para a tela principal
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Finance App 💰</Text>
      <TextInput 
        style={styles.input}
        placeholder="Digite seu nome"
        value={name}
        onChangeText={setName}
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

// --- TELA PRINCIPAL (HOME) ---
function HomeScreen({ user }) {
  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Bem-vinda, {user}! 👋</Text>
      <Text>Seu resumo financeiro aparecerá aqui.</Text>
      {/* Aqui depois vamos colocar os gráficos e a lista */}
    </View>
  );
}

// --- CONFIGURAÇÃO PRINCIPAL ---
export default function App() {
  const [user, setUser] = useState('');

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login">
          {(props) => <LoginScreen {...props} setUser={setUser} />}
        </Stack.Screen>
        <Stack.Screen name="Home">
          {(props) => <HomeScreen {...props} user={user} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 40, color: '#333' },
  input: { width: '80%', height: 50, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#ddd' },
  button: { width: '80%', height: 50, backgroundColor: '#4CAF50', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  welcome: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 }
});