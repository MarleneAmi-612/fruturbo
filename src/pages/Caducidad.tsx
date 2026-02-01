import { useEffect, useState } from 'react';
import { Card, Typography, Table, Tag, Space, Row, Col, Statistic, Alert, Image } from 'antd';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ExclamationCircleOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';
import { api } from '../services/api';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  stock: number;
  unidad: string;
  precio: number;
  fechaCaducidad: string;
  minimoStock: number;
  imagen: string;
}

function Caducidad() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await api.getProductos();
      setProductos(data);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const hoy = dayjs();

  const productosVigentes = productos.filter((p) => {
    const dias = dayjs(p.fechaCaducidad).diff(hoy, 'day');
    return dias > 7;
  });

  const productosPorCaducar = productos.filter((p) => {
    const dias = dayjs(p.fechaCaducidad).diff(hoy, 'day');
    return dias >= 0 && dias <= 7;
  });

  const productosCaducados = productos.filter((p) => {
    return dayjs(p.fechaCaducidad).isBefore(hoy);
  });

  const getDiasRestantes = (fecha: string) => {
    const dias = dayjs(fecha).diff(hoy, 'day');
    if (dias < 0) return { text: 'Caducado', color: 'grey', dias: Math.abs(dias) };
    if (dias === 0) return { text: 'Hoy', color: 'red', dias: 0 };
    if (dias === 1) return { text: '1 día', color: 'red', dias: 1 };
    return { text: `${dias} días`, color: dias <= 3 ? 'red' : 'gold', dias };
  };

  const columnsVigentes = [
    {
      title: 'Producto',
      dataIndex: 'nombre',
      key: 'nombre',
      render: (nombre: string, record: Producto) => (
        <Space>
          <Image
            src={record.imagen}
            alt={nombre}
            width={40}
            height={40}
            style={{ objectFit: 'cover', borderRadius: 8 }}
            preview={false}
          />
          <Text strong>{nombre}</Text>
        </Space>
      ),
    },
    {
      title: 'Categoría',
      dataIndex: 'categoria',
      key: 'categoria',
      render: (cat: string) => <Tag color="#556B2F">{cat}</Tag>,
    },
    {
      title: 'Stock',
      key: 'stock',
      render: (_: any, record: Producto) => `${record.stock} ${record.unidad}`,
    },
    {
      title: 'Días Restantes',
      key: 'dias',
      render: (_: any, record: Producto) => {
        const { text, color } = getDiasRestantes(record.fechaCaducidad);
        return <Tag color={color}>{text}</Tag>;
      },
      sorter: (a: Producto, b: Producto) =>
        dayjs(a.fechaCaducidad).unix() - dayjs(b.fechaCaducidad).unix(),
    },
    {
      title: 'Fecha Caducidad',
      dataIndex: 'fechaCaducidad',
      key: 'fechaCaducidad',
      render: (fecha: string) => dayjs(fecha).format('DD/MM/YYYY'),
    },
    {
      title: 'Precio',
      dataIndex: 'precio',
      key: 'precio',
      render: (precio: number) => `$${precio.toFixed(2)}`,
    },
  ];

  const columnsPorCaducar = [
    {
      title: 'Producto',
      dataIndex: 'nombre',
      key: 'nombre',
      render: (nombre: string, record: Producto) => (
        <Space>
          <Image
            src={record.imagen}
            alt={nombre}
            width={40}
            height={40}
            style={{ objectFit: 'cover', borderRadius: 8 }}
            preview={false}
          />
          <Text strong>{nombre}</Text>
        </Space>
      ),
    },
    {
      title: 'Stock',
      key: 'stock',
      render: (_: any, record: Producto) => {
        const status = record.stock === 0 ? 'grey' : record.stock <= record.minimoStock ? 'gold' : 'green';
        return (
          <Space>
            <Text>{record.stock} {record.unidad}</Text>
            <Tag color={status}>{record.stock === 0 ? 'Agotado' : record.stock <= record.minimoStock ? 'Bajo' : 'OK'}</Tag>
          </Space>
        );
      },
    },
    {
      title: 'Urgencia',
      key: 'urgencia',
      render: (_: any, record: Producto) => {
        const dias = dayjs(record.fechaCaducidad).diff(hoy, 'day');
        if (dias === 0) return <Tag color="red" icon={<ExclamationCircleOutlined />}>CRÍTICO - HOY</Tag>;
        if (dias === 1) return <Tag color="red">Muy Urgente (1 día)</Tag>;
        if (dias <= 3) return <Tag color="orange">Urgente ({dias} días)</Tag>;
        return <Tag color="gold">Próximo ({dias} días)</Tag>;
      },
    },
    {
      title: 'Días Restantes',
      key: 'dias',
      render: (_: any, record: Producto) => {
        const { text, color, dias } = getDiasRestantes(record.fechaCaducidad);
        return (
          <Space direction="vertical" size={0}>
            <Tag color={color} style={{ fontSize: '1rem', padding: '4px 8px' }}>
              {text}
            </Tag>
            {dias > 0 && (
              <Text type="secondary" style={{ fontSize: '0.75rem' }}>
                {dayjs(record.fechaCaducidad).format('DD/MM/YYYY')}
              </Text>
            )}
          </Space>
        );
      },
    },
    {
      title: 'Acciones Recomendadas',
      key: 'acciones',
      render: (_: any, record: Producto) => {
        const dias = dayjs(record.fechaCaducidad).diff(hoy, 'day');
        if (dias === 0) {
          return <Tag color="red">Descontar o donar</Tag>;
        } else if (dias <= 3) {
          return <Tag color="orange">Promoción especial</Tag>;
        } else {
          return <Tag color="gold">Venta prioritaria</Tag>;
        }
      },
    },
  ];

  const columnsCaducados = [
    {
      title: 'Producto',
      dataIndex: 'nombre',
      key: 'nombre',
      render: (nombre: string, record: Producto) => (
        <Space>
          <Image
            src={record.imagen}
            alt={nombre}
            width={40}
            height={40}
            style={{ objectFit: 'cover', borderRadius: 8, opacity: 0.6 }}
            preview={false}
          />
          <Text strong style={{ textDecoration: 'line-through' }}>{nombre}</Text>
        </Space>
      ),
    },
    {
      title: 'Categoría',
      dataIndex: 'categoria',
      key: 'categoria',
      render: (cat: string) => <Tag color="grey">{cat}</Tag>,
    },
    {
      title: 'Stock Perdido',
      key: 'stock',
      render: (_: any, record: Producto) => `${record.stock} ${record.unidad}`,
    },
    {
      title: 'Días Caducado',
      key: 'dias',
      render: (_: any, record: Producto) => {
        const { text, color } = getDiasRestantes(record.fechaCaducidad);
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: 'Valor Perdido',
      key: 'valor',
      render: (_: any, record: Producto) => {
        const valor = record.stock * record.precio;
        return <Text type="danger">${valor.toFixed(2)}</Text>;
      },
    },
    {
      title: 'Acción',
      key: 'accion',
      render: (_: any, record: Producto) => (
        <Tag color="red" icon={<ExclamationCircleOutlined />}>
          Retirar del inventario
        </Tag>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <Title level={2} style={{ color: 'var(--text-color)', marginBottom: 24 }}>
        Control de Caducidad
      </Title>

      {productosCaducados.length > 0 && (
        <Alert
          message={`${productosCaducados.length} producto(s) caducado(s)`}
          description="Estos productos deben ser retirados del inventario inmediatamente para evitar riesgos."
          type="error"
          showIcon
          icon={<ExclamationCircleOutlined />}
          style={{ marginBottom: 16 }}
        />
      )}

      {productosPorCaducar.length > 0 && (
        <Alert
          message={`${productosPorCaducar.length} producto(s) por caducar pronto`}
          description="Considere implementar promociones o descuentos para estos productos."
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 16 }}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: 'var(--text-muted)' }}>Vigentes (más de 7 días)</Text>}
              value={productosVigentes.length}
              prefix={<CheckCircleOutlined style={{ color: '#6B8E23' }} />}
              valueStyle={{ color: '#6B8E23' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: '#b0b0b0' }}>Por Caducar (7 días)</Text>}
              value={productosPorCaducar.length}
              prefix={<ClockCircleOutlined style={{ color: '#DAA520' }} />}
              valueStyle={{ color: '#DAA520' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: '#b0b0b0' }}>Caducados</Text>}
              value={productosCaducados.length}
              prefix={<ExclamationCircleOutlined style={{ color: '#708090' }} />}
              valueStyle={{ color: '#708090' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <Space>
            <ClockCircleOutlined style={{ color: '#DAA520' }} />
            <Text style={{ color: 'var(--text-color)' }}>Productos por Caducar (7 días)</Text>
          </Space>
        }
        className="dashboard-card"
        style={{ marginBottom: 24 }}
      >
        {productosPorCaducar.length > 0 ? (
          <Table
            dataSource={productosPorCaducar}
            columns={columnsPorCaducar}
            rowKey="id"
            loading={loading}
            pagination={false}
          />
        ) : (
          <Alert
            message="¡Excelente!"
            description="No hay productos por caducar en los próximos 7 días."
            type="success"
            showIcon
          />
        )}
      </Card>

      <Card
        title={
          <Space>
            <CheckCircleOutlined style={{ color: '#6B8E23' }} />
            <Text style={{ color: 'var(--text-color)' }}>Productos Vigentes</Text>
          </Space>
        }
        className="dashboard-card"
        style={{ marginBottom: 24 }}
      >
        <Table
          dataSource={productosVigentes}
          columns={columnsVigentes}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 5 }}
        />
      </Card>

      <Card
        title={
          <Space>
            <ExclamationCircleOutlined style={{ color: '#708090' }} />
            <Text style={{ color: 'var(--text-color)' }}>Productos Caducados</Text>
          </Space>
        }
        className="dashboard-card"
      >
        {productosCaducados.length > 0 ? (
          <Table
            dataSource={productosCaducados}
            columns={columnsCaducados}
            rowKey="id"
            loading={loading}
            pagination={false}
          />
        ) : (
          <Alert
            message="¡Sin productos caducados!"
            description="No hay productos vencidos en el inventario."
            type="success"
            showIcon
          />
        )}
      </Card>
    </div>
  );
}

export default Caducidad;
