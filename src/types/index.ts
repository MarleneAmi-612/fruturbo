export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  unidad: string;
  fechaCaducidad: string;
  imagen: string;
  minimoStock: number;
}

export interface Entrada {
  id: number;
  productoId: number;
  cantidad: number;
  fecha: string;
  observaciones?: string;
}

export interface Salida {
  id: number;
  productoId: number;
  cantidad: number;
  fecha: string;
  cliente: string;
}

export interface Movimientos {
  entradas: Entrada[];
  salidas: Salida[];
}
