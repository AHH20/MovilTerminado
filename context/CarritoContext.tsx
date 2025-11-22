import React, { createContext, useContext, useState } from 'react';

interface Producto {
  productoId: string;
  nombreProducto: string;
  imagen: string;
  descripcion: string;
  precio: number;
  cantidad: number;
}

interface CarritoContextType {
  carrito: Producto[];
  agregarProducto: (producto: Producto) => void;
  eliminarProducto: (productoId: string) => void;
  actualizarCantidad: (productoId: string, cantidad: number) => void;
  vaciarCarrito: () => void;
  totalItems: number;
  totalPrecio: number;
}

const CarritoContext = createContext<CarritoContextType | undefined>(undefined);

export const CarritoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [carrito, setCarrito] = useState<Producto[]>([]);

  const agregarProducto = (producto: Producto) => {
    setCarrito((prev) => {
      const existe = prev.find(p => p.productoId === producto.productoId);
      if (existe) {
        return prev.map(p =>
          p.productoId === producto.productoId
            ? { ...p, cantidad: p.cantidad + 1 }
            : p
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  const eliminarProducto = (productoId: string) => {
    setCarrito(prev => prev.filter(p => p.productoId !== productoId));
  };

  const actualizarCantidad = (productoId: string, cantidad: number) => {
    setCarrito(prev =>
      prev.map(p =>
        p.productoId === productoId
          ? { ...p, cantidad: Math.max(1, cantidad) }
          : p
      )
    );
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  const totalPrecio = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  return (
    <CarritoContext.Provider
      value={{
        carrito,
        agregarProducto,
        eliminarProducto,
        actualizarCantidad,
        vaciarCarrito,
        totalItems,
        totalPrecio
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
};

export const useCarrito = () => {
  const context = useContext(CarritoContext);
  if (!context) {
    throw new Error('useCarrito debe usarse dentro de CarritoProvider');
  }
  return context;
};