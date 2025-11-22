import {
  View,
  ScrollView,
  Image,
  Text,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useRouter } from "expo-router";
import styles from "@/components/styles/carritoStyles";
import { useCarrito } from "@/context/CarritoContext";

export default function Cart() {
  const router = useRouter();
  const { carrito, eliminarProducto, actualizarCantidad, totalPrecio } = useCarrito();
  
  const [modalVisible, setModalVisible] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState<any>(null);

  const cambiarCantidad = (productoId: string, cambio: number) => {
    const producto = carrito.find(p => p.productoId === productoId);
    if (producto) {
      actualizarCantidad(productoId, producto.cantidad + cambio);
    }
  };

  const handleEliminarProducto = (productoId: string) => {
    eliminarProducto(productoId);
    setModalVisible(false);
  };

  const mostrarOpciones = (productoId: string) => {
    const producto = carrito.find(p => p.productoId === productoId);
    if (producto) {
      setProductoSeleccionado(producto);
      setModalVisible(true);
    }
  };

  // ✅ Nueva función para ir al checkout
  const irAlCheckout = () => {
    if (carrito.length === 0) {
      alert('Tu carrito está vacío');
      return;
    }
    router.push('/checkout');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.root} contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Carrito</Text>

          {carrito.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Text style={{ fontSize: 16, color: '#666' }}>
                Tu carrito está vacío
              </Text>
            </View>
          ) : (
            carrito.map((producto) => (
              <View key={producto.productoId} style={styles.card}>
                <Image 
                  source={{ uri: producto.imagen }} 
                  style={styles.productImage} 
                />

                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{producto.nombreProducto}</Text>
                  <Text style={styles.productCategory}>{producto.descripcion}</Text>

                  <View style={styles.quantityRow}>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => cambiarCantidad(producto.productoId, -1)}
                    >
                      <Text style={styles.quantityButtonText}>−</Text>
                    </TouchableOpacity>

                    <Text style={styles.quantityText}>{producto.cantidad}</Text>

                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => cambiarCantidad(producto.productoId, 1)}
                    >
                      <Text style={styles.quantityButtonText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.rightSection}>
                  <TouchableOpacity
                    style={styles.menuButton}
                    onPress={() => mostrarOpciones(producto.productoId)}
                  >
                    <Text style={styles.menuDots}>⋮</Text>
                  </TouchableOpacity>

                  <Text style={styles.price}>
                    ${(producto.precio * producto.cantidad).toFixed(2)}
                  </Text>
                </View>
              </View>
            ))
          )}

          <View style={styles.subtotalContainer}>
            <Text style={styles.subtotalLabel}>Subtotal total</Text>
            <Text style={styles.subtotalAmount}>${totalPrecio.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.verifyButton}
          onPress={irAlCheckout}
        >
          <Text style={styles.verifyButtonText}>Verificar</Text>
        </TouchableOpacity>
      </View>

      {modalVisible && productoSeleccionado && (
        <View style={{
          position: "absolute",
          top: 0, left: 0, right: 0, bottom: 0,
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.3)"
        }}>
          <View style={styles.alertContainer}>
            <Text style={styles.alertText}>
              ¿Qué deseas hacer con {productoSeleccionado.nombreProducto}?
            </Text>

            <TouchableOpacity
              style={[styles.alertButton, { backgroundColor: "#FF3B30", marginTop: 8 }]}
              onPress={() => handleEliminarProducto(productoSeleccionado.productoId)}
            >
              <Text style={styles.alertButtonText}>Eliminar de la lista</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.alertButton, { backgroundColor: "#8E8E93", marginTop: 8 }]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.alertButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}