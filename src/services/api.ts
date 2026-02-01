const API_URL = 'http://localhost:3001';

export const api = {
  // Productos
  async getProductos(): Promise<any[]> {
    const res = await fetch(`${API_URL}/productos`);
    return res.json();
  },

  async getProducto(id: number): Promise<any> {
    const res = await fetch(`${API_URL}/productos/${id}`);
    return res.json();
  },

  async createProducto(producto: any): Promise<any> {
    const res = await fetch(`${API_URL}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(producto),
    });
    return res.json();
  },

  async updateProducto(id: number, producto: any): Promise<any> {
    const res = await fetch(`${API_URL}/productos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(producto),
    });
    return res.json();
  },

  async deleteProducto(id: number): Promise<void> {
    await fetch(`${API_URL}/productos/${id}`, { method: 'DELETE' });
  },

  // Entradas
  async getEntradas(): Promise<any[]> {
    const res = await fetch(`${API_URL}/entradas`);
    const data = await res.json();
    // Sort descending by 'fecha' (YYYY-MM-DD) to preserve previous behavior
    return data.sort((a: any, b: any) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  },

  async createEntrada(entrada: any): Promise<any> {
    const res = await fetch(`${API_URL}/entradas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entrada),
    });
    return res.json();
  },

  // Salidas
  async getSalidas(): Promise<any[]> {
    const res = await fetch(`${API_URL}/salidas`);
    const data = await res.json();
    // Sort descending by 'fecha' (YYYY-MM-DD)
    return data.sort((a: any, b: any) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  },

  async createSalida(salida: any): Promise<any> {
    const res = await fetch(`${API_URL}/salidas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(salida),
    });
    return res.json();
  },
};
