import { router, useRouter } from "expo-router";
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';

// Tipos para la respuesta de la API
interface LoginResponse {
  mensaje: string;
  cliente?: {
    clienteId: string;
    nombreUsuario: string;
    correo: string;
    contrasena: string;
  };
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validación de email
  const validateEmail = (email: string): { isValid: boolean; message?: string } => {
    if (!email || email.trim() === '') {
      return { isValid: false, message: "Debe ingresar su correo electrónico" };
    }

    // Regex para validar formato de email
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    
    if (!emailRegex.test(email)) {
      return { isValid: false, message: "El formato del correo electrónico no es válido" };
    }

    return { isValid: true };
  };

  // Validación de contraseña
  const validatePassword = (password: string): { isValid: boolean; message?: string } => {
    if (!password || password.trim() === '') {
      return { isValid: false, message: "Debe ingresar su contraseña" };
    }

    return { isValid: true };
  };

  const validateLogin = () => {
    // Validar email
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      Alert.alert("Advertencia", emailValidation.message || "Correo inválido");
      return false;
    }

    // Validar contraseña
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      Alert.alert("Advertencia", passwordValidation.message || "Contraseña inválida");
      return false;
    }

    return true;
  };

  // Función para guardar datos del usuario
  // Función para guardar datos del usuario
const saveUserData = async (userData: LoginResponse) => {
  try {
    if (userData.cliente?.clienteId) {
      await AsyncStorage.setItem('clienteId', userData.cliente.clienteId);
      await AsyncStorage.setItem('nombreUsuario', userData.cliente.nombreUsuario);
      await AsyncStorage.setItem('correo', userData.cliente.correo);
      console.log('Datos del usuario guardados correctamente');
    }
  } catch (error) {
    console.error('Error al guardar datos del usuario:', error);
  }
};

  const handleLogin = async () => {
  // Validar formulario
  const isValid = validateLogin();
  if (!isValid) {
    return;
  }

  setIsLoading(true);

  try {
    const response = await fetch('https://1e3fddecc7d6.ngrok-free.app/api/loginCliente/loginCliente', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        correo: email,
        contrasena: password
      })
    });

    const data = await response.json();

    // CORREGIDO: Verificar si la respuesta es exitosa
    if (response.ok && data.mensaje) {
      // Si la respuesta incluye datos del cliente, guardarlos
      if (data.cliente) {
        await saveUserData(data);
        console.log(`¡Bienvenido ${data.cliente.nombreUsuario}!`);
      } else {
        // Si no hay datos del cliente (como en registro), solo guardar el email
        await AsyncStorage.setItem('correo', email);
        console.log('¡Bienvenido!');
      }

      // Mostrar mensaje de éxito
      Alert.alert(
        "¡Éxito!",
        data.mensaje,
        [
          {
            text: "Continuar",
            onPress: () => router.replace("/(tabs)")
          }
        ]
      );
    } else {
      throw new Error(data.mensaje || 'Error en la autenticación');
    }

  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    Alert.alert(
      "Error de autenticación",
      "Usuario o contraseña incorrectos. Por favor, verifica tus credenciales."
    );
  } finally {
    setIsLoading(false);
  }
};

  const handleRegister = () => {
    router.push("/registro");
  };

  const handleFogetPassword = () => {
    router.push("/recuperarcontrasena");
  };

  const handleGoogleLogin = () => {
    Alert.alert("Próximamente", "Inicio de sesión con Google estará disponible pronto");
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Título */}
          <View style={styles.header}>
            <Text style={styles.title}>¡Hola de nuevo!</Text>
            <Text style={styles.subtitle}>
              ¡Bienvenido de nuevo! ¡Te hemos extrañado!
            </Text>
          </View>

          {/* Input de Email */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Correo electrónico"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          {/* Input de Contraseña */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Contraseña</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                editable={!isLoading}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
                disabled={isLoading}
              >
                <Feather
                  name={showPassword ? 'eye' : 'eye-off'}
                  size={22}
                  color="#808080"
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity 
              style={styles.forgotPassword}
              onPress={handleFogetPassword}
              disabled={isLoading}
            >
              <Text style={styles.forgotPasswordText}>
                ¿Olvidaste tu contraseña?
              </Text>
            </TouchableOpacity>
          </View>

          {/* Botón para iniciar sesión */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.loginButtonText}>Iniciar sesión</Text>
            )}
          </TouchableOpacity>

          {/* Botón de Google */}
          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleLogin}
            disabled={isLoading}
          >
            <Image
              source={require('../assets/images/google.png')}
              style={styles.googleIcon}
            />
            <Text style={styles.googleButtonText}>
              Inicia sesión con Google
            </Text>
          </TouchableOpacity>

          {/* Link para crear una cuenta */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>¿No tienes una cuenta? </Text>
            <TouchableOpacity
              onPress={handleRegister}
              disabled={isLoading}
            >
              <Text style={styles.registerText}>Regístrate gratis</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 20,
  },
  backIcon: {
    fontSize: 32,
    color: '#000',
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    textAlign: 'center'
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#000',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 15,
    color: '#000',
  },
  eyeIcon: {
    paddingHorizontal: 16,
  },
  eyeIconText: {
    fontSize: 20,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  forgotPasswordText: {
    fontSize: 13,
    color: '#666',
  },
  loginButton: {
    backgroundColor: '#5B9FED',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  loginButtonDisabled: {
    backgroundColor: '#A8CBEF',
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  googleIcon: {
    width: 22,
    height: 22,
    marginRight: 10,
  },
  googleButtonText: {
    fontSize: 15,
    color: '#000',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
  registerText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
  },
});