import { type ReactNode } from 'react';
interface HeaderProps {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
}
export declare function Header({ title, subtitle, actions }: HeaderProps): import("react").JSX.Element;
export {};
