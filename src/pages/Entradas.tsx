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
import { PlusOutlined, ShoppingOutlined } from '@ant-design/icons';
import { api } from '../services/api';
import { useModal } from '../context/ModalContext';
import { useRefresh } from '../context/RefreshContext';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

interface Producto {
  id: number;
  nombre: string;
  stock: number;
  unidad: string;
}

interface Entrada {
  id: number;
  productoId: number;
  cantidad: number;
  fecha: string;
  observaciones?: string;
}

function Entradas() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { show } = useModal();
  const { bump } = useRefresh();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productosData, entradasData] = await Promise.all([
        api.getProductos(),
        api.getEntradas(),
      ]);
      setProductos(productosData);
      setEntradas(entradasData);
      console.log('Entradas.loadData: productos', productosData.length, 'entradas', entradasData.length);
      console.log('Entradas sample:', entradasData.slice(0,3));
    } catch {
      show({ type: 'error', title: 'Error', content: 'Error al cargar datos' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const nuevaEntrada = {
        productoId: values.productoId,
        cantidad: values.cantidad,
        fecha: values.fecha.format('YYYY-MM-DD'),
        observaciones: values.observaciones || '',
      };

      const created = await api.createEntrada(nuevaEntrada);
      console.log('Entrada creada:', created);

      // Actualizar stock del producto
      const producto = productos.find((p) => p.id === values.productoId);
      if (producto) {
        await api.updateProducto(values.productoId, {
          ...producto,
          stock: producto.stock + values.cantidad,
        });
      }

      // Optimistic UI: add created entrada immediately so user sees it
      setEntradas((prev) => [created, ...prev]);

      // Notify other parts of the app to refresh (e.g., Dashboard)
      bump();
      console.log('Entradas: bump called after create - created id=', created.id);

      // Close modal and refresh to ensure data consistency
      setModalVisible(false);
      form.resetFields();
      await loadData();
      show({ type: 'success', title: 'Entrada registrada', content: 'Entrada registrada correctamente', autoClose: true, duration: 1200, zIndex: 2000 });
    } catch {
      show({ type: 'error', title: 'Error', content: 'Error al registrar entrada' });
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

  const columns = [
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      key: 'fecha',
      render: (fecha: string) => dayjs(fecha).format('DD/MM/YYYY'),
      sorter: (a: Entrada, b: Entrada) => dayjs(a.fecha).unix() - dayjs(b.fecha).unix(),
    },
    {
      title: 'Producto',
      dataIndex: 'productoId',
      key: 'productoId',
      render: (id: number) => (
        <Space>
          <ShoppingOutlined style={{ color: '#556B2F' }} />
          <Text strong>{getNombreProducto(id)}</Text>
        </Space>
      ),
    },
    {
      title: 'Cantidad Entrante',
      dataIndex: 'cantidad',
      key: 'cantidad',
      render: (cant: number, record: Entrada) => {
        const prod = productos.find((p) => p.id === record.productoId);
        return (
          <Text style={{ color: '#6B8E23', fontWeight: 'bold' }}>
            +{cant} {prod?.unidad || ''}
          </Text>
        );
      },
      sorter: (a: Entrada, b: Entrada) => a.cantidad - b.cantidad,
    },
    {
      title: 'Stock Actual',
      key: 'stockActual',
      render: (_: any, record: Entrada) => {
        const stock = getStockProducto(record.productoId);
        const prod = productos.find((p) => p.id === record.productoId);
        return `${stock} ${prod?.unidad || ''}`;
      },
    },
    {
      title: 'Observaciones',
      dataIndex: 'observaciones',
      key: 'observaciones',
      render: (obs: string) => obs || '-',
    },
  ];

  const stockTotal = productos.reduce((acc, p) => acc + p.stock, 0);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ color: 'var(--text-color)', margin: 0 }}>
          Registro de Entradas
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalVisible(true)}
          style={{ backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }}
        >
          Nueva Entrada
        </Button>
      </div>

      <Card className="dashboard-card" style={{ marginBottom: 16 }}>
        <Alert
          message="Entradas de Mercancía"
          description="Registre las entradas de productos para actualizar automáticamente el inventario. El stock se incrementará con cada entrada registrada."
          type="info"
          showIcon
          icon={<ShoppingOutlined />}
        />
      </Card>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: 'var(--text-muted)' }}>Total Entradas</Text>}
              value={entradas.length}
              prefix={<PlusOutlined style={{ color: '#6B8E23' }} />}
              valueStyle={{ color: '#6B8E23' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card className="dashboard-card">
            <Statistic
              title="Stock Total Actual"
              value={stockTotal}
              prefix={<ShoppingOutlined style={{ color: '#556B2F' }} />}
              valueStyle={{ color: '#556B2F' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card className="dashboard-card">
            <Statistic
              title="Productos Registrados"
              value={productos.length}
              prefix={<ShoppingOutlined style={{ color: '#DAA520' }} />}
              valueStyle={{ color: '#DAA520' }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="dashboard-card">
        <Table
          dataSource={entradas}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: 'No hay entradas registradas' }}
        />
      </Card>

      <Modal
        title="Nueva Entrada de Mercancía"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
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
              aria-label="Seleccionar producto"
            >
              {productos.map((p) => (
                <Option key={p.id} value={p.id}>
                  {p.nombre} (Stock: {p.stock} {p.unidad})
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
              placeholder="Cantidad a ingresar"
              addonAfter={productos.find(p => p.id === form.getFieldValue('productoId'))?.unidad || 'kg'}
              aria-label="Cantidad"
              onKeyDown={(e) => { if (['e','E','.','+','-'].includes(e.key)) e.preventDefault(); }}
            />
          </Form.Item>

          <Form.Item
            name="fecha"
            label="Fecha de entrada"
            rules={[{ required: true, message: 'Seleccione la fecha' }]}
            initialValue={dayjs()}
          >
            <DatePicker
              style={{ width: '100%' }}
              format="YYYY-MM-DD"
              disabledDate={(current) => current && current > dayjs()}
              aria-label="Fecha de entrada"
            />
          </Form.Item>

          <Form.Item name="observaciones" label="Observaciones">
            <Input.TextArea
              rows={3}
              placeholder="Notas adicionales (opcional)"
              aria-label="Observaciones"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Cancelar</Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{ backgroundColor: '#556B2F', borderColor: '#556B2F' }}
              >
                Registrar Entrada
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Entradas;
