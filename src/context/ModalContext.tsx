import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import { Modal as AntdModal } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';

type ModalType = 'success' | 'error' | 'warning' | 'info';

export interface ShowOptions {
  type?: ModalType;
  title?: React.ReactNode;
  content?: React.ReactNode;
  autoClose?: boolean;
  duration?: number; // ms
  zIndex?: number;
  onOk?: () => void;
}

const noop = () => {};
const ModalContext = createContext<{ show: (opts: ShowOptions) => void; hide: () => void }>({ show: noop, hide: noop });

export const ModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const [opts, setOpts] = useState<ShowOptions>({});
  const timeoutRef = useRef<number | undefined>(undefined);

  const clearTimer = () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  };

  const show = useCallback((options: ShowOptions) => {
    clearTimer();
    setOpts(options);
    // slight delay to allow any existing modal to finish closing
    setTimeout(() => setVisible(true), 50);

    if (options.autoClose) {
      const d = options.duration ?? 1200;
      timeoutRef.current = window.setTimeout(() => {
        setVisible(false);
        options.onOk?.();
      }, d);
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    setVisible(false);
  }, []);

  const handleOk = () => {
    opts.onOk?.();
    hide();
  };

  const icon =
    opts.type === 'success' ? (
      // Animated green check -- uses SVG stroke animation and a subtle scale bounce
      <div className="animated-check" aria-hidden>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Éxito">
          <circle cx="24" cy="24" r="20" stroke="var(--success)" strokeWidth="2" fill="none" opacity="0.12" />
          <path className="check-path" d="M14 25l6 6 14-14" stroke="var(--success)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </div>
    ) : opts.type === 'error' ? (
      <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
    ) : opts.type === 'warning' ? (
      <ExclamationCircleOutlined style={{ color: 'var(--warning)' }} />
    ) : (
      <InfoCircleOutlined style={{ color: 'var(--primary)' }} />
    );

  const modalTitle = opts.autoClose ? undefined : (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ display: 'inline-flex', alignItems: 'center' }}>{icon}</div>
      <div>{opts.title}</div>
    </div>
  );

  const modalBody = opts.autoClose ? (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div>{icon}</div>
      <div style={{ textAlign: 'center' }}>{opts.content}</div>
    </div>
  ) : (
    <div>{opts.content}</div>
  );

  return (
    <ModalContext.Provider value={{ show, hide }}>
      {children}
      <AntdModal
        open={visible}
        title={modalTitle}
        onOk={handleOk}
        onCancel={hide}
        footer={opts.autoClose ? null : undefined}
        centered
        zIndex={opts.zIndex ?? 2000}
        closable={!opts.autoClose}
        maskClosable={!opts.autoClose}
      >
        {modalBody}
      </AntdModal>
    </ModalContext.Provider>
  );
};

export const useModal = () => useContext(ModalContext);
