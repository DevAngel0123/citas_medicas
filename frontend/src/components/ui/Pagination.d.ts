interface PaginationProps {
    page: number;
    totalPages: number;
    total: number;
    limit: number;
    onPageChange: (page: number) => void;
}
export declare function Pagination({ page, totalPages, total, limit, onPageChange }: PaginationProps): import("react").JSX.Element | null;
export {};
