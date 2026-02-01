import { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Select,
  InputNumber,
  DatePicker,
  Input,
  Card,
  Typography,
  Space,
  Alert,
  Statistic,
  Row,
  Col,
} from 'antd';
import { PlusOutlined, ShoppingOutlined, WarningOutlined } from '@ant-design/icons';
import { api } from '../services/api';
import { useModal } from '../context/ModalContext';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

interface Producto {
  id: number;
  nombre: string;
  stock: number;
  unidad: string;
  minimoStock: number;
}

interface Salida {
  id: number;
  productoId: number;
  cantidad: number;
  fecha: string;
  cliente: string;
}

function Salidas() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [salidas, setSalidas] = useState<Salida[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [form] = Form.useForm();
  const { show } = useModal();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productosData, salidasData] = await Promise.all([
        api.getProductos(),
        api.getSalidas(),
      ]);
      setProductos(productosData);
      setSalidas(salidasData);
    } catch {
      show({ type: 'error', title: 'Error', content: 'Error al cargar datos' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    const producto = productos.find((p) => p.id === values.productoId);

    if (!producto) {
      show({ type: 'error', title: 'Error', content: 'Producto no encontrado' });
      return;
    }

    if (values.cantidad > producto.stock) {
      setStockError(`No hay suficiente stock. Disponible: ${producto.stock} ${producto.unidad}`);
      return;
    }

    setStockError(null);

    try {
      const nuevaSalida = {
        productoId: values.productoId,
        cantidad: values.cantidad,
        fecha: values.fecha.format('YYYY-MM-DD'),
        cliente: values.cliente,
      };

      await api.createSalida(nuevaSalida);

      // Actualizar stock del producto
      await api.updateProducto(values.productoId, {
        ...producto,
        stock: producto.stock - values.cantidad,
      });

      // Close modal and refresh first
      setModalVisible(false);
      form.resetFields();
      await loadData();
      show({ type: 'success', title: 'Salida registrada', content: 'Salida registrada correctamente', autoClose: true, duration: 1200, zIndex: 2000 });
    } catch {
      show({ type: 'error', title: 'Error', content: 'Error al registrar salida' });
    }
  };

  const getNombreProducto = (id: number) => {
    const producto = productos.find((p) => p.id === id);
    return producto ? producto.nombre : `Producto ${id}`;
  };

  const getStockProducto = (id: number) => {
    const producto = productos.find((p) => p.id === id);
    return producto ? producto.stock : 0;
  };

  const getStockStatus = (stock: number, minimo: number) => {
    if (stock === 0) return { color: 'grey', text: 'Agotado' };
    if (stock <= minimo) return { color: 'gold', text: 'Stock bajo' };
    return { color: 'green', text: 'Normal' };
  };

  const columns = [
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      key: 'fecha',
      render: (fecha: string) => dayjs(fecha).format('DD/MM/YYYY'),
      sorter: (a: Salida, b: Salida) => dayjs(a.fecha).unix() - dayjs(b.fecha).unix(),
    },
    {
      title: 'Producto',
      dataIndex: 'productoId',
      key: 'productoId',
      render: (id: number) => (
        <Space>
          <ShoppingOutlined style={{ color: '#DAA520' }} />
          <Text strong>{getNombreProducto(id)}</Text>
        </Space>
      ),
    },
    {
      title: 'Cantidad Saliente',
      dataIndex: 'cantidad',
      key: 'cantidad',
      render: (cant: number, record: Salida) => {
        const prod = productos.find((p) => p.id === record.productoId);
        return (
          <Text style={{ color: '#DAA520', fontWeight: 'bold' }}>
            -{cant} {prod?.unidad || ''}
          </Text>
        );
      },
      sorter: (a: Salida, b: Salida) => a.cantidad - b.cantidad,
    },
    {
      title: 'Stock Actual',
      key: 'stockActual',
      render: (_: any, record: Salida) => {
        const stock = getStockProducto(record.productoId);
        const prod = productos.find((p) => p.id === record.productoId);
        const status = getStockStatus(stock, prod?.minimoStock || 0);
        return (
          <Space>
            <Text>{stock} {prod?.unidad || ''}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>({status.text})</Text>
          </Space>
        );
      },
    },
    {
      title: 'Cliente',
      dataIndex: 'cliente',
      key: 'cliente',
    },
  ];

  const productosConStockBajo = productos.filter(p => p.stock <= p.minimoStock).length;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ color: 'var(--text-color)', margin: 0 }}>
          Registro de Salidas
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields();
            setStockError(null);
            setModalVisible(true);
          }}
          style={{ backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }}
        >
          Nueva Salida
        </Button>
      </div>

      <Card className="dashboard-card" style={{ marginBottom: 16 }}>
        <Alert
          message="Salidas de Mercancía"
          description="Registre las salidas de productos para actualizar automáticamente el inventario. El sistema validará que no haya stock negativo."
          type="warning"
          showIcon
          icon={<WarningOutlined />}
        />
      </Card>

      {productosConStockBajo > 0 && (
        <Alert
          message={`${productosConStockBajo} producto(s) con stock bajo`}
          description="Algunos productos han alcanzado su stock mínimo. Considere reabastecer."
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card className="dashboard-card">
            <Statistic
              title="Total Salidas"
              value={salidas.length}
              prefix={<PlusOutlined style={{ color: '#DAA520' }} />}
              valueStyle={{ color: '#DAA520' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card className="dashboard-card">
            <Statistic
              title="Clientes Atendidos"
              value={new Set(salidas.map(s => s.cliente)).size}
              prefix={<ShoppingOutlined style={{ color: '#556B2F' }} />}
              valueStyle={{ color: '#556B2F' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card className="dashboard-card">
            <Statistic
              title="Productos con Stock Bajo"
              value={productosConStockBajo}
              prefix={<WarningOutlined style={{ color: '#DAA520' }} />}
              valueStyle={{ color: '#DAA520' }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="dashboard-card">
        <Table
          dataSource={salidas}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: 'No hay salidas registradas' }}
        />
      </Card>

      <Modal
        title="Nueva Salida de Mercancía"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setStockError(null);
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          validateTrigger={["onChange", "onBlur"]}
          onFinish={handleSubmit}
          onFinishFailed={() => show({ type: 'warning', title: 'Campos incompletos', content: 'Por favor complete todos los campos requeridos para continuar.' })}
          requiredMark="optional"
        >
          <Form.Item
            name="productoId"
            label="Producto"
            rules={[{ required: true, message: 'Seleccione un producto' }]}
          >
            <Select
              placeholder="Seleccionar producto"
              showSearch
              optionFilterProp="children"
              onChange={() => setStockError(null)}
              aria-label="Seleccionar producto"
            >
              {productos.map((p) => (
                <Option key={p.id} value={p.id} disabled={p.stock === 0}>
                  {p.nombre} (Stock: {p.stock} {p.unidad}) {p.stock === 0 ? '- AGOTADO' : ''}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="cantidad"
            label="Cantidad"
            rules={[
              { required: true, message: 'Ingrese la cantidad' },
              { type: 'number', min: 1, message: 'La cantidad debe ser mayor a 0' },
            ]}
          >
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              placeholder="Cantidad a retirar"
              onChange={() => setStockError(null)}
              aria-label="Cantidad"
              onKeyDown={(e) => { if (['e','E','.','+','-'].includes(e.key)) e.preventDefault(); }}
            />
          </Form.Item>

          {stockError && (
            <Alert
              message={stockError}
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Form.Item
            name="fecha"
            label="Fecha de salida"
            rules={[{ required: true, message: 'Seleccione la fecha' }]}
            initialValue={dayjs()}
          >
            <DatePicker
              style={{ width: '100%' }}
              format="YYYY-MM-DD"
              disabledDate={(current) => current && current > dayjs()}
              aria-label="Fecha de salida"
            />
          </Form.Item>

          <Form.Item
            name="cliente"
            label="Cliente"
            rules={[
              { required: true, message: 'Ingrese el nombre del cliente' },
            ]}
          >
            <Input
              placeholder="Nombre del cliente o negocio"
              aria-label="Nombre del cliente"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => {
                setModalVisible(false);
                setStockError(null);
              }}>Cancelar</Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{ backgroundColor: '#556B2F', borderColor: '#556B2F' }}
              >
                Registrar Salida
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Salidas;
