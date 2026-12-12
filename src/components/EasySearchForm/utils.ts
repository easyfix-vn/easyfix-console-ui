import type { SearchFieldDef, SearchFormValues } from './types'

export const EASY_SEARCH_FORM_DEFAULT_COLLAPSE_THRESHOLD = 5
export const EASY_SEARCH_FORM_COLLAPSED_FIELDS = EASY_SEARCH_FORM_DEFAULT_COLLAPSE_THRESHOLD

export function getSearchFieldColumnSpan(field: SearchFieldDef, columns: number) {
  const span = field.colSpan ?? 1
  return Number.isFinite(span) ? Math.min(columns, Math.max(1, Math.floor(span))) : 1
}

export function getSearchFieldDefaultValues(
  fields: SearchFieldDef[],
  defaultValues?: SearchFormValues,
): SearchFormValues {
  return { ...Object.fromEntries(
    fields.flatMap((field) => {
      if (field.defaultValue !== undefined) {
        return [[field.key, field.defaultValue]]
      }

      // Custom controlled components such as Base UI NumberField use null as
      // their empty value. Supplying it from the first render avoids switching
      // from uncontrolled to controlled after the first change.
      return field.type === 'custom' ? [[field.key, null]] : []
    }),
  ), ...defaultValues }
}

export function areSearchValuesEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true

  if (left instanceof Date && right instanceof Date) {
    return left.getTime() === right.getTime()
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length &&
      left.every((value, index) => areSearchValuesEqual(value, right[index]))
  }

  if (
    left !== null &&
    right !== null &&
    typeof left === 'object' &&
    typeof right === 'object'
  ) {
    const leftRecord = left as Record<string, unknown>
    const rightRecord = right as Record<string, unknown>
    const leftKeys = Object.keys(leftRecord).filter(
      (key) => leftRecord[key] !== undefined,
    )
    const rightKeys = Object.keys(rightRecord).filter(
      (key) => rightRecord[key] !== undefined,
    )

    return leftKeys.length === rightKeys.length &&
      leftKeys.every(
        (key) =>
          Object.prototype.hasOwnProperty.call(rightRecord, key) &&
          areSearchValuesEqual(leftRecord[key], rightRecord[key]),
      )
  }

  return false
}

export function hasSearchFieldValue(value: unknown): boolean {
  if (value == null) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (Array.isArray(value)) return value.length > 0
  if (value instanceof Date) return !Number.isNaN(value.getTime())
  if (typeof value === 'object') return Object.values(value).some((item) => item != null && item !== '')
  return true
}
