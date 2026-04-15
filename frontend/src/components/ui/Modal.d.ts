import { type ReactNode } from 'react';
interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl';
}
export declare function Modal({ open, onClose, title, children, size }: ModalProps): import("react").JSX.Element | null;
interface ConfirmModalProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    confirmLabel?: string;
    loading?: boolean;
}
export declare function ConfirmModal({ open, onClose, onConfirm, title, description, confirmLabel, loading, }: ConfirmModalProps): import("react").JSX.Element;
export {};
