import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from 'react'
import { ChevronDown, RotateCcwIcon, SearchIcon, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEasyT } from '@/i18n'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DateRangePicker, type DateRangeValue } from '@/components/ui/date-range-picker'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { SearchFieldDef, SearchFormValues, SearchMode } from './types'
import { areSearchValuesEqual, EASY_SEARCH_FORM_DEFAULT_COLLAPSE_THRESHOLD, getSearchFieldColumnSpan, getSearchFieldDefaultValues, hasSearchFieldValue } from './utils'

export type EasySearchFormActionsProps = {
  onSearch: () => void
  onReset: () => void
  canCollapse?: boolean
  collapsed?: boolean
  onToggle?: () => void
  className?: string
  style?: CSSProperties
  ownerId?: string
}

export type EasySearchFormFooterContext = { actions: ReactNode }

export type EasySearchFormProps = {
  fields: SearchFieldDef[]
  onSearch: (values: SearchFormValues) => void
  onReset?: (values: SearchFormValues) => void
  onValuesChange?: (values: SearchFormValues) => void
  searchMode?: SearchMode
  values?: SearchFormValues
  defaultValues?: SearchFormValues
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  onToggle?: () => void
  className?: string
  actionsClassName?: string
  hideActionsOnMobile?: boolean
  collapseThreshold?: number
  showActions?: boolean
  renderFooter?: (context: EasySearchFormFooterContext) => ReactNode
}

export function EasySearchFormActions(props: EasySearchFormActionsProps) {
  return <SearchFormActions {...props} />
}

function SearchFormActions({
  onSearch,
  onReset,
  canCollapse = false,
  collapsed = true,
  onToggle,
  className,
  style,
  ownerId,
  showCommands = true,
  hideCommandsOnMobile = false,
  summaryId,
  controlsId,
}: EasySearchFormActionsProps & { showCommands?: boolean; hideCommandsOnMobile?: boolean; controlsId?: string; summaryId?: string }) {
  const t = useEasyT()
  const commandClass = cn('gap-1.5 px-2.5', hideCommandsOnMobile && 'hidden @[640px]/easy-search-form:inline-flex')

  return (
    <div
      className={cn('flex min-w-0 max-w-full flex-wrap items-center justify-start gap-2', className)}
      data-slot="easy-search-form-actions"
      style={style}
    >
      {showCommands && (
        <>
          <Button className={commandClass} data-search-form-owner={ownerId} data-search-form-action="search" onClick={onSearch}>
            <SearchIcon className="size-4 @max-[300px]/easy-search-form:hidden" />
            {t('actions.search')}
          </Button>
          <Button variant="outline" className={commandClass} data-search-form-owner={ownerId} data-search-form-action="reset" onClick={onReset}>
            <RotateCcwIcon className="size-4 @max-[300px]/easy-search-form:hidden" />
            {t('actions.reset')}
          </Button>
        </>
      )}
      {canCollapse && (
        <Button variant="ghost" className="gap-1 px-2" data-search-form-disclosure="" aria-controls={controlsId}
          aria-describedby={summaryId} aria-expanded={!collapsed} onClick={onToggle}>
          {collapsed ? t('actions.expand') : t('actions.collapse')}
          <ChevronDown
            className={cn(
              'ml-1 size-4 motion-safe:transition-transform',
              !collapsed && 'rotate-180',
            )}
          />
        </Button>
      )}
    </div>
  )
}

export function EasySearchForm(props: EasySearchFormProps) {
  return <SearchFormLayout {...props} />
}

