import { useEffect, useState, useMemo, useRef, type CSSProperties } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Ghost, LayoutGrid, List, Table2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { hasSlotContent } from '@/lib/has-slot-content'
import { useEasyT } from '@/i18n'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  SegmentedControl,
  SegmentedControlList,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from '@/components/ui/select'
import { Tooltip, TooltipTrigger, TooltipPopup } from '@/components/ui/tooltip'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { areSearchValuesEqual } from '../EasySearchForm/utils'
import { SearchFormLayout } from '../EasySearchForm/EasySearchForm'
import {
  EASY_SEARCH_FORM_DEFAULT_COLLAPSE_THRESHOLD,
  getSearchFieldDefaultValues,
} from '../EasySearchForm'
import { EasyColumnConfig } from './EasyColumnConfig'
import type { ColumnDef, SearchFieldDef, SearchMode, SearchParams, SearchTableView, SortState } from './types'

export type { ColumnDef, SearchFieldDef, SearchMode, SearchParams, SearchTableView, SortState, SortOrder, PageResult } from './types'

export type EasySearchTableExportContext<T> = {
  data: T[]
  columns: ColumnDef<T>[]
  visibleKeys: string[]
  /** 筛选表单中的当前草稿。 */
  searchValues: Record<string, unknown>
  /** 最近一次已提交的筛选条件，不含分页。 */
  exportParams: Record<string, unknown>
  close: () => void
  exportCurrentData: () => void
}

export type EasySearchTableEmptyContext = {
  view: SearchTableView
  searchValues: Record<string, unknown>
  reset: () => void
}

export type EasySearchTableProps<T> = {
  columns: ColumnDef<T>[]
  searchFields: SearchFieldDef[]
  searchMode?: SearchMode
  data: T[]
  total: number
  page: number
  pageSize: number
  onSearch: (params: SearchParams) => void
  loading?: boolean
  defaultView?: SearchTableView
  views?: SearchTableView[]
  skeletonRows?: number
  /** 新增、批量编辑等记录操作。 */
  toolbarStart?: ReactNode
  /** 刷新、业务导出等结果操作，排在内置视图、导出和列设置前。 */
  toolbarEnd?: ReactNode
  /** 兼容旧调用。未指定 toolbarStart 时显示在工具栏左侧。 */
  toolbarActions?: ReactNode
  showExport?: boolean
  exportFileName?: string
  renderExportContent?: (context: EasySearchTableExportContext<T>) => ReactNode
  renderEmptyContent?: (context: EasySearchTableEmptyContext) => ReactNode
  renderCard?: (record: T, columns: ColumnDef<T>[]) => ReactNode
  renderListItem?: (record: T, columns: ColumnDef<T>[]) => ReactNode
  pageSizeOptions?: number[]
  showPageSizeSelector?: boolean
  showPageJumper?: boolean
  defaultSort?: SortState
  onSort?: (sort: SortState) => void
  searchCollapseThreshold?: number
  searchThrottleMs?: number
}

const viewIcons: Record<SearchTableView, typeof Table2> = {
  table: Table2,
  card: LayoutGrid,
  list: List,
}

// 骨架和真实内容共享列数；工作台侧栏、抽屉会独立改变表格可用宽度。
const resultPanel = 'rounded-2xl border border-border bg-card p-4 shadow-(--easy-shadow-surface)'
const cardColumns = 'grid gap-4 @[768px]/easy-search-table:grid-cols-2 @[1280px]/easy-search-table:grid-cols-3'
const listColumns = 'grid gap-3 @[768px]/easy-search-table:grid-cols-[minmax(180px,1.2fr)_minmax(0,2fr)] @[768px]/easy-search-table:items-center'
const listDetailColumns = 'grid min-w-0 gap-x-4 gap-y-2 @[640px]/easy-search-table:grid-cols-2 @[1280px]/easy-search-table:grid-cols-3'

function renderCell<T extends Record<string, unknown>>(record: T, col: ColumnDef<T>) {
  if (col.render) return col.render(record[col.key], record)
  const value = record[col.key]
  return value == null ? '—' : String(value)
}

