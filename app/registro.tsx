import { router } from "expo-router";
import React, { useState } from 'react';
import {
    Text,
    View,
    KeyboardAvoidingView,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    TextInput,
    StyleSheet,
    Platform,
    Alert,
    ActivityIndicator,
    Image,
} from "react-native";
import { Feather } from "@expo/vector-icons";

// Tipos para la respuesta de la API
// Tipos para la respuesta de la API
interface RegisterResponse {
    mensaje: string;
    cliente?: {  // AGREGADO: Hacer opcional
        clienteId: string;
        nombreUsuario: string;
        correo: string;
        contrasena: string;
    };
}

export default function RegisterScreen() {
    const [name, setName] = useState('');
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
            return { isValid: false, message: "Debe ingresar una contraseña" };
        }

        // Mínimo 8 caracteres
        if (password.length < 8) {
            return {
                isValid: false,
                message: "La contraseña debe tener al menos 8 caracteres"
            };
        }

        // Al menos una letra
        const tieneLetra = /[a-zA-Z]/.test(password);
        if (!tieneLetra) {
            return {
                isValid: false,
                message: "La contraseña debe contener al menos una letra"
            };
        }

        // Al menos un número
        const tieneNumero = /\d/.test(password);
        if (!tieneNumero) {
            return {
                isValid: false,
                message: "La contraseña debe contener al menos un número"
            };
        }

        return { isValid: true };
    };

    // Validación del nombre
    const validateName = (name: string): { isValid: boolean; message?: string } => {
        if (!name || name.trim() === '') {
            return { isValid: false, message: "Debe ingresar su nombre completo" };
        }

        // Validar longitud mínima
        if (name.trim().length < 2) {
            return { isValid: false, message: "El nombre debe tener al menos 2 caracteres" };
        }

        return { isValid: true };
    };

    const validateRegister = () => {
        // Validar nombre
        const nameValidation = validateName(name);
        if (!nameValidation.isValid) {
            Alert.alert("Advertencia", nameValidation.message || "Nombre inválido");
            return false;
        }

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

   const handleRegister = async () => {
    // Validar formulario
    const isValid = validateRegister();
    if (!isValid) {
        return;
    }

    setIsLoading(true);

    try {
        const response = await fetch('https://1e3fddecc7d6.ngrok-free.app/api/Cliente', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                nombreUsuario: name,
                correo: email,
                contrasena: password
            })
        });

        console.log('Status de respuesta:', response.status);
        console.log('Response OK?:', response.ok);

        const data: RegisterResponse = await response.json();
        console.log('Datos recibidos del servidor:', data);

        // CORREGIDO: Verificar si la respuesta es exitosa
        if (response.ok && data.mensaje) {
            console.log('Usuario registrado exitosamente');

            // Limpiar los inputs
            setName('');
            setEmail('');
            setPassword('');
            setShowPassword(false);

            // Mostrar mensaje de éxito
            Alert.alert(
                "¡Cuenta creada exitosamente!",
                `Bienvenido ${name}. Tu cuenta ha sido registrada correctamente. Ahora puedes iniciar sesión.`,
                [
                    {
                        text: "Ir a Iniciar Sesión",
                        onPress: () => {
                            router.replace("/login");
                        }
                    }
                ]
            );
        } else {
            // Si el correo ya está registrado u otro error
            throw new Error(data.mensaje || 'Error al crear la cuenta');
        }

    } catch (error) {
        console.error('Error al registrar usuario:', error);

        // Verificar si es un error de correo duplicado
        const errorMessage = error instanceof Error ? error.message : '';

        if (errorMessage.includes('correo') || errorMessage.includes('email') || errorMessage.includes('existe')) {
            Alert.alert(
                "Error",
                "Este correo electrónico ya está registrado. Por favor, usa otro correo o inicia sesión."
            );
        } else {
            Alert.alert(
                "Error",
                "No se pudo crear la cuenta. Por favor, verifica tus datos e intenta de nuevo."
            );
        }
    } finally {
        setIsLoading(false);
    }
};

    const handleLogin = () => {
        router.push("/login");
    };

    const handleGoogleLogin = () => {
        Alert.alert("Próximamente", "Registro con Google estará disponible pronto");
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    { /* Titulo */}
                    <View style={styles.header}>
                        <Text style={styles.title}>Crear cuenta</Text>
                        <Text style={styles.subtitle}>
                            ¡Vamos a crear una cuenta juntos!
                        </Text>
                    </View>

                    { /* Input de Name */}
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Nombre completo</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="Nombre completo"
                            placeholderTextColor="#999"
                            autoCapitalize="words"
                            editable={!isLoading}
                        />
                    </View>

                    { /* Input de Email */}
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

                    { /* Input de contraseña */}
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
                        {/* <Text style={styles.passwordHint}>
                            Mínimo 8 caracteres, al menos una letra y un número
                        </Text> */}
                    </View>

                    {/* Boton de registro */}
                    <TouchableOpacity
                        style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
                        onPress={handleRegister}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.registerButtonText}>Registrarse</Text>
                        )}
                    </TouchableOpacity>

                    {/* Boton de Google */}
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

                    {/* LINK PARA IR A LA PANTALLA DE LOGIN */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>¿Ya tienes una cuenta? </Text>
                        <TouchableOpacity
                            onPress={handleLogin}
                            disabled={isLoading}
                        >
                            <Text style={styles.loginText}>Inicia sesión</Text>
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
    passwordHint: {
        fontSize: 12,
        color: '#666',
        marginTop: 6,
        lineHeight: 16,
    },
    registerButton: {
        backgroundColor: '#5B9FED',
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 20,
    },
    registerButtonDisabled: {
        backgroundColor: '#A8CBEF',
    },
    registerButtonText: {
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
    loginText: {
        fontSize: 14,
        color: '#000',
        fontWeight: '600',
    },
});