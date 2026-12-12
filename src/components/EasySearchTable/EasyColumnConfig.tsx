import { Settings2 } from 'lucide-react'
import { useEasyT } from '@/i18n'
import { Button } from '@/components/ui/button'
import { lazyPanel } from '@/components/ui/lazy-panel'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipTrigger, TooltipPopup } from '@/components/ui/tooltip'
import type { SortableColumnsProps } from './SortableColumns'
import type { ColumnDef } from './types'

const SortableColumns = lazyPanel<SortableColumnsProps>(
  async () => (await import('./SortableColumns')).SortableColumns,
  'grid min-h-24 place-items-center',
)

type EasyColumnConfigProps<T> = Omit<SortableColumnsProps, 'columns' | 'allKeys'> & {
  columns: ColumnDef<T>[]
  onReset: () => void
}

export function EasyColumnConfig<T>(props: EasyColumnConfigProps<T>) {
  const t = useEasyT()
  return (
    <Tooltip>
      <Popover>
        <TooltipTrigger render={<span className="inline-flex" />}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" aria-label={t('searchTable.columnConfig')}>
              <Settings2 className="size-4" />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipPopup>{t('searchTable.columnConfig')}</TooltipPopup>
        <PopoverContent align="end" className="w-64">
          <ColumnConfigContent {...props} />
        </PopoverContent>
      </Popover>
    </Tooltip>
  )
}

function ColumnConfigContent<T>({
  columns,
  visibleKeys,
  onChange,
  onOrderChange,
  onReset,
}: EasyColumnConfigProps<T>) {
  const t = useEasyT()
  const allKeys = columns.map((c) => c.key)
  const selectedKeys = new Set(visibleKeys)
  const allSelected = allKeys.every((key) => selectedKeys.has(key))

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange(allKeys)}
          disabled={allSelected}
        >
          {t('actions.selectAll')}
        </Button>
        <Button variant="ghost" size="sm" onClick={onReset}>
          {t('actions.reset')}
        </Button>
      </div>
      <SortableColumns
        columns={columns}
        allKeys={allKeys}
        visibleKeys={visibleKeys}
        onChange={onChange}
        onOrderChange={onOrderChange}
      />
    </div>
  )
}
