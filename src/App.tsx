import { useState, useContext } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Badge, Typography, Space, Switch, Modal, Upload, Button, message } from 'antd';
import { SunOutlined, MoonOutlined, DashboardOutlined, ShoppingOutlined, ArrowDownOutlined, ArrowUpOutlined, ClockCircleOutlined, UploadOutlined } from '@ant-design/icons';
import Dashboard from './pages/Dashboard';
import Productos from './pages/Productos';
import Entradas from './pages/Entradas';
import Salidas from './pages/Salidas';
import Caducidad from './pages/Caducidad';
import { ThemeContext } from './context/ThemeContext';

const { Sider, Content } = Layout;
const { Text } = Typography;
const DEFAULT_LOGO = '/assets/default.png';

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useContext(ThemeContext);
  

  // estados del logo
  const [logo, setLogo] = useState<string | null>(() => {
    try {
      return localStorage.getItem('app.logo') || DEFAULT_LOGO;
    } catch {
      return DEFAULT_LOGO;
    }
  });
  const [logoModalVisible, setLogoModalVisible] = useState(false);

  const handleBeforeUpload = (file: File) => {
    const isImg = file.type.startsWith('image/');
    if (!isImg) {
      message.error('Solo se permiten imágenes');
      return Upload.LIST_IGNORE;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      try {
        localStorage.setItem('app.logo', result);
        setLogo(result);
        message.success('Logo actualizado');
        setLogoModalVisible(false);
      } catch {
        message.error('No se pudo guardar el logo');
      }
    };
    reader.readAsDataURL(file);
    return Upload.LIST_IGNORE; // prevent actual upload
  };

  const handleRemoveLogo = () => {
    try {
      localStorage.removeItem('app.logo');
      setLogo(DEFAULT_LOGO);
      message.success('Logo restablecido al predeterminado');
    } catch {
      message.error('No se pudo eliminar el logo');
    }
  };

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/productos',
      icon: <Badge count={0} size="small"><ShoppingOutlined /></Badge>,
      label: 'Productos',
    },
    {
      key: '/entradas',
      icon: <ArrowDownOutlined />,
      label: 'Entradas',
    },
    {
      key: '/salidas',
      icon: <ArrowUpOutlined />,
      label: 'Salidas',
    },
    {
      key: '/caducidad',
      icon: <ClockCircleOutlined />,
      label: 'Caducidad',
      suffix: <Badge count={0} status="processing" />,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh', height: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={250}
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'auto',
          background: 'var(--sider-bg)',
          borderRight: '1px solid var(--border-color)',
        }}
      >
        <div className="logo-container">
          {!collapsed ? (
            <>
              {/* logo circular y nombre abajo*/}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div className="logo-wrap" style={{ position: 'relative' }}>
                    <div style={{ cursor: 'pointer' }} onClick={() => setLogoModalVisible(true)}>
                      {logo ? (
                        <img src={logo} alt="Logo" className="logo-img" />
                      ) : (
                        <div className="logo-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem', color: 'var(--container-bg)', background: 'var(--primary)' }}>L</div>
                      )}
                    </div>

                    <button
                      className="logo-edit-btn"
                      onClick={() => setLogoModalVisible(true)}
                      aria-label="Editar logo"
                      title="Editar logo"
                    >
                      <UploadOutlined />
                    </button>
                  </div>

                  <div className="logo-name" style={{ marginTop: 6, textAlign: 'center' }}>Frutería Leebit</div>
                </div>
              </div>

              <Modal title="Actualizar logo" open={logoModalVisible} onCancel={() => setLogoModalVisible(false)} footer={null}>
                <Upload beforeUpload={handleBeforeUpload} accept="image/*" showUploadList={false}>
                  <Button icon={<UploadOutlined />}>Seleccionar imagen</Button>
                </Upload>
                {logo && (
                  <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <img src={logo} alt="Preview" style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover' }} />
                    <div style={{ marginTop: 8 }}>
                      <Button danger onClick={handleRemoveLogo}>Eliminar logo</Button>
                    </div>
                  </div>
                )}
              </Modal>
            </>
          ) : (
            <h2 style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>L</h2>
          )}
        </div>
        <Menu
          theme={theme === 'dark' ? 'dark' : 'light'}
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ background: 'var(--sider-bg)', borderRight: 'none' }}
        />
      </Sider>
      <Layout>
        <Content style={{ background: 'var(--layout-bg)', overflow: 'auto', height: '100vh' }}>
          <div className="main-content">
            <div className="app-header" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <Space>
                <Text type="secondary">{theme === 'dark' ? 'Modo oscuro' : 'Modo claro'}</Text>
                <Switch
                  checked={theme === 'dark'}
                  onChange={toggleTheme}
                  checkedChildren={<MoonOutlined />}
                  unCheckedChildren={<SunOutlined />}
                />
              </Space>
            </div>

            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/productos" element={<Productos />} />
              <Route path="/entradas" element={<Entradas />} />
              <Route path="/salidas" element={<Salidas />} />
              <Route path="/caducidad" element={<Caducidad />} />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}

export default App;
