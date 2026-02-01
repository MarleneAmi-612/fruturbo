import { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Typography, Space, List, Avatar } from 'antd';
import {
  ShoppingCartOutlined,
  WarningOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { api } from '../services/api';
import { useRefresh } from '../context/RefreshContext';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface Stats {
  totalStock: number;
  productosPorCaducar: number;
  productosCaducados: number;
  entradasRecientes: number;
  salidasRecientes: number;
  totalProductos: number;
}

interface Producto {
  id: number;
  nombre: string;
  stock: number;
  fechaCaducidad: string;
  unidad: string;
}

interface Entrada {
  id: number;
  productoId: number;
  cantidad: number;
  fecha: string;
}

interface Salida {
  id: number;
  productoId: number;
  cantidad: number;
  fecha: string;
  cliente: string;
}

function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalStock: 0,
    productosPorCaducar: 0,
    productosCaducados: 0,
    entradasRecientes: 0,
    salidasRecientes: 0,
    totalProductos: 0,
  });
  const [productos, setProductos] = useState<Producto[]>([]);
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [salidas, setSalidas] = useState<Salida[]>([]);
  const [loading, setLoading] = useState(true);

  const { refreshKey } = useRefresh();

  useEffect(() => {
    loadData();
    // re-run 
  }, [refreshKey]);

  const loadData = async () => {
    try {
      const [productosData, entradasData, salidasData] = await Promise.all([
        api.getProductos(),
        api.getEntradas(),
        api.getSalidas(),
      ]);

      setProductos(productosData);
      setEntradas(entradasData);
      setSalidas(salidasData);
      console.log('Dashboard.loadData: productos', productosData.length, 'entradas', entradasData.length, 'salidas', salidasData.length);
      console.log('Entradas sample:', entradasData.slice(0,3));

      const hoy = dayjs();
      const porCaducar = productosData.filter((p: Producto) => {
        const dias = dayjs(p.fechaCaducidad).diff(hoy, 'day');
        return dias >= 0 && dias <= 7;
      }).length;

      const caducados = productosData.filter((p: Producto) => {
        return dayjs(p.fechaCaducidad).isBefore(hoy);
      }).length;

      const totalStock = productosData.reduce((acc: number, p: Producto) => acc + p.stock, 0);
      const ultimasEntradas = entradasData.filter((e: Entrada) =>
        dayjs(e.fecha).isAfter(hoy.subtract(7, 'day'))
      ).length;
      const ultimasSalidas = salidasData.filter((s: Salida) =>
        dayjs(s.fecha).isAfter(hoy.subtract(7, 'day'))
      ).length;

      setStats({
        totalStock,
        productosPorCaducar: porCaducar,
        productosCaducados: caducados,
        entradasRecientes: ultimasEntradas,
        salidasRecientes: ultimasSalidas,
        totalProductos: productosData.length,
      });
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNombreProducto = (id: number) => {
    const producto = productos.find((p) => p.id === id);
    return producto ? producto.nombre : `Producto ${id}`;
  };

  const columnsEntradas = [
    {
      title: 'Producto',
      dataIndex: 'productoId',
      key: 'productoId',
      render: (id: number) => getNombreProducto(id),
    },
    {
      title: 'Cantidad',
      dataIndex: 'cantidad',
      key: 'cantidad',
      render: (val: number, record: Entrada) => {
        const prod = productos.find((p) => p.id === record.productoId);
        return `${val} ${prod?.unidad || ''}`;
      },
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      key: 'fecha',
      render: (fecha: string) => dayjs(fecha).format('DD/MM/YYYY'),
    },
  ];

  const columnsSalidas = [
    {
      title: 'Producto',
      dataIndex: 'productoId',
      key: 'productoId',
      render: (id: number) => getNombreProducto(id),
    },
    {
      title: 'Cantidad',
      dataIndex: 'cantidad',
      key: 'cantidad',
      render: (val: number, record: Salida) => {
        const prod = productos.find((p) => p.id === record.productoId);
        return `${val} ${prod?.unidad || ''}`;
      },
    },
    {
      title: 'Cliente',
      dataIndex: 'cliente',
      key: 'cliente',
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      key: 'fecha',
      render: (fecha: string) => dayjs(fecha).format('DD/MM/YYYY'),
    },
  ];

  const productosAlerta = productos
    .filter((p) => {
      const dias = dayjs(p.fechaCaducidad).diff(dayjs(), 'day');
      return dias <= 7 || p.stock <= p.minimoStock;
    })
    .slice(0, 5);

  return (
    <div className="fade-in">
      <Title level={2} style={{ color: 'var(--text-color)', marginBottom: 24 }}>
        Dashboard - Frutería Leebit
      </Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: 'var(--text-muted)' }}>Total Productos</Text>}
              value={stats.totalProductos}
              prefix={<ShoppingCartOutlined style={{ color: '#556B2F' }} />}
              valueStyle={{ color: '#556B2F' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: 'var(--text-muted)' }}>Stock Total (kg/pz)</Text>}
              value={stats.totalStock}
              prefix={<TrophyOutlined style={{ color: '#6B8E23' }} />}
              valueStyle={{ color: '#6B8E23' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: '#b0b0b0' }}>Por Caducar (7 días)</Text>}
              value={stats.productosPorCaducar}
              prefix={<WarningOutlined style={{ color: '#DAA520' }} />}
              valueStyle={{ color: '#DAA520' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: '#b0b0b0' }}>Caducados</Text>}
              value={stats.productosCaducados}
              prefix={<ClockCircleOutlined style={{ color: '#708090' }} />}
              valueStyle={{ color: '#708090' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: '#b0b0b0' }}>Entradas (7 días)</Text>}
              value={stats.entradasRecientes}
              prefix={<ArrowDownOutlined style={{ color: '#6B8E23' }} />}
              valueStyle={{ color: '#6B8E23' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title={<Text style={{ color: '#b0b0b0' }}>Salidas (7 días)</Text>}
              value={stats.salidasRecientes}
              prefix={<ArrowUpOutlined style={{ color: '#DAA520' }} />}
              valueStyle={{ color: '#DAA520' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card
            title={<Text style={{ color: 'var(--text-color)' }}>Últimas Entradas</Text>}
            className="dashboard-card"
          >
            <Table
              dataSource={entradas.slice(0, 5)}
              columns={columnsEntradas}
              pagination={false}
              rowKey="id"
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={<Text style={{ color: 'var(--text-color)' }}>Últimas Salidas</Text>}
            className="dashboard-card"
          >
            <Table
              dataSource={salidas.slice(0, 5)}
              columns={columnsSalidas}
              pagination={false}
              rowKey="id"
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Card
            title={<Text style={{ color: 'var(--text-color)' }}>Productos con Alerta</Text>}
            className="dashboard-card"
          >
            <List
              dataSource={productosAlerta}
              renderItem={(item) => {
                const dias = dayjs(item.fechaCaducidad).diff(dayjs(), 'day');
                const isLowStock = item.stock <= 10;
                const isExpiring = dias <= 7 && dias >= 0;
                const isExpired = dias < 0;

                let color = 'green';
                let tag = 'Vigente';
                if (isExpired) {
                  color = 'grey';
                  tag = 'Caducado';
                } else if (isExpiring) {
                  color = 'gold';
                  tag = `Por caducar (${dias}d)`;
                }

                return (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          style={{ backgroundColor: '#556B2F' }}
                          icon={<WarningOutlined />}
                        />
                      }
                      title={<Text style={{ color: 'var(--text-color)' }}>{item.nombre}</Text>}
                      description={
                        <Space>
                          <Tag color={color}>{tag}</Tag>
                          {isLowStock && <Tag color="gold">Stock bajo: {item.stock} {item.unidad}</Tag>}
                        </Space>
                      }
                    />
                    <Text style={{ color: 'var(--text-muted)' }}>
                      Stock: {item.stock} {item.unidad}
                    </Text>
                  </List.Item>
                );
              }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;
