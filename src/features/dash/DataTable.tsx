import { useMemo, useState, type ReactNode } from 'react';
import { RiSearchLine } from '@remixicon/react';
import {
  flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable,
  type ColumnDef, type PaginationState, type SortingState,
} from '@tanstack/react-table';
import { InputBase } from '@/components/base/input/input';
import { Pagination } from '@/components/base/pagination/pagination';
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/base/table/table';
import { ChevronSortDown } from '@/components/foundations/icons/chevrons';
import { faNumber } from '@/lib/format';
import { cx } from '@/utils/cx';

// BoardUI's data-table recipe (components/application/data-table/data-table.tsx) made generic:
// TanStack owns sorting and paging, React Aria's Table renders, the toolbar pre-filters.
// Below md the rows become cards, so phones never scroll sideways.

export type { ColumnDef } from '@tanstack/react-table';

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  /** Accessible name of the table. */
  label: string;
  /** What one row is, for the count: «۱۲ رزرو». */
  noun: string;
  getRowId: (row: T) => string;
  /** Text to match the search box against; omit to hide search. */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  /** Selects and segmented filters, already filtering `data` from outside. */
  filters?: ReactNode;
  /** The column that names the row (React Aria's row header). */
  rowHeader: string;
  /** Tailwind width classes per column id. */
  widths?: Record<string, string>;
  /** Minimum table width before it scrolls inside its card. */
  minWidth?: string;
  /** A card for each row on phones. Without it the table scrolls inside the card. */
  card?: (row: T) => ReactNode;
  empty?: ReactNode;
  pageSize?: number;
  /** Highlights a row, e.g. one that needs action. */
  rowTone?: (row: T) => 'attention' | undefined;
  className?: string;
}

function SortChevron({ dir }: { dir: false | 'asc' | 'desc' }) {
  return <ChevronSortDown className={cx('size-6 shrink-0 transition-[transform,color] duration-150', dir === 'asc' && 'rotate-180', dir ? 'text-text-secondary' : 'text-text-tertiary')} />;
}

export function DataTable<T>({
  data, columns, label, noun, getRowId, searchText, searchPlaceholder = 'جستجو', filters, rowHeader, widths = {}, minWidth = 'min-w-[760px]',
  card, empty, pageSize = 10, rowTone, className,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !searchText) return data;
    return data.filter((row) => searchText(row).toLowerCase().includes(q));
  }, [data, query, searchText]);

  // Filters change `data` from outside; a page past the end is pulled back.
  const pages = Math.max(1, Math.ceil(rows.length / pagination.pageSize));
  const pageIndex = Math.min(pagination.pageIndex, pages - 1);

  const table = useReactTable({
    data: rows,
    columns,
    getRowId,
    state: { sorting, pagination: { ...pagination, pageIndex } },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const headers = table.getHeaderGroups()[0].headers;
  const pageRows = table.getRowModel().rows;
  const totalPages = table.getPageCount();
  const emptyNode = empty ?? <span>موردی پیدا نشد.</span>;

  return (
    <section className={cx('flex w-full min-w-0 flex-col rounded-3xl border border-border-button-default bg-background-primary-default pt-3', totalPages > 1 ? 'pb-3' : 'pb-1', className)}>
      {/* Toolbar: count, then filters and search */}
      <div className="flex w-full flex-col gap-3 px-3 sm:px-4 md:flex-row md:items-center md:justify-between">
        <p className="text-body-medium whitespace-nowrap text-text-secondary">
          <span className="text-text-primary tabular-nums">{faNumber(rows.length)}</span> {noun}
        </p>
        <div className="flex min-w-0 flex-wrap items-center gap-2 md:justify-end">
          {filters}
          {searchText ? (
            <InputBase
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              leadingIcon={RiSearchLine}
              value={query}
              onChange={(e) => { setQuery(e.target.value); table.setPageIndex(0); }}
              fieldClassName="w-full min-w-0 rounded-full bg-background-secondary-default sm:w-56"
              className="text-body-medium"
            />
          ) : null}
        </div>
      </div>

      {/* Phones: one card per row */}
      {card ? (
        <ul className="mt-3 flex flex-col gap-2 px-3 md:hidden">
          {pageRows.length ? pageRows.map((row) => (
            <li key={row.id} className={cx('rounded-2xl border border-separator-border bg-background-primary-default p-3', rowTone?.(row.original) === 'attention' && 'border-saffron-300 bg-saffron-50')}>
              {card(row.original)}
            </li>
          )) : <li className="py-10 text-center text-body-medium text-text-tertiary">{emptyNode}</li>}
        </ul>
      ) : null}

      <div className={cx('mt-2', card && 'hidden md:block')}>
        <Table aria-label={label} size="md" selectionMode="none" className={minWidth}>
          <TableHeader>
            {headers.map((header) => {
              const id = header.column.id;
              const title = flexRender(header.column.columnDef.header, header.getContext());
              return (
                <TableColumn key={header.id} id={header.id} isRowHeader={id === rowHeader} className={widths[id]}>
                  {header.column.getCanSort() ? (
                    <button type="button" onClick={header.column.getToggleSortingHandler()} className="flex cursor-pointer items-center gap-0.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                      {title}
                      <SortChevron dir={header.column.getIsSorted()} />
                    </button>
                  ) : title}
                </TableColumn>
              );
            })}
          </TableHeader>
          <TableBody renderEmptyState={() => <div className="flex h-36 items-center justify-center text-body-medium text-text-tertiary">{emptyNode}</div>}>
            {pageRows.map((row) => (
              <TableRow key={row.id} id={row.id} style={rowTone?.(row.original) === 'attention' ? { backgroundColor: 'var(--color-saffron-50)' } : undefined}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={widths[cell.column.id]}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 ? (
        <div className="mt-2 border-t border-separator-border px-3 pt-3">
          <Pagination page={pageIndex + 1} totalPages={totalPages} onChange={(p) => table.setPageIndex(p - 1)} previousLabel="قبلی" nextLabel="بعدی" aria-label={`صفحه‌های ${label}`} />
        </div>
      ) : null}
    </section>
  );
}