/** 表格复用已经提交的查询快照，确保折叠提示与分页和导出使用相同的条件。 */
export function SearchFormLayout({
  fields,
  onSearch,
  onReset,
  onValuesChange,
  searchMode = 'auto',
  values: controlledValues,
  defaultValues,
  collapsed: controlledCollapsed,
  defaultCollapsed = true,
  onCollapsedChange,
  onToggle,
  className,
  actionsClassName,
  hideActionsOnMobile = false,
  collapseThreshold = EASY_SEARCH_FORM_DEFAULT_COLLAPSE_THRESHOLD,
  showActions = true,
  renderFooter,
  tableLayout = false,
  appliedValues,
}: EasySearchFormProps & { tableLayout?: boolean; appliedValues?: SearchFormValues }) {
  const t = useEasyT()
  const id = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const disclosureToRefocus = useRef<Element | null>(null)
  const [columnCount, setColumnCount] = useState(1)
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed)
  const [internalValues, setInternalValues] = useState<SearchFormValues>(
    () => getSearchFieldDefaultValues(fields, defaultValues),
  )

  const values = controlledValues ?? internalValues
  const [localAppliedValues, setLocalAppliedValues] = useState(values)
  const applied = appliedValues ?? localAppliedValues
  const collapsed = controlledCollapsed ?? internalCollapsed
  const usesFooterSlot = !tableLayout && Boolean(renderFooter)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !usesFooterSlot) return
    // These widths match the form's named CSS container queries below.
    const updateColumns = (width: number) => setColumnCount(width >= 1024 ? 3 : width >= 640 ? 2 : 1)
    const measure = () => {
      const style = getComputedStyle(container)
      updateColumns(container.clientWidth - parseFloat(style.paddingLeft || '0') - parseFloat(style.paddingRight || '0'))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) updateColumns(entry.contentRect.width)
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [usesFooterSlot])

  useLayoutEffect(() => {
    const previous = disclosureToRefocus.current
    if (previous && !previous.isConnected && document.activeElement === document.body) {
      containerRef.current?.querySelector<HTMLButtonElement>('[data-search-form-disclosure]')?.focus()
    }
    disclosureToRefocus.current = null
  }, [collapsed])

  const normalizedCollapseThreshold = Math.max(1, collapseThreshold)
  const visibleFields = collapsed
    ? fields.slice(0, normalizedCollapseThreshold)
    : fields
  const canCollapse = fields.length > normalizedCollapseThreshold
  const filledColumns = usesFooterSlot ? visibleFields.reduce((filled, field) => {
    const span = getSearchFieldColumnSpan(field, columnCount)
    return ((filled + span > columnCount ? 0 : filled) + span) % columnCount
  }, 0) : 0
  const actionsInFooter = usesFooterSlot && visibleFields.length > 0 && filledColumns === 0
  let hiddenApplied = 0
  let hiddenDrafts = 0
  if (canCollapse && collapsed) {
    for (const { key } of fields.slice(normalizedCollapseThreshold)) {
      const active = hasSearchFieldValue(applied[key])
      if (active) hiddenApplied++
      if ((active || hasSearchFieldValue(values[key])) && !areSearchValuesEqual(values[key], applied[key])) hiddenDrafts++
    }
  }
  const summary = [
    hiddenApplied > 0 && t('searchForm.hiddenApplied', { count: hiddenApplied }),
    hiddenDrafts > 0 && t('searchForm.hiddenDrafts', { count: hiddenDrafts }),
  ].filter(Boolean).join(' · ')

  function submit(next: SearchFormValues) {
    if (!appliedValues) setLocalAppliedValues(next)
    onSearch(next)
  }

  function toggle() {
    const nextCollapsed = !collapsed
    if (usesFooterSlot && document.activeElement?.hasAttribute('data-search-form-disclosure')) {
      disclosureToRefocus.current = document.activeElement
    }
    // Legacy onToggle remains responsible for toggling its own state.
    if (controlledCollapsed === undefined && !onToggle) setInternalCollapsed(nextCollapsed)
    onCollapsedChange?.(nextCollapsed)
    onToggle?.()
  }

  function updateValues(next: SearchFormValues) {
    if (controlledValues === undefined) {
      setInternalValues(next)
    }
    onValuesChange?.(next)
  }

  function handleChange(field: SearchFieldDef, value: unknown) {
    const next = { ...values, [field.key]: value }

    updateValues(next)

    if (searchMode === 'auto' && field.type !== 'input') {
      submit(next)
    }
  }

  function handleSearch() {
    submit(values)
  }

  function handleInputClear(field: SearchFieldDef) {
    const next = { ...values, [field.key]: '' }

    updateValues(next)

    if (searchMode === 'auto') {
      submit(next)
    }
  }

  function handleInputBlur(event: FocusEvent<HTMLInputElement>) {
    const nextTarget = event.relatedTarget
    if (nextTarget instanceof HTMLElement && nextTarget.dataset.searchFormOwner === id && nextTarget.dataset.searchFormAction) return
    if (searchMode === 'auto') {
      handleSearch()
    }
  }

  function handleReset() {
    const defaults = getSearchFieldDefaultValues(fields, defaultValues)
    updateValues(defaults)
    if (!appliedValues) setLocalAppliedValues(defaults)
    if (onReset) onReset(defaults)
    else onSearch(defaults)
  }

  const actions = fields.length > 0 && (showActions || canCollapse) ? (
    <SearchFormActions
      ownerId={id}
      controlsId={`${id}-fields`}
      onSearch={handleSearch}
      onReset={handleReset}
      canCollapse={canCollapse}
      collapsed={collapsed}
      onToggle={toggle}
      summaryId={summary ? `${id}-summary` : undefined}
      showCommands={showActions}
      hideCommandsOnMobile={hideActionsOnMobile}
      className={cn(hideActionsOnMobile && !canCollapse && 'hidden @[640px]/easy-search-form:flex', actionsClassName)}
    />
  ) : null

  return (
    <div ref={containerRef} className={cn('@container/easy-search-form min-w-0 space-y-3', tableLayout && 'p-3', className)} data-slot="easy-search-form-root">
      {fields.length > 0 && <div
        id={`${id}-fields`}
        className={cn('easy-search-form-grid', tableLayout && 'easy-search-form-table-grid')}
        data-slot="easy-search-form"
      >
        {visibleFields.map((field) => (
          <div
            key={field.key}
            data-slot="easy-search-field"
            className="easy-search-field"
            style={{
              '--easy-search-span-two': getSearchFieldColumnSpan(field, 2),
              '--easy-search-span-three': getSearchFieldColumnSpan(field, 3),
            } as CSSProperties}
          >
            <label id={`${id}-${field.key}-label`} htmlFor={field.type === 'custom' ? undefined : `${id}-${field.key}`} className="min-w-0 wrap-anywhere text-end text-sm leading-5 font-medium text-foreground">
              {t(field.labelKey)}
            </label>
            {field.type === 'input' ? (
              <div data-slot="easy-search-field-control" className="relative">
                <Input
                  id={`${id}-${field.key}`}
                  aria-label={t(field.labelKey)}
                  placeholder={field.placeholder}
                  value={(values[field.key] as string) ?? ''}
                  className="[&_[data-slot=input]]:pr-8"
                  onChange={(e) => handleChange(field, e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleSearch() }}
                  onBlur={handleInputBlur}
                />
                {Boolean(values[field.key]) && (
                  <button
                    type="button"
                    aria-label={t('actions.clear')}
                    className="absolute right-1 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground/72 outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:size-5"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleInputClear(field)}
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            ) : field.type === 'dateRange' ? (
              <div data-slot="easy-search-field-control" className="easy-search-date-control" role="group" aria-labelledby={`${id}-${field.key}-label`}>
                <DateRangePicker
                  id={`${id}-${field.key}`}
                  value={values[field.key] as DateRangeValue | undefined}
                  onChange={(v) => handleChange(field, v)}
                  placeholder={field.placeholder}
                  showTime={field.showTime}
                  showTimeZone={field.showTimeZone}
                  className="min-w-0 max-w-full overflow-hidden w-full [&>span]:min-w-0 [&>span]:truncate"
                />
              </div>
            ) : field.type === 'custom' ? (
              <div data-slot="easy-search-field-control" role="group" aria-labelledby={`${id}-${field.key}-label`}>
                {field.render(
                  Object.prototype.hasOwnProperty.call(values, field.key) ? values[field.key] ?? null : field.defaultValue ?? null,
                  (v) => handleChange(field, v),
                )}
              </div>
            ) : (
              <Select
                value={(values[field.key] as string) ?? ''}
                onValueChange={(v) => handleChange(field, v ?? '')}
              >
                <SelectTrigger id={`${id}-${field.key}`} className="min-w-0 w-full" aria-label={t(field.labelKey)}>
                  <SelectValue placeholder={field.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('searchTable.all')}</SelectItem>
                  {field.options?.filter((opt) => opt.value !== '').map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        ))}

        {!actionsInFooter && actions}
      </div>}
      {renderFooter ? renderFooter({ actions: actionsInFooter ? actions : null }) : actionsInFooter && actions}
      {summary && <p id={`${id}-summary`} role="status" data-slot="easy-search-form-summary" className="text-xs leading-5 text-muted-foreground">{summary}</p>}
    </div>
  )
}
