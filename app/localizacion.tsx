import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import styles from '../components/styles/localizacionStyles';
import { router } from 'expo-router';


export default function Localizacion() {
  return (
    <ScrollView style={styles.container}>
      {/* Tarjeta principal: Contacto + Dirección + Método de pago */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Información del contacto</Text>

        {/* Correo */}
        <View style={styles.infoRow}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="email-outline" size={20} color="#000" />
          </View>
          <View style={styles.infoContent}>
            <View style={styles.inlineRow}>
              <Text style={styles.value}>rumenhussen@gmail.com</Text>
              <View style={styles.editCircle}>
                <MaterialCommunityIcons name="pencil-outline" size={24} color="#000" />
              </View>
            </View>
            <Text style={styles.label}>Correo</Text>
          </View>
        </View>

        {/* Teléfono */}
        <View style={styles.infoRow}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="phone-outline" size={20} color="#000" />
          </View>
          <View style={styles.infoContent}>
            <View style={styles.inlineRow}>
              <Text style={styles.value}>+88-692-764-269</Text>
              <View style={styles.editCircle}>
                <MaterialCommunityIcons name="pencil-outline" size={24} color="#000" />
              </View>
            </View>
            <Text style={styles.label}>Teléfono</Text>
          </View>
        </View>

        {/* Dirección */}
        <Text style={styles.sectionTitle}>Dirección</Text>
        <View style={styles.infoRow}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="map-marker-outline" size={20} color="#000" />
          </View>
          <View>
            <Text style={styles.value}>Marquez Hoyos, Veracruz, 12908</Text>
          </View>
        </View>

        <Image
          source={require('../assets/images/map.png')}
          style={styles.map}
          resizeMode="cover"
        />

        {/* Método de pago */}
        <Text style={styles.sectionTitle}>Método de pago</Text>
        <View style={styles.infoRow}>
          <View style={styles.iconCircle}>
            <Image
              source={require('../assets/images/Paypal.jpg')}
              style={styles.iconImage}
            />
          </View>
          <View>
            <Text style={styles.value}>Paypal Card •••• 4629</Text>
          </View>
        </View>
      </View>

      {/* Tarjeta de costos + botón */}
      <View style={styles.cardcosto}>
        <View style={styles.costRow}>
          <Text style={styles.label}>Subtotal:</Text>
          <Text style={styles.value}>$112.00</Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.label}>Envío</Text>
          <Text style={styles.value}>$15.00</Text>
        </View>
        <View style={styles.costRow}>
          <Text style={styles.labelTotal}>Total:</Text>
          <Text style={styles.valueTotal}>$127.00</Text>
        </View>

        {/* Botón de pago dentro de la tarjeta */}
        <TouchableOpacity style={styles.paymentButton}  onPress={() => router.push("/success")}>
          <Text style={styles.paymentText}>Pagar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}