function TableEmptyState({ render, view, searchValues, reset }: EasySearchTableEmptyContext & {
  render?: (context: EasySearchTableEmptyContext) => ReactNode
}) {
  const t = useEasyT()
  return (
    <div className="min-w-0" data-slot="easy-search-table-empty">
      {render ? (
        render({ view, searchValues, reset })
      ) : (
        <Empty className="min-h-48 py-10 @[768px]/easy-search-table:py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Ghost />
            </EmptyMedia>
            <EmptyTitle className="text-base">
              {t('searchTable.empty')}
            </EmptyTitle>
            <EmptyDescription>
              {t('searchTable.emptyDescription')}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}

export function EasySearchTable<T extends Record<string, unknown>>({
  columns,
  searchFields,
  searchMode = 'auto',
  data,
  total,
  page,
  pageSize,
  onSearch,
  loading,
  defaultView = 'table',
  views: viewsProp,
  skeletonRows = 5,
  toolbarStart,
  toolbarEnd,
  toolbarActions,
  showExport = true,
  exportFileName = 'table-data.csv',
  renderExportContent,
  renderEmptyContent,
  renderCard,
  renderListItem,
  pageSizeOptions = [10, 20, 50, 100],
  showPageSizeSelector = true,
  showPageJumper = true,
  defaultSort,
  onSort,
  searchCollapseThreshold = EASY_SEARCH_FORM_DEFAULT_COLLAPSE_THRESHOLD,
  searchThrottleMs = 300,
}: EasySearchTableProps<T>) {
  const t = useEasyT()
  const [columnOrder, setColumnOrder] = useState<string[]>([])
  const [visibility, setVisibility] = useState(() => new Map<string, boolean>())
  const availableViews = useMemo(() => {
    if (viewsProp) return viewsProp
    const views: SearchTableView[] = ['table']
    if (renderCard) views.push('card')
    if (renderListItem) views.push('list')
    return views
  }, [viewsProp, renderCard, renderListItem])

  const [view, setView] = useState<SearchTableView>(() =>
    availableViews.includes(defaultView) ? defaultView : availableViews[0],
  )
  const defaultSearchValues = useMemo(
    () => getSearchFieldDefaultValues(searchFields),
    [searchFields],
  )
  const [searchValues, setSearchValues] = useState(defaultSearchValues)
  const [exportOpen, setExportOpen] = useState(false)
  const [sortState, setSortState] = useState<SortState | null>(defaultSort ?? null)
  const [jumpPage, setJumpPage] = useState('')
  const [internalPageSize, setInternalPageSize] = useState(pageSize)
  const lastSubmittedSearchValuesRef = useRef(defaultSearchValues)
  const pendingSearchValuesRef = useRef<Record<string, unknown> | null>(null)
  const searchThrottleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastSearchRunAtRef = useRef(0)

  useEffect(
    () => () => {
      if (searchThrottleTimerRef.current) {
        clearTimeout(searchThrottleTimerRef.current)
      }
    },
    [],
  )

  // 只存用户配置。父页面更新列定义或刷新数据时，保留已有选择，新列采用默认值。
  const orderedColumns = useMemo(() => {
    const available = columns.filter((column) => !column.hidden)
    if (!columnOrder.length) return available
    const remaining = new Map(available.map((column) => [column.key, column]))
    const ordered: ColumnDef<T>[] = []
    for (const key of columnOrder) {
      const column = remaining.get(key)
      if (column) ordered.push(column)
      remaining.delete(key)
    }
    return [...ordered, ...remaining.values()]
  }, [columns, columnOrder])

  const visibleColumns = useMemo(
    () => orderedColumns.filter((column) => visibility.get(column.key) ?? column.defaultVisible !== false),
    [orderedColumns, visibility],
  )
  const visibleKeys = useMemo(() => visibleColumns.map((column) => column.key), [visibleColumns])

  function changeVisibility(keys: string[]) {
    const selected = new Set(keys)
    setVisibility(new Map(orderedColumns.map(({ key }) => [key, selected.has(key)])))
  }

  const exportColumns = useMemo(
    () => visibleColumns.filter((c) => c.exportable !== false),
    [visibleColumns],
  )

  const stickyStyles = useMemo(() => {
    const styles = new Map<string, CSSProperties>()
    let leftOffset = 0
    for (const col of visibleColumns) {
      if (col.fixed === 'left') {
        styles.set(col.key, { position: 'sticky', left: leftOffset, zIndex: 2 })
        leftOffset += (typeof col.width === 'number' ? col.width : 120)
      }
    }
    let rightOffset = 0
    for (let i = visibleColumns.length - 1; i >= 0; i--) {
      const col = visibleColumns[i]
      if (col.fixed === 'right') {
        styles.set(col.key, { position: 'sticky', right: rightOffset, zIndex: 2 })
        rightOffset += (typeof col.width === 'number' ? col.width : 120)
      }
    }
    return styles
  }, [visibleColumns])

  const totalPages = Math.max(1, Math.ceil(total / internalPageSize))
  const [exportParams, setExportParams] = useState(() => ({ ...defaultSearchValues }))

  function rememberSubmitted(values: Record<string, unknown>) {
    lastSubmittedSearchValuesRef.current = { ...values }
    setExportParams({ ...values })
  }

  function submitSearch(values: Record<string, unknown>, firstPage = false) {
    if (!firstPage && areSearchValuesEqual(lastSubmittedSearchValuesRef.current, values)) {
      return
    }

    rememberSubmitted(values)
    lastSearchRunAtRef.current = Date.now()
    onSearch({ ...values, page: 1, pageSize: internalPageSize })
  }

  function scheduleSearch(values: Record<string, unknown>, reset = false) {
    const nextValues = { ...values }
    const throttleMs = Math.max(0, searchThrottleMs)

    pendingSearchValuesRef.current = nextValues

    // 手动查询和重置从其他页回到首页，即使条件未变。自动失焦仍只提交变化。
    const returnToFirstPage = page !== 1 && (reset || searchMode === 'manual')
    if (throttleMs === 0 || returnToFirstPage) {
      if (searchThrottleTimerRef.current) {
        clearTimeout(searchThrottleTimerRef.current)
        searchThrottleTimerRef.current = null
      }
      pendingSearchValuesRef.current = null
      submitSearch(nextValues, returnToFirstPage)
      return
    }

    const elapsed = Date.now() - lastSearchRunAtRef.current
    if (!searchThrottleTimerRef.current && elapsed >= throttleMs) {
      pendingSearchValuesRef.current = null
      submitSearch(nextValues)
      return
    }

    if (searchThrottleTimerRef.current) return

    searchThrottleTimerRef.current = setTimeout(() => {
      searchThrottleTimerRef.current = null
      const pendingValues = pendingSearchValuesRef.current
      pendingSearchValuesRef.current = null

      if (pendingValues) {
        submitSearch(pendingValues)
      }
    }, Math.max(0, throttleMs - elapsed))
  }

  function handleSearch(values: Record<string, unknown>) {
    setSearchValues(values)
    scheduleSearch(values)
  }

  function handleReset(values = defaultSearchValues) {
    setSearchValues(values)
    scheduleSearch(values, true)
  }

  function handlePageChange(newPage: number) {
    if (newPage < 1 || newPage > totalPages) return
    onSearch({ ...lastSubmittedSearchValuesRef.current, page: newPage, pageSize: internalPageSize })
  }

  function handlePageSizeChange(newSize: number) {
    // A throttled search was already requested. Carry it into the new page
    // size, while leaving any newer, unsubmitted manual edits as drafts.
    const submittedValues = pendingSearchValuesRef.current ?? lastSubmittedSearchValuesRef.current
    if (searchThrottleTimerRef.current) {
      clearTimeout(searchThrottleTimerRef.current)
      searchThrottleTimerRef.current = null
    }
    pendingSearchValuesRef.current = null
    rememberSubmitted(submittedValues)
    setInternalPageSize(newSize)
    onSearch({ ...submittedValues, page: 1, pageSize: newSize })
  }

  function handleJumpPage() {
    const n = parseInt(jumpPage, 10)
    if (!isNaN(n)) {
      handlePageChange(Math.min(Math.max(1, n), totalPages))
    }
    setJumpPage('')
  }

  function handleSort(key: string) {
    const next: SortState = sortState?.key === key
      ? { key, order: sortState.order === 'asc' ? 'desc' : sortState.order === 'desc' ? null : 'asc' }
      : { key, order: 'asc' }
    setSortState(next)
    if (onSort) onSort(next)
  }

  const sortedData = useMemo(() => {
    if (!sortState || sortState.order === null) return data
    return [...data].sort((a, b) => {
      const av = a[sortState.key]
      const bv = b[sortState.key]
      const cmp = av == null ? -1 : bv == null ? 1 : av < bv ? -1 : av > bv ? 1 : 0
      return sortState.order === 'asc' ? cmp : -cmp
    })
  }, [data, sortState])

  // 编辑筛选草稿、输入跳转页码或打开导出菜单时无需重建所有单元格。
  const tableRows = useMemo(() => {
    if (loading || view !== 'table') return null
    return sortedData.map((record, idx) => (
      <TableRow key={(record['id'] as string) ?? idx}>
        {visibleColumns.map((col) => {
          const sticky = stickyStyles.get(col.key)
          return (
            <TableCell
              key={col.key}
              className={cn('whitespace-nowrap px-3', sticky && 'bg-card')}
              style={sticky}
            >
              <div className="truncate" title={String(record[col.key] ?? '')}>
                {renderCell(record, col)}
              </div>
            </TableCell>
          )
        })}
      </TableRow>
    ))
  }, [loading, view, sortedData, visibleColumns, stickyStyles])

  function getExportValue(record: T, col: ColumnDef<T>) {
    if (col.exportValue) return col.exportValue(record[col.key], record)
    const value = record[col.key]
    return value == null ? '' : String(value)
  }

  function escapeCsvCell(value: string | number | null | undefined) {
    const text = value == null ? '' : String(value)
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }

  function exportCurrentData() {
    const headers = exportColumns.map((col) => t(col.headerKey))
    const rows = sortedData.map((record) =>
      exportColumns.map((col) => escapeCsvCell(getExportValue(record, col))).join(','),
    )
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = exportFileName
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportContext: EasySearchTableExportContext<T> = {
    data: sortedData,
    columns: exportColumns,
    visibleKeys,
    searchValues,
    exportParams,
    close: () => setExportOpen(false),
    exportCurrentData,
  }

  function renderExportButton() {
    const button = (
      <Button
        variant="outline"
        size="icon"
        aria-label={t('actions.export')}
        onClick={renderExportContent ? undefined : exportCurrentData}
      >
        <Download className="size-4" />
      </Button>
    )

    const trigger = (
      <Tooltip>
        <TooltipTrigger render={<span className="inline-flex" />}>
          {renderExportContent ? (
            <Popover open={exportOpen} onOpenChange={setExportOpen}>
              <PopoverTrigger asChild>{button}</PopoverTrigger>
              <PopoverContent align="start" className="w-80">
                {exportOpen && renderExportContent(exportContext)}
              </PopoverContent>
            </Popover>
          ) : button}
        </TooltipTrigger>
        <TooltipPopup>{t('actions.export')}</TooltipPopup>
      </Tooltip>
    )

    return trigger
  }

  const resultItems = useMemo(() => {
    if (loading || view === 'table') return null
    const [titleColumn, ...detailColumns] = visibleColumns

    function renderDefaultCard(record: T) {
      return (
        <div className={resultPanel}>
          {titleColumn && (
            <div className="mb-3 truncate border-b border-border pb-3 text-base font-semibold text-card-foreground">
              {renderCell(record, titleColumn)}
            </div>
          )}
          <div className="space-y-2.5">
            {detailColumns.map((col) => (
              <div key={col.key} className="flex items-start justify-between gap-3 text-sm">
                <span className="shrink-0 text-muted-foreground">{t(col.headerKey)}</span>
                <span className="min-w-0 truncate text-right text-card-foreground">{renderCell(record, col)}</span>
              </div>
            ))}
          </div>
        </div>
      )
    }

    function renderDefaultListItem(record: T) {
      return (
        <div className={resultPanel}>
          <div className={listColumns}>
            <div className="min-w-0 truncate text-base font-semibold text-card-foreground">
              {titleColumn ? renderCell(record, titleColumn) : '—'}
            </div>
            <div className={cn(listDetailColumns, 'text-sm')}>
              {detailColumns.map((col) => (
                <div key={col.key} className="flex min-w-0 items-center gap-1.5">
                  <span className="shrink-0 text-xs text-muted-foreground">{t(col.headerKey)}</span>
                  <span className="min-w-0 truncate text-card-foreground">{renderCell(record, col)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    const renderItem = view === 'card'
      ? renderCard ?? renderDefaultCard
      : renderListItem ?? renderDefaultListItem
    return sortedData.map((record, index) => (
      <div key={(record['id'] as string) ?? index}>
        {renderItem(record, visibleColumns)}
      </div>
    ))
  }, [loading, view, visibleColumns, renderCard, renderListItem, sortedData, t])

  function renderSkeletonContent() {
    const rows = Array.from({ length: skeletonRows })

    if (view === 'card') {
      return (
        <div className={cardColumns}>
          {rows.map((_, index) => (
            <div key={index} className={resultPanel}>
              <Skeleton className="mb-4 h-5 w-2/3" />
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
              </div>
            </div>
          ))}
        </div>
      )
    }

    if (view === 'list') {
      return (
        <div className="space-y-3">
          {rows.map((_, index) => (
            <div key={index} className={resultPanel}>
              <div className={listColumns}>
                <Skeleton className="h-5 w-40" />
                <div className={listDetailColumns}>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )
    }

    return (
      <Table className="w-full table-auto">
        <TableHeader>
          <TableRow>
            {visibleColumns.map((col) => (
              <TableHead key={col.key} className="h-9 whitespace-nowrap bg-muted px-3" style={{ width: col.width }}>
                {t(col.headerKey)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {visibleColumns.map((col) => (
                <TableCell key={col.key} className="px-3">
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  function renderSortIcon(key: string) {
    if (!sortState || sortState.key !== key) return <ArrowUpDown className="ms-1 inline size-3.5 opacity-40" />
    if (sortState.order === 'asc') return <ArrowUp className="ms-1 inline size-3.5 text-(color:--primary)" />
    if (sortState.order === 'desc') return <ArrowDown className="ms-1 inline size-3.5 text-(color:--primary)" />
    return <ArrowUpDown className="ms-1 inline size-3.5 opacity-40" />
  }

  function renderContent() {
    if (loading) return renderSkeletonContent()

    const empty = !sortedData.length && (
      <TableEmptyState
        render={renderEmptyContent}
        view={view}
        searchValues={searchValues}
        reset={() => handleReset()}
      />
    )

    if (view === 'card' || view === 'list') {
      return (
        <div className={view === 'card' ? cardColumns : 'space-y-2'}>
          {sortedData.length ? resultItems : (
            <div className={view === 'card' ? 'col-span-full' : undefined}>
              {empty}
            </div>
          )}
        </div>
      )
    }

    return (
      <Table className="w-full table-auto">
        <TableHeader>
          <TableRow>
            {visibleColumns.map((col) => {
              const sticky = stickyStyles.get(col.key)
              return (
                <TableHead
                  key={col.key}
                  className="h-9 whitespace-nowrap bg-muted px-3"
                  style={{ ...sticky, ...(col.width ? { width: col.width } : undefined) }}
                  aria-sort={col.sortable && sortState?.key === col.key && sortState.order
                    ? sortState.order === 'asc' ? 'ascending' : 'descending'
                    : undefined}
                >
                  {col.sortable ? (
                    <button type="button" className="easy-interactive flex h-full w-full cursor-pointer select-none items-center rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring" onClick={() => handleSort(col.key)}>
                      {t(col.headerKey)}
                      {renderSortIcon(col.key)}
                    </button>
                  ) : t(col.headerKey)}
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedData.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={Math.max(visibleColumns.length, 1)}
                className="p-0"
              >
                {empty}
              </TableCell>
            </TableRow>
          ) : tableRows}
        </TableBody>
      </Table>
    )
  }

  const startActions = toolbarStart === undefined ? toolbarActions : toolbarStart
  const hasStart = hasSlotContent(startActions)
  const hasTools = hasSlotContent(toolbarEnd) || availableViews.length > 1 || showExport || columns.length > 0

  return (
    <div className="@container/easy-search-table min-w-0 overflow-clip rounded-lg border bg-card text-card-foreground" data-slot="easy-search-table">
      {searchFields.length > 0 && (
        <SearchFormLayout
          tableLayout
          fields={searchFields}
          searchMode={searchMode}
          values={searchValues}
          appliedValues={exportParams}
          onSearch={handleSearch}
          onReset={handleReset}
          onValuesChange={setSearchValues}
          collapseThreshold={searchCollapseThreshold}
        />
      )}
      {(hasStart || hasTools) && (
        <div role="group" aria-label={t('searchTable.toolbar')}
          className={cn('flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2', searchFields.length > 0 && 'border-t')}
          data-slot="easy-search-table-toolbar">
          {hasStart && (
            <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 empty:hidden" data-slot="easy-search-table-actions">
              {startActions}
            </div>
          )}
          {hasTools && (
            <div data-slot="easy-search-table-tools" className="ms-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-1.5 empty:hidden">
              {toolbarEnd}
              {availableViews.length > 1 && (
                <SegmentedControl
                  value={view}
                  onValueChange={(v) => setView(v as SearchTableView)}
                >
                  <SegmentedControlList className="h-8">
                    {availableViews.map((item) => {
                      const Icon = viewIcons[item]
                      return (
                        <Tooltip key={item}>
                          <TooltipTrigger render={<span className="inline-flex" />}>
                            <SegmentedControlItem value={item} aria-label={t(`searchTable.views.${item}`)}>
                              <Icon className="size-3.5" />
                            </SegmentedControlItem>
                          </TooltipTrigger>
                          <TooltipPopup>{t(`searchTable.views.${item}`)}</TooltipPopup>
                        </Tooltip>
                      )
                    })}
                  </SegmentedControlList>
                </SegmentedControl>
              )}
              {showExport && renderExportButton()}
              {columns.length > 0 && <EasyColumnConfig
                columns={orderedColumns}
                visibleKeys={visibleKeys}
                onChange={changeVisibility}
                onOrderChange={setColumnOrder}
                onReset={() => {
                  setColumnOrder([])
                  setVisibility(new Map())
                }}
              />}
            </div>
          )}
        </div>
      )}

      <div data-slot="easy-search-table-results" aria-busy={!!loading}
        className={cn('relative min-w-0 border-b', (searchFields.length > 0 || hasStart || hasTools) && 'border-t', view !== 'table' && 'bg-muted/30 p-3')}>
        {renderContent()}
      </div>

      <div data-slot="easy-search-table-pagination" className="flex flex-wrap items-center justify-start gap-x-3 gap-y-2 px-3 py-2.5 text-sm text-muted-foreground tabular-nums">
        <span>{t('searchTable.total', { total })}</span>
        {showPageSizeSelector && (
          <Select<number>
            clearable={false}
            value={internalPageSize}
            onValueChange={(v) => v != null && handlePageSizeChange(v)}
            items={Object.fromEntries(pageSizeOptions.map((n) => [n, t('searchTable.pageSize', { size: n })]))}
          >
            <SelectTrigger className="w-auto min-w-0 gap-2 text-foreground" aria-label={t('searchTable.pageSizeLabel')}>
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {pageSizeOptions.map((n) => (
                <SelectItem key={n} value={n}>
                  {t('searchTable.pageSize', { size: n })}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        )}
        <span>{t('searchTable.pageInfo', { page, totalPages })}</span>
        {showPageJumper && (
          <div className="flex items-center gap-1.5">
            <span>{t('searchTable.jumpTo')}</span>
            <Input
              type="number"
              aria-label={t('searchTable.jumpToPage')}
              min={1}
              max={totalPages}
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJumpPage()}
              onBlur={handleJumpPage}
              className="w-12 text-foreground"
              inputClassName="px-1 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <span>{t('searchTable.page')}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label={t('searchTable.previousPage')}
            disabled={page <= 1}
            onClick={() => handlePageChange(page - 1)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={t('searchTable.nextPage')}
            disabled={page >= totalPages}
            onClick={() => handlePageChange(page + 1)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
