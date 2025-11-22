// app/checkout.tsx
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from '../components/styles/checkoutStyles';
import styles2 from '../components/styles/localizacionStyles';
import { useCarrito } from '@/context/CarritoContext';

export default function Checkout() {
  const [loading, setLoading] = useState(false);
  
  // ✅ Obtenemos datos del carrito
  const { carrito, totalPrecio, vaciarCarrito } = useCarrito();

  const BACKEND_URL = 'https://1e3fddecc7d6.ngrok-free.app';

  // ✅ Calculamos subtotal desde el carrito
  const subtotal = totalPrecio;
  const envio = 15;
  const total = subtotal + envio;

  const clienteData = {
    email: 'rumenhussen@gmail.com',
    nombre: 'Jane Doe',
    direccion: '3 Newbridge Court, Chino Hills, CA 91709, United States'
  };

  useEffect(() => {
    const subscription = Linking.addEventListener('url', handleDeepLink);
    Linking.getInitialURL().then((url) => {
      if (url) {
        console.log('URL inicial detectada:', url);
        handleDeepLink({ url });
      }
    });
    return () => subscription.remove();
  }, []);

  const handleDeepLink = async ({ url }: { url: string }) => {
    console.log('DEEP LINK CAPTURADO:', url);
    WebBrowser.dismissBrowser();

    try {
      let paymentId = null;
      let status = null;

      if (url.includes('payment_id=')) {
        const match = url.match(/payment_id=([^&]+)/);
        if (match) paymentId = match[1];
      }

      if (url.includes('status=')) {
        const match = url.match(/status=([^&]+)/);
        if (match) status = match[1];
      }

      const isSuccess = url.includes('/congrats') ||
        url.includes('success') ||
        url.includes('approved') ||
        status === 'approved';

      const isFailure = url.includes('/failure') ||
        url.includes('fail') ||
        status === 'rejected';

      const isPending = url.includes('/pending') ||
        status === 'pending';

      if (isSuccess) {
        console.log('Pago exitoso detectado');
        
        // ✅ Vaciar carrito después del pago exitoso
        vaciarCarrito();
        
        setTimeout(() => {
          router.replace({
            pathname: '/successPay',
            params: {
              message: 'Pago procesado exitosamente',
              total: total.toString()
            }
          });
        }, 500);
      }
      else if (isFailure) {
        console.log('Pago rechazado');
        Alert.alert(
          'Pago rechazado',
          'No se pudo procesar tu pago.',
          [
            { text: 'Reintentar', onPress: () => handlePayment() },
            { text: 'Cancelar', style: 'cancel' }
          ]
        );
      }
      else if (isPending) {
        console.log('Pago pendiente');
        Alert.alert(
          'Pago pendiente',
          'Tu pago está siendo procesado. Te notificaremos cuando se complete.',
          [{ text: 'Entendido', onPress: () => router.replace('/') }]
        );
      }
    } catch (error: any) {
      console.error('Error procesando deep link:', error);
    }
  };

  const handlePayment = async () => {
    // ✅ Validar que haya productos en el carrito
    if (carrito.length === 0) {
      Alert.alert('Carrito vacío', 'No hay productos para pagar');
      return;
    }

    setLoading(true);

    try {
      console.log('Iniciando pago...');

      if (isNaN(total) || typeof total !== "number") {
        throw new Error("El total enviado no es un número válido.");
      }

      // ✅ Preparar items del carrito para Mercado Pago
      const items = carrito.map(producto => ({
        title: producto.nombreProducto,
        description: producto.descripcion || 'Producto',
        quantity: producto.cantidad,
        unit_price: Number(producto.precio),
        currency_id: 'MXN'
      }));

      // ✅ Agregar el costo de envío como un item adicional
      items.push({
        title: 'Costo de envío',
        description: 'Envío a domicilio',
        quantity: 1,
        unit_price: envio,
        currency_id: 'MXN'
      });

      const payload = {
        items: items,
        back_urls: {
          success: 'abarrotess://checkout/success',
          failure: 'abarrotess://checkout/paymentFailure',
          pending: 'abarrotess://checkout/pending'
        },
        auto_return: 'approved',
        metadata: {
          email: clienteData.email,
          nombre: clienteData.nombre,
          direccion: clienteData.direccion,
          subtotal: subtotal,
          envio: envio,
          total: total
        }
      };

      console.log('Enviando payload:', JSON.stringify(payload, null, 2));

      const response = await fetch(`${BACKEND_URL}/api/payments/create-preference`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      let data = null;
      try {
        data = await response.json();
        console.log('RESPUESTA COMPLETA DEL BACKEND:', data);
      } catch (err) {
        throw new Error('El backend no envió JSON válido.');
      }

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo crear la preferencia.');
      }

      const paymentUrl = data.init_point || data.sandbox_init_point;
      console.log('URL de pago generada:', paymentUrl);

      if (!paymentUrl) {
        throw new Error("El backend no devolvió la URL de pago (init_point).");
      }

      const result = await WebBrowser.openBrowserAsync(paymentUrl, {
        showTitle: true,
        enableBarCollapsing: false,
        toolbarColor: '#009EE3',
      });

      const pollInterval = setInterval(async () => {
        try {
          const response = await fetch(
            `${BACKEND_URL}/api/pagos/ultimo/${clienteData.email}`
          );

          if (response.ok) {
            const pago = await response.json();
            clearInterval(pollInterval);
            WebBrowser.dismissBrowser();
            
            // ✅ Vaciar carrito después del pago
            vaciarCarrito();
            
            router.replace({
              pathname: '/successPay',
              params: {
                recibo: JSON.stringify(pago)
              }
            });
          }
        } catch (error) {
          console.log('Esperando pago...', error);
        }
      }, 3000);

      setTimeout(() => {
        clearInterval(pollInterval);
      }, 120000);

      if (result.type === 'cancel') {
        clearInterval(pollInterval);
        Alert.alert(
          'Pago cancelado',
          '¿Deseas intentar nuevamente?',
          [
            { text: 'Sí', onPress: () => handlePayment() },
            { text: 'No', style: 'cancel' }
          ]
        );
      }

    } catch (error: any) {
      console.log('ERROR EN PAGO:', error);
      Alert.alert(
        'Error al procesar pago',
        error.message || 'No se pudo conectar con el servidor.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.root}>
        {/* SECCION DE DIRECCION */}
        <View style={styles.section}>
          <View style={styles.card}>
            <Text style={styles2.sectionTitle}>Dirección del envío</Text>
            <View style={styles.cardRow}>
              <View style={styles.cardInfo}>
                <Text style={styles.name}>{clienteData.nombre}</Text>
                <Text style={styles.address}>{clienteData.direccion}</Text>
              </View>
              <TouchableOpacity onPress={() => router.push("/addresses")}>
                <Text style={styles.changeButton}>Editar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ✅ SECCION DE PRODUCTOS DEL CARRITO */}
        <View style={styles.section}>
          <View style={styles.card}>
            <Text style={styles2.sectionTitle}>Productos ({carrito.length})</Text>
            {carrito.map((producto) => (
              <View key={producto.productoId} style={{ 
                flexDirection: 'row', 
                paddingVertical: 8, 
                borderBottomWidth: 1, 
                borderBottomColor: '#f0f0f0' 
              }}>
                <Image 
                  source={{ uri: producto.imagen }} 
                  style={{ width: 50, height: 50, borderRadius: 8, marginRight: 12 }} 
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', fontSize: 14 }}>
                    {producto.nombreProducto}
                  </Text>
                  <Text style={{ color: '#666', fontSize: 12 }}>
                    Cantidad: {producto.cantidad}
                  </Text>
                </View>
                <Text style={{ fontWeight: '700', fontSize: 14 }}>
                  ${(producto.precio * producto.cantidad).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* SECCION DE CONTACTO */}
        <View style={styles.section}>
          <View style={styles2.card}>
            <Text style={styles2.sectionTitle}>Información del contacto</Text>

            <View style={styles2.infoRow}>
              <View style={styles2.iconCircle}>
                <MaterialCommunityIcons name="email-outline" size={20} color="#000" />
              </View>
              <View style={styles2.infoContent}>
                <View style={styles2.inlineRow}>
                  <Text style={styles2.value}>{clienteData.email}</Text>
                  <View style={styles2.editCircle}>
                    <MaterialCommunityIcons name="pencil-outline" size={24} color="#000" />
                  </View>
                </View>
                <Text style={styles2.label}>Correo</Text>
              </View>
            </View>

            <View style={styles2.infoRow}>
              <View style={styles2.iconCircle}>
                <MaterialCommunityIcons name="phone-outline" size={20} color="#000" />
              </View>
              <View style={styles2.infoContent}>
                <View style={styles2.inlineRow}>
                  <Text style={styles2.value}>+88-692-764-269</Text>
                  <View style={styles2.editCircle}>
                    <MaterialCommunityIcons name="pencil-outline" size={24} color="#000" />
                  </View>
                </View>
                <Text style={styles2.label}>Teléfono</Text>
              </View>
            </View>

            <Text style={styles2.sectionTitle}>Dirección</Text>
            <View style={styles2.infoRow}>
              <View style={styles2.iconCircle}>
                <MaterialCommunityIcons name="map-marker-outline" size={20} color="#000" />
              </View>
              <View>
                <Text style={styles2.value}>Marquez Hoyos, Veracruz, 12908</Text>
              </View>
            </View>

            <Image
              source={require('../assets/images/map.png')}
              style={styles2.map}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* RESUMEN DEL PEDIDO */}
        <View style={styles.summarySection}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Envío:</Text>
            <Text style={styles.summaryValue}>${envio}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotal}>Total:</Text>
            <Text style={styles.summaryTotal}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* BOTON DE PAGO */}
        <TouchableOpacity
          style={[webViewStyles.payButton, loading && { opacity: 0.6 }]}
          onPress={handlePayment}
          disabled={loading}
        >
          <View style={webViewStyles.payButtonContent}>
            {loading ? (
              <>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={webViewStyles.payButtonText}>Procesando...</Text>
              </>
            ) : (
              <>
                <MaterialCommunityIcons name="credit-card-outline" size={24} color="#fff" />
                <Text style={webViewStyles.payButtonText}>Pagar ${total.toFixed(2)}</Text>
              </>
            )}
          </View>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const webViewStyles = StyleSheet.create({
  payButton: {
    backgroundColor: '#009EE3',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 20,
    elevation: 3,
  },
  payButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});