import { useId } from 'react'
import { GripVertical } from 'lucide-react'
import { useEasyT } from '@/i18n'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CheckboxGroupItem } from '@/components/ui/checkbox-group'
import type { ColumnDef } from './types'

export type SortableColumnsProps = {
  columns: Pick<ColumnDef<unknown>, 'key' | 'headerKey'>[]
  allKeys: string[]
  visibleKeys: string[]
  onChange: (keys: string[]) => void
  onOrderChange: (keys: string[]) => void
}

type SortableItemProps = {
  id: string
  label: string
  configId: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

function SortableItem({
  id,
  label,
  configId,
  checked,
  onCheckedChange,
}: SortableItemProps) {
  const t = useEasyT()
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition && `${transition}, background-color var(--easy-motion-hover-duration) var(--easy-motion-hover-ease)`,
    opacity: isDragging ? 0.4 : undefined,
    zIndex: isDragging ? 10 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="easy-interactive relative flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
    >
      <span
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={t('searchTable.moveColumn', { name: label })}
        className="flex size-5 shrink-0 cursor-grab items-center justify-center rounded-sm text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </span>
      <CheckboxGroupItem
        id={`${configId}-${id}`}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v === true)}
      />
      <label
        htmlFor={`${configId}-${id}`}
        className="min-w-0 flex-1 cursor-pointer truncate"
      >
        {label}
      </label>
    </div>
  )
}

export function SortableColumns({
  columns,
  allKeys,
  visibleKeys,
  onChange,
  onOrderChange,
}: SortableColumnsProps) {
  const t = useEasyT()
  const configId = useId()
  const selectedKeys = new Set(visibleKeys)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = allKeys.indexOf(String(active.id))
    const newIndex = allKeys.indexOf(String(over.id))
    if (oldIndex < 0 || newIndex < 0) return
    onOrderChange(arrayMove(allKeys, oldIndex, newIndex))
  }

  function handleToggle(key: string, checked: boolean) {
    if (checked) {
      onChange([...visibleKeys, key])
    } else {
      onChange(visibleKeys.filter((k) => k !== key))
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={allKeys}
        strategy={verticalListSortingStrategy}
      >
        <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
          {columns.map((col) => (
            <SortableItem
              key={col.key}
              id={col.key}
              label={t(col.headerKey)}
              configId={configId}
              checked={selectedKeys.has(col.key)}
              onCheckedChange={(checked) =>
                handleToggle(col.key, checked)
              }
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
