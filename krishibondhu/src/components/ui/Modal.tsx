import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type ModalEntry = { token: symbol; onClose: () => void };
type BodyStyles = { position: string; top: string; width: string; overflow: string; htmlOverflow: string; scrollBehavior: string };

let modalStack: ModalEntry[] = [];
let bodyStyles: BodyStyles | null = null;
let scrollY = 0;

function handleModalKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  const topModal = modalStack[modalStack.length - 1];
  if (!topModal) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  topModal.onClose();
}

function registerModal(onClose: () => void) {
  const token = Symbol('modal');
  if (modalStack.length === 0) {
    const body = document.body.style;
    scrollY = window.scrollY;
    bodyStyles = {
      position: body.position,
      top: body.top,
      width: body.width,
      overflow: body.overflow,
      htmlOverflow: document.documentElement.style.overflow,
      scrollBehavior: document.documentElement.style.scrollBehavior,
    };
    body.position = 'fixed';
    body.top = `-${scrollY}px`;
    body.width = '100%';
    body.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.scrollBehavior = 'auto';
    window.addEventListener('keydown', handleModalKeyDown);
  }
  modalStack = [...modalStack, { token, onClose }];

  return () => {
    modalStack = modalStack.filter((entry) => entry.token !== token);
    if (modalStack.length !== 0 || !bodyStyles) return;
    window.removeEventListener('keydown', handleModalKeyDown);
    const body = document.body.style;
    body.position = bodyStyles.position;
    body.top = bodyStyles.top;
    body.width = bodyStyles.width;
    body.overflow = bodyStyles.overflow;
    document.documentElement.style.overflow = bodyStyles.htmlOverflow;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, scrollY);
    document.documentElement.style.scrollBehavior = bodyStyles.scrollBehavior;
    bodyStyles = null;
  };
}

type ModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  size?: 'max-w-md' | 'max-w-lg' | 'max-w-xl' | 'max-w-2xl' | 'max-w-3xl' | 'max-w-4xl';
  className?: string;
  overlayClassName?: string;
};

export function Modal({
  open,
  onClose,
  children,
  ariaLabel,
  ariaLabelledBy,
  size = 'max-w-2xl',
  className = '',
  overlayClassName = '',
}: ModalProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    return registerModal(() => onCloseRef.current());
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex h-dvh w-screen items-center justify-center overflow-hidden bg-slate-950/55 p-4 backdrop-blur-sm sm:p-6 ${overlayClassName}`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`flex max-h-[calc(100dvh-2rem)] w-full ${size} flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)] ${className}`}>
        {children}
      </div>
    </div>,
    document.body,
  );
}
