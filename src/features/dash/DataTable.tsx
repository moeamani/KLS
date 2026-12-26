import { useMemo, useState, type ReactNode } from 'react';
import { RiArrowDownSLine, RiArrowLeftSLine, RiArrowRightSLine, RiArrowUpSLine, RiExpandUpDownLine, RiSearchLine } from '@remixicon/react';
import {
  flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable,
  type ColumnDef, type PaginationState, type SortingState,
} from '@tanstack/react-table';
import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/shadcn/table';
import { faNumber } from '@/lib/format';
import { cn as cx } from '@/lib/utils';

// shadcn's data-table recipe made generic: TanStack owns sorting and paging, the shadcn Table
// renders, the toolbar pre-filters. Below md the rows become cards, so phones never scroll sideways.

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
  /** The column that names the row: its cells are row headers for screen readers. */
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
  const IconC = dir === 'asc' ? RiArrowUpSLine : dir === 'desc' ? RiArrowDownSLine : RiExpandUpDownLine;
  return <IconC className={cx('size-4 shrink-0 transition-colors duration-150', dir ? 'text-foreground' : 'text-muted-foreground/60')} aria-hidden />;
}

/** Page numbers with gaps: 1 … 4 5 6 … 12. */
function pageList(current: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const near = [current - 1, current, current + 1].filter((p) => p > 1 && p < total);
  const list: (number | 'gap')[] = [1];
  if (near[0] > 2) list.push('gap');
  list.push(...near);
  if (near[near.length - 1] < total - 1) list.push('gap');
  list.push(total);
  return list;
}

function Pager({ page, total, onChange, label }: { page: number; total: number; onChange: (page: number) => void; label: string }) {
  return (
    <nav aria-label={label} className="flex items-center justify-between gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <RiArrowRightSLine aria-hidden />قبلی
      </Button>
      <ol className="hidden items-center gap-1 sm:flex">
        {pageList(page, total).map((p, i) => (
          <li key={p === 'gap' ? `gap-${i}` : p}>
            {p === 'gap' ? (
              <span className="grid size-8 place-items-center text-muted-foreground" aria-hidden>…</span>
            ) : (
              <Button
                variant={p === page ? 'soft' : 'ghost'}
                size="icon-sm"
                aria-label={`صفحه ${faNumber(p)}`}
                aria-current={p === page ? 'page' : undefined}
                onClick={() => onChange(p)}
                className={cx('tabular-nums', p !== page && 'font-medium text-muted-foreground')}
              >
                {faNumber(p)}
              </Button>
            )}
          </li>
        ))}
      </ol>
      <span className="text-body-2-medium text-muted-foreground sm:hidden">صفحه {faNumber(page)} از {faNumber(total)}</span>
      <Button variant="outline" size="sm" disabled={page >= total} onClick={() => onChange(page + 1)}>
        بعدی<RiArrowLeftSLine aria-hidden />
      </Button>
    </nav>
  );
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
    <section className={cx('flex w-full min-w-0 flex-col rounded-3xl border border-border bg-card pt-3 shadow-card', totalPages > 1 ? 'pb-3' : 'pb-1', className)}>
      {/* Toolbar: count, then filters and search */}
      <div className="flex w-full flex-col gap-3 px-3 sm:px-4 md:flex-row md:items-center md:justify-between">
        <p className="text-body-medium whitespace-nowrap text-muted-foreground">
          <span className="font-semibold text-foreground tabular-nums">{faNumber(rows.length)}</span> {noun}
        </p>
        <div className="flex min-w-0 flex-wrap items-center gap-2 md:justify-end">
          {filters}
          {searchText ? (
            <div className="relative w-full min-w-0 sm:w-56">
              <RiSearchLine className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => { setQuery(e.target.value); table.setPageIndex(0); }}
                className="rounded-full bg-subtle ps-9 text-body-medium shadow-none focus-visible:bg-card [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Phones: one card per row */}
      {card ? (
        <ul className="mt-3 flex flex-col gap-2 px-3 md:hidden">
          {pageRows.length ? pageRows.map((row) => (
            <li key={row.id} className={cx('rounded-2xl border border-border bg-card p-3', rowTone?.(row.original) === 'attention' && 'border-[color:var(--kl-saffron-200)] bg-[color:var(--kl-saffron-50)]')}>
              {card(row.original)}
            </li>
          )) : <li className="py-10 text-center text-body-medium text-muted-foreground">{emptyNode}</li>}
        </ul>
      ) : null}

      <div className={cx('mt-3', card && 'hidden md:block')}>
        <Table aria-label={label} className={minWidth}>
          <TableHeader>
            <TableRow className="border-y border-border bg-subtle hover:bg-subtle">
              {headers.map((header) => {
                const id = header.column.id;
                const title = flexRender(header.column.columnDef.header, header.getContext());
                const sorted = header.column.getIsSorted();
                return (
                  <TableHead key={header.id} className={widths[id]} aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}>
                    {header.column.getCanSort() ? (
                      <button type="button" onClick={header.column.getToggleSortingHandler()} className="-mx-1 flex cursor-pointer items-center gap-1 rounded-md px-1 outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30">
                        {title}
                        <SortChevron dir={sorted} />
                      </button>
                    ) : title}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length ? pageRows.map((row) => (
              <TableRow key={row.id} className={cx(rowTone?.(row.original) === 'attention' && 'bg-[color:var(--kl-saffron-50)] hover:bg-[color:var(--kl-saffron-50)]')}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} asHeader={cell.column.id === rowHeader} className={widths[cell.column.id]}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            )) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={headers.length} className="h-36 text-center text-muted-foreground">{emptyNode}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 ? (
        <div className="mt-2 border-t border-border px-3 pt-3">
          <Pager page={pageIndex + 1} total={totalPages} onChange={(p) => table.setPageIndex(p - 1)} label={`صفحه‌های ${label}`} />
        </div>
      ) : null}
    </section>
  );
}
