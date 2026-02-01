import { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Space,
  Tag,
  Popconfirm,
  Card,
  Typography,
  Image,
  Upload,
} from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { api } from '../services/api';
import { useModal } from '../context/ModalContext';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

interface Producto {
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

function Productos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const { show } = useModal();


  useEffect(() => {
    loadProductos();
  }, []);

  const loadProductos = async () => {
    try {
      const data = await api.getProductos();
      setProductos(data);
    } catch {
      Modal.error({ title: 'Error', content: 'Error al cargar productos' });
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingProducto(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (producto: Producto) => {
    setEditingProducto(producto);
    form.setFieldsValue({
      ...producto,
      fechaCaducidad: dayjs(producto.fechaCaducidad),
      imagen: producto.imagen,
    });
    // set preview and upload file list for editing
    setImagePreview(producto.imagen || null);
    setFileList(producto.imagen ? [{ uid: '-1', name: 'image.png', status: 'done', url: producto.imagen } as UploadFile] : []);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteProducto(id);
      show({ type: 'success', title: 'Producto eliminado', content: 'Producto eliminado correctamente', autoClose: true, duration: 1200, zIndex: 2000 });
      loadProductos();
    } catch {
      show({ type: 'error', title: 'Error', content: 'Error al eliminar producto' });
    }
  };

  const handleSubmit = async (values: any) => {
    const fecha = values.fechaCaducidad ? values.fechaCaducidad.format('YYYY-MM-DD') : undefined;
    const imagenValue = values.imagen || imagePreview || 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=100';

    const productoData = {
      ...values,
      fechaCaducidad: fecha,
      imagen: imagenValue,
    };

    try {
      if (editingProducto) {
        await api.updateProducto(editingProducto.id, productoData);
      } else {
        await api.createProducto(productoData);
      }

      // Close modal and refresh data first so success modal appears above everything
      setModalVisible(false);
      setImagePreview(null);
      setFileList([]);
      await loadProductos();
      // small delay to allow modal close animation to finish
      await new Promise((res) => setTimeout(res, 200));
      show({
        type: 'success',
        title: editingProducto ? 'Producto actualizado' : 'Producto creado',
        content: editingProducto ? 'Producto actualizado correctamente' : 'Producto creado correctamente',
        autoClose: true,
        duration: 1200,
        zIndex: 2000,
      });
    } catch {
      show({ type: 'error', title: 'Error', content: 'Error al guardar producto' });
    }
  };

  const getStatus = (producto: Producto) => {
    const hoy = dayjs();
    const dias = dayjs(producto.fechaCaducidad).diff(hoy, 'day');

    if (dias < 0) {
      return { className: 'status-caducado', text: 'Caducado' };
    } else if (dias <= 7) {
      return { className: 'status-por-caducar', text: 'Por caducar' };
    } else {
      return { className: 'status-vigente', text: 'Vigente' };
    }
  };

  const getStockStatus = (producto: Producto) => {
    if (producto.stock === 0) {
      return { className: 'status-agotado', text: 'Agotado' };
    } else if (producto.stock <= producto.minimoStock) {
      return { className: 'status-por-caducar', text: 'Stock bajo' };
    } else {
      return { className: 'status-vigente', text: 'Normal' };
    }
  };

  const filteredProductos = productos.filter((p) =>
    p.nombre.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: 'Imagen',
      dataIndex: 'imagen',
      key: 'imagen',
      width: 80,
      render: (imagen: string) => (
        <Image
          src={imagen}
          alt="Producto"
          style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 8 }}
          preview={false}
        />
      ),
    },
    {
      title: 'Nombre',
      dataIndex: 'nombre',
      key: 'nombre',
      sorter: (a: Producto, b: Producto) => a.nombre.localeCompare(b.nombre),
      render: (nombre: string) => <Text strong>{nombre}</Text>,
    },
    {
      title: 'Categoría',
      dataIndex: 'categoria',
      key: 'categoria',
      render: (categoria: string) => <Tag color="#556B2F">{categoria}</Tag>,
    },
    {
      title: 'Precio',
      dataIndex: 'precio',
      key: 'precio',
      render: (precio: number) => `$${precio.toFixed(2)}`,
      sorter: (a: Producto, b: Producto) => a.precio - b.precio,
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock: number, record: Producto) => `${stock} ${record.unidad}`,
      sorter: (a: Producto, b: Producto) => a.stock - b.stock,
    },
    {
      title: 'Mínimo',
      dataIndex: 'minimoStock',
      key: 'minimoStock',
      render: (min: number, record: Producto) => `${min} ${record.unidad}`,
    },
    {
      title: 'Caducidad',
      dataIndex: 'fechaCaducidad',
      key: 'fechaCaducidad',
      render: (fecha: string) => {
        const producto = productos.find((p) => p.fechaCaducidad === fecha);
        if (!producto) return fecha;
        const status = getStatus(producto);
        return (
          <Space>
            <Tag className={status.className}>{status.text}</Tag>
            <Text className="secondary-text">{dayjs(fecha).format('DD/MM/YYYY')}</Text>
          </Space>
        );
      },
      sorter: (a: Producto, b: Producto) =>
        dayjs(a.fechaCaducidad).unix() - dayjs(b.fechaCaducidad).unix(),
    },
    {
      title: 'Estado Stock',
      key: 'estadoStock',
      render: (_: any, record: Producto) => {
        const status = getStockStatus(record);
        return <Tag className={status.className}>{status.text}</Tag>;
      },
    },
    {
      title: 'Acciones',
      key: 'acciones',
      width: 120,
      render: (_: any, record: Producto) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            aria-label={`Editar ${record.nombre}`}
          />
          <Popconfirm
            title="¿Eliminar producto?"
            description={`¿Estás seguro de eliminar "${record.nombre}"?`}
            icon={<ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
            onConfirm={() => handleDelete(record.id)}
            okText="Sí"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={`Eliminar ${record.nombre}`}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ color: 'var(--text-color)', margin: 0 }}>
          Gestión de Productos
        </Title>
        <Space>
          <Input
            placeholder="Buscar producto..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
            aria-label="Buscar productos"
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            style={{ backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }}
          >
            Nuevo Producto
          </Button>
        </Space>
      </div>

      <Card className="dashboard-card">
        <Table
          dataSource={filteredProductos}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          locale={{ emptyText: 'No hay productos disponibles' }}
        />
      </Card>

      <Modal
        title={editingProducto ? 'Editar Producto' : 'Nuevo Producto'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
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
            name="nombre"
            label="Nombre del producto"
            rules={[{ required: true, message: 'Ingrese el nombre del producto' }]}
          >
            <Input placeholder="Ej: Manzana Roja" aria-label="Nombre del producto" />
          </Form.Item>

          <Form.Item
            name="categoria"
            label="Categoría"
            rules={[{ required: true, message: 'Seleccione una categoría' }]}
          >
            <Select placeholder="Seleccionar categoría" aria-label="Categoría">
              <Option value="Frutas">Frutas</Option>
              <Option value="Verduras">Verduras</Option>
              <Option value="Cítricos">Cítricos</Option>
              <Option value="Tropicales">Tropicales</Option>
              <Option value="Secos">Frutos Secos</Option>
            </Select>
          </Form.Item>

          <Space style={{ display: 'flex' }} size="large">
            <Form.Item
              name="precio"
              label="Precio por kg/pz"
            rules={[
              { required: true, message: 'Ingrese el precio' },
              { type: 'number', min: 0, message: 'El precio debe ser un número igual o mayor a 0' },
            ]}
            style={{ flex: 1 }}
          >
            <InputNumber
              // prevent exponential and sign chars; allow decimal point
              onKeyDown={(e) => { if (e.key === 'e' || e.key === 'E' || e.key === '+' || e.key === '-') e.preventDefault(); }}
                style={{ width: '100%' }}
                placeholder="0.00"
                aria-label="Precio"
              />
            </Form.Item>

            <Form.Item
              name="stock"
              label="Stock actual"
              rules={[
                { required: true, message: 'Ingrese el stock' },
                { type: 'number', min: 0, message: 'El stock debe ser un número entero igual o mayor a 0' },
              ]}
              style={{ flex: 1 }}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                placeholder="0"
                aria-label="Stock actual"
                onKeyDown={(e) => { if (['e','E','.','+','-'].includes(e.key)) e.preventDefault(); }}
              />
            </Form.Item>
          </Space>

          <Space style={{ display: 'flex' }} size="large">
            <Form.Item
              name="unidad"
              label="Unidad"
              rules={[{ required: true, message: 'Seleccione la unidad' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Unidad" aria-label="Unidad de medida">
                <Option value="kg">Kilogramo (kg)</Option>
                <Option value="pz">Pieza (pz)</Option>
                <Option value="g">Gramo (g)</Option>
                <Option value="lt">Litro (lt)</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="minimoStock"
              label="Stock mínimo"
              rules={[
                { required: true, message: 'Ingrese el stock mínimo' },
                { type: 'number', min: 0, message: 'El stock mínimo debe ser un número entero igual o mayor a 0' },
              ]}
              style={{ flex: 1 }}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                placeholder="0"
                aria-label="Stock mínimo"
                onKeyDown={(e) => { if (['e','E','.','+','-'].includes(e.key)) e.preventDefault(); }}
              />
            </Form.Item>
          </Space>

          <Form.Item
            name="fechaCaducidad"
            label="Fecha de caducidad"
            rules={[{ required: true, message: 'Seleccione la fecha de caducidad' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              format="YYYY-MM-DD"
              placeholder="Seleccionar fecha"
              disabledDate={(current) => current && current < dayjs().subtract(1, 'day')}
              aria-label="Fecha de caducidad"
            />
          </Form.Item>

          <Form.Item
            name="imagen"
            label="Imagen (subir o pegar URL)"
            rules={[
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  const isValid = /^data:image\/.+;base64,|^https?:\/\//i.test(value);
                  return isValid ? Promise.resolve() : Promise.reject(new Error('Ingrese una URL válida (http/https) o suba una imagen'));
                },
              },
            ]}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Upload
                listType="picture-card"
                accept="image/*"
                beforeUpload={(file) => {
                  const reader = new FileReader();
                  reader.onload = () => {
                    const result = String(reader.result);
                    form.setFieldsValue({ imagen: result });
                    setImagePreview(result);
                    setFileList([{ uid: file.uid, name: file.name, status: 'done', url: result } as UploadFile]);
                  };
                  reader.onerror = () => {
                    show({ type: 'error', title: 'Error', content: 'Error al leer la imagen' });
                  };
                  reader.readAsDataURL(file);
                  return false; // prevent automatic upload
                }}
                onRemove={() => {
                  form.setFieldsValue({ imagen: undefined });
                  setImagePreview(null);
                  setFileList([]);
                }}
                fileList={fileList}
              >
                {fileList.length === 0 && '+ Subir'}
              </Upload>

              <div style={{ flex: 1 }}>
                <Input
                  placeholder="Pegar URL de imagen (http:// o https://)"
                  onChange={(e) => {
                    const val = e.target.value;
                    form.setFieldsValue({ imagen: val || undefined });
                    setImagePreview(val || null);
                    if (val) setFileList([]);
                  }}
                  allowClear
                />
                {imagePreview && (
                  <div style={{ marginTop: 8 }}>
                    <Image src={imagePreview} alt="Preview" width={100} height={100} style={{ objectFit: 'cover' }} preview={false} />
                  </div>
                )}
              </div>
            </div>
            <div style={{ marginTop: 8 }}>
              <small className="secondary-text">Puedes subir una imagen o pegar una URL. Si ambas están presentes se usará la última acción realizada.</small>
            </div>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Cancelar</Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{ backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }}
              >
                {editingProducto ? 'Actualizar' : 'Crear'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Productos;
