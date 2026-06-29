import { useRef } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import {
  Field as FieldPrimitive,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../ui/field'
import {
  Combobox as ComboboxPrimitive,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
} from '../ui/combobox'
import { InputGroupAddon, InputGroupButton } from '../ui/input-group'
import { cn } from '@/shared/libs/utils'
import { FieldValues, FieldPath } from 'react-hook-form'
import { ComboboxProps } from './types'

export function Combobox<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  label,
  id,
  options,
  placeholder,
  description,
  isLoading,
  isError,
  onRetry,
  classNames,
  container,
  ...rest
}: ComboboxProps<TFieldValues, TName>) {
  const isMultiple = 'multiple' in rest && rest.multiple === true

  const name = rest.field?.name ?? id
  const invalid = rest.field ? rest.fieldState.invalid : (rest.invalid ?? false)
  const error = rest.field
    ? rest.fieldState.error
    : rest.error
      ? { message: rest.error }
      : undefined

  const chipsAnchorRef = useRef<HTMLDivElement>(null)

  // ── Multi-select mode ──────────────────────────────────────────────────────
  if (isMultiple) {
    const multiRest = rest as {
      multiple: true
      value?: string[]
      onChange?: (v: string[]) => void
      invalid?: boolean
      error?: string
    }
    const selectedValues = multiRest.value ?? []
    const selectedOptions = options.filter((o) =>
      selectedValues.includes(o.value),
    )

    const comboboxElement = (
      <ComboboxPrimitive
        name={name}
        multiple
        value={selectedOptions}
        onValueChange={(opts: typeof selectedOptions) =>
          multiRest.onChange?.(opts.map((o) => o.value))
        }
        disabled={isLoading ?? isError}
        items={options}
        itemToStringLabel={(opt) =>
          opt
            ? (opt.searchLabel ??
              (typeof opt.label === 'string' ? opt.label : opt.value))
            : ''
        }
        isItemEqualToValue={(item, val) => item.value === val.value}
      >
        <div ref={chipsAnchorRef} className="w-full">
          <ComboboxChips
            aria-invalid={invalid || undefined}
            className={cn('w-full', classNames?.inputGroup, classNames?.input)}
          >
            {isLoading ? (
              <span className="text-muted-foreground flex flex-1 items-center gap-1.5 text-sm">
                <Loader2 className="size-4 animate-spin" />
                Loading...
              </span>
            ) : isError ? (
              <span className="text-muted-foreground flex flex-1 items-center justify-between text-sm">
                Failed to load
                {onRetry && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRetry()
                    }}
                    className="hover:text-foreground flex size-6 items-center justify-center transition-colors"
                    aria-label="Retry"
                  >
                    <RefreshCw className="size-4" />
                  </button>
                )}
              </span>
            ) : (
              <>
                {selectedOptions.map((opt) => (
                  <ComboboxChip key={opt.value}>
                    {typeof opt.label === 'string' ? opt.label : opt.value}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  placeholder={
                    selectedOptions.length === 0
                      ? (placeholder ?? 'Selecione...')
                      : undefined
                  }
                />
              </>
            )}
          </ComboboxChips>
        </div>

        <ComboboxContent anchor={chipsAnchorRef} container={container}>
          <ComboboxList>
            {options.map((option) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            ))}
            <ComboboxEmpty>No results found.</ComboboxEmpty>
          </ComboboxList>
        </ComboboxContent>
      </ComboboxPrimitive>
    )

    if (!label && !description) {
      return (
        <>
          {comboboxElement}
          {invalid && (
            <FieldError
              errors={[error]}
              className={cn('text-left', classNames?.error)}
            />
          )}
        </>
      )
    }

    return (
      <FieldPrimitive data-invalid={invalid} className={classNames?.root}>
        {label && (
          <FieldLabel htmlFor={id} className={classNames?.label}>
            {label}
          </FieldLabel>
        )}
        {comboboxElement}
        {description && (
          <FieldDescription className={classNames?.description}>
            {description}
          </FieldDescription>
        )}
        {invalid && (
          <FieldError
            errors={[error]}
            className={cn('text-left', classNames?.error)}
          />
        )}
      </FieldPrimitive>
    )
  }

  // ── Single-select mode ─────────────────────────────────────────────────────
  const value = rest.field ? rest.field.value : rest.value
  const rawOnChange = rest.field ? rest.field.onChange : rest.onChange
  const handleChange = rawOnChange
    ? (v: string | null) => {
        rawOnChange(v)
      }
    : undefined

  const selectedOption = options.find((o) => o.value === (value ?? '')) ?? null

  const comboboxElement = (
    <ComboboxPrimitive
      name={name}
      value={selectedOption}
      onValueChange={(opt) => handleChange?.(opt?.value ?? null)}
      disabled={isLoading ?? isError}
      items={options}
      itemToStringLabel={(opt) =>
        opt
          ? (opt.searchLabel ??
            (typeof opt.label === 'string' ? opt.label : opt.value))
          : ''
      }
      isItemEqualToValue={(item, val) => item.value === val.value}
    >
      <ComboboxInput
        id={id}
        aria-invalid={invalid || undefined}
        disabled={isLoading ?? isError}
        placeholder={
          isLoading
            ? 'Loading...'
            : isError
              ? 'Failed to load'
              : (placeholder ?? 'Search...')
        }
        showTrigger={!isLoading && !isError}
        className={classNames?.input}
      >
        {isLoading && (
          <InputGroupAddon align="inline-start">
            <Loader2 className="size-4 animate-spin" />
          </InputGroupAddon>
        )}
        {isError && onRetry && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              variant="ghost"
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onRetry()
              }}
              aria-label="Retry"
            >
              <RefreshCw className="size-4" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </ComboboxInput>

      <ComboboxContent container={container}>
        <ComboboxList>
          {options.map((option) => (
            <ComboboxItem key={option.value} value={option}>
              {option.label}
            </ComboboxItem>
          ))}
          <ComboboxEmpty>No results found.</ComboboxEmpty>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPrimitive>
  )

  if (!label && !description) {
    return (
      <>
        {comboboxElement}
        {invalid && (
          <FieldError
            errors={[error]}
            className={cn('text-left', classNames?.error)}
          />
        )}
      </>
    )
  }

  return (
    <FieldPrimitive data-invalid={invalid} className={classNames?.root}>
      {label && (
        <FieldLabel htmlFor={id} className={classNames?.label}>
          {label}
        </FieldLabel>
      )}

      {comboboxElement}

      {description && (
        <FieldDescription className={classNames?.description}>
          {description}
        </FieldDescription>
      )}

      {invalid && (
        <FieldError
          errors={[error]}
          className={cn('text-left', classNames?.error)}
        />
      )}
    </FieldPrimitive>
  )
}
