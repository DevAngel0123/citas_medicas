import type { CitaFilters as Filters } from '../../types';
interface CitaFiltersProps {
    filters: Filters;
    onChange: (filters: Filters) => void;
}
export declare function CitaFilters({ filters, onChange }: CitaFiltersProps): import("react").JSX.Element;
export {};
