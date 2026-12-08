import { useEffect, useRef, useState } from 'react'
import type { FormEvent, HTMLInputTypeAttribute, KeyboardEvent, ReactNode } from 'react'
import './SaleReturnPage.css'

function getToday() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

interface ReturnItem {
  id: number
  product: string
  billQty: number
  balanceQty: number
  returnQty: number
  rate: number
  amount: number
}

interface ReturnFieldProps {
  label: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  options?: string[]
  value?: string
  defaultValue?: string
  required?: boolean
  disabled?: boolean
  onChange?: (value: string) => void
}

interface ReturnSearchableSelectProps {
  id: string
  label: string
  options: string[]
  value?: string
  defaultValue?: string
  placeholder?: string
  required: boolean
  disabled: boolean
  onChange?: (value: string) => void
}

function ReturnSearchableSelect({
  id,
  label,
  options,
  value,
  defaultValue,
  placeholder,
  required,
  disabled,
  onChange,
}: ReturnSearchableSelectProps) {
  const [selectedValue, setSelectedValue] = useState(value ?? defaultValue ?? '')
  const [query, setQuery] = useState(value ?? defaultValue ?? '')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = `${id}-options`
  const currentValue = value ?? selectedValue
  const filteredOptions = options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  const selectOption = (option: string) => {
    setQuery(option)
    setIsOpen(false)
    setSelectedValue(option)
    inputRef.current?.setCustomValidity('')
    onChange?.(option)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.min(index + 1, Math.max(filteredOptions.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && isOpen) {
      event.preventDefault()
      const option = filteredOptions[activeIndex]
      if (option) selectOption(option)
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setQuery(currentValue)
      event.currentTarget.setCustomValidity('')
    }
  }

  return (
    <div className="sale-return-searchable-select" ref={containerRef}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={isOpen && filteredOptions[activeIndex] ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        required={required}
        disabled={disabled}
        value={isOpen ? query : currentValue}
        placeholder={placeholder ?? `Select ${label.toLowerCase()}`}
        onFocus={() => {
          setQuery(currentValue)
          setActiveIndex(0)
          setIsOpen(true)
        }}
        onBlur={(event) => {
          setIsOpen(false)
          setQuery(currentValue)
          event.currentTarget.setCustomValidity('')
        }}
        onChange={(event) => {
          const nextQuery = event.currentTarget.value
          const match = options.find((option) => option.toLowerCase() === nextQuery.trim().toLowerCase())
          setQuery(nextQuery)
          setActiveIndex(0)
          setIsOpen(true)
          event.currentTarget.setCustomValidity(match || !nextQuery ? '' : `Choose a valid ${label.toLowerCase()}.`)
          if (match) {
            selectOption(match)
          } else {
            setSelectedValue('')
            if (currentValue) onChange?.('')
          }
        }}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="sale-return-searchable-select-toggle"
        tabIndex={-1}
        aria-label={`Show ${label} options`}
        aria-expanded={isOpen}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false)
            setQuery(currentValue)
          } else {
            inputRef.current?.focus()
            setQuery('')
            setActiveIndex(0)
            setIsOpen(true)
          }
        }}
      >
        <span aria-hidden="true" />
      </button>
      {isOpen && !disabled && (
        <ul id={listId} className="sale-return-searchable-options" role="listbox" aria-label={`${label} options`}>
          {filteredOptions.length ? filteredOptions.map((option, index) => (
            <li
              id={`${listId}-${index}`}
              key={option}
              role="option"
              aria-selected={option === currentValue}
              className={index === activeIndex ? 'is-active' : ''}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => selectOption(option)}
            >
              {option}
            </li>
          )) : (
            <li className="sale-return-no-options" role="presentation">No matching options</li>
          )}
        </ul>
      )}
    </div>
  )
}

function ReturnField({
  label,
  type = 'text',
  placeholder,
  options,
  value,
  defaultValue,
  required = false,
  disabled = false,
  onChange,
}: ReturnFieldProps) {
  const id = `sale-return-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <div className="sale-return-field">
      <label htmlFor={id}>
        <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      </label>
      {options ? (
        <ReturnSearchableSelect
          id={id}
          label={label}
          options={options}
          value={value}
          defaultValue={value === undefined ? defaultValue ?? '' : undefined}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          onChange={onChange}
        />
      ) : (
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          required={required}
          disabled={disabled}
          step={type === 'number' ? 'any' : undefined}
          onChange={(event) => onChange?.(event.currentTarget.value)}
        />
      )}
    </div>
  )
}

function ReturnSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sale-return-section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

const PRODUCT_RATES: Record<string, number> = {
  'Cotton shirt': 1200,
  'Classic jeans': 1800,
  'Canvas bag': 850,
}

const SALE_RETURN_BROWSE_COLUMNS = [
  { id: 'action', header: 'Action' },
  { id: 'docNoDate', header: <>Doc No<br />Date</> },
  { id: 'gstType', header: 'GST Type' },
  { id: 'customer', header: 'Customer' },
  { id: 'amount', header: 'Amount' },
  { id: 'taxableAmount', header: 'Taxable Amt.' },
  { id: 'igstAmount', header: 'IGST Amt.' },
  { id: 'cgstAmount', header: 'CGST Amt.' },
  { id: 'sgstAmount', header: 'SGST Amt.' },
  { id: 'netAmount', header: 'Net Amt.' },
] as const

function SaleReturnBrowse() {
  const [fromDate, setFromDate] = useState(getToday)
  const [toDate, setToDate] = useState(getToday)
  const [customer, setCustomer] = useState('')
  const [tableSearch, setTableSearch] = useState('')

  return (
    <section className="sale-return-browse" aria-label="Browse sale returns">
      <form className="sale-return-browse-filters" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="sale-return-date-range">
          <legend>Date Range <b aria-hidden="true">*</b></legend>
          <div>
            <label>
              <span className="sale-return-visually-hidden">From date</span>
              <input aria-label="From date" type="date" value={fromDate} onChange={(event) => setFromDate(event.currentTarget.value)} />
            </label>
            <span aria-hidden="true">-</span>
            <label>
              <span className="sale-return-visually-hidden">To date</span>
              <input aria-label="To date" type="date" value={toDate} onChange={(event) => setToDate(event.currentTarget.value)} />
            </label>
          </div>
        </fieldset>
        <div className="sale-return-filter-field">
          <div className="sale-return-filter-field-heading">
            <span>Customer</span>
          </div>
          <ReturnSearchableSelect
            id="sale-return-browse-customer"
            label="Customer"
            options={['Ava Johnson', 'Mia Davis', 'Noah Williams']}
            value={customer}
            onChange={setCustomer}
            required={false}
            disabled={false}
          />
        </div>
        <button type="submit" className="sale-return-browse-search">
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m12.5 12.5 4 4" />
          </svg>
          Search
        </button>
      </form>

      <div className="sale-return-browse-toolbar">
        <label className="sale-return-table-search">
          <span className="sale-return-visually-hidden">Search returns</span>
          <input type="search" value={tableSearch} onChange={(event) => setTableSearch(event.currentTarget.value)} placeholder="Search" />
        </label>
      </div>

      <div className="sale-return-table-wrap">
        <table className="sale-return-table sale-return-browse-table">
          <thead>
            <tr>
              {SALE_RETURN_BROWSE_COLUMNS.map((column) => (
                <th scope="col" key={column.id}>{column.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="sale-return-empty-row" colSpan={SALE_RETURN_BROWSE_COLUMNS.length}>No Data found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

function SaleReturnPage() {
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse')
  const [againstBilled, setAgainstBilled] = useState(true)
  const [product, setProduct] = useState('')
  const [returnQty, setReturnQty] = useState('')
  const [rate, setRate] = useState('')
  const [items, setItems] = useState<ReturnItem[]>([])
  const [message, setMessage] = useState('')
  const [nextItemId, setNextItemId] = useState(1)

  const amount = items.reduce((total, item) => total + item.amount, 0)
  const roundedOff = Math.round(amount) - amount
  const netAmount = amount + roundedOff

  const handleAddItem = () => {
    const quantity = Number(returnQty)
    const itemRate = Number(rate)
    const ratePattern = /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/

    if (!product) {
      setMessage('Select a product or service before adding the return.')
      return
    }
    if (!returnQty || !Number.isInteger(quantity) || quantity <= 0) {
      setMessage('Enter a whole return quantity greater than zero.')
      return
    }
    if (!rate || !Number.isFinite(itemRate) || itemRate < 0 || !ratePattern.test(rate)) {
      setMessage('Enter a valid rate with up to 2 decimal places.')
      return
    }

    const previousReturns = items
      .filter((item) => item.product === product)
      .reduce((total, item) => total + item.returnQty, 0)
    const balanceQty = Math.max(0, 10 - previousReturns)
    if (quantity > balanceQty) {
      setMessage(`Return quantity cannot exceed the remaining bill quantity (${balanceQty}).`)
      return
    }

    setItems((currentItems) => [...currentItems, {
      id: nextItemId,
      product,
      billQty: 10,
      balanceQty,
      returnQty: quantity,
      rate: itemRate,
      amount: Math.round((quantity * itemRate + Number.EPSILON) * 100) / 100,
    }])
    setNextItemId((id) => id + 1)
    setProduct('')
    setReturnQty('')
    setRate('')
    setMessage('')
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!items.length) {
      setMessage('Add at least one product before saving the return.')
      return
    }
    setMessage('Return details are ready. Connect the sales API to save this return.')
  }

  return (
    <div className="sale-return-page">
      <div className="sale-return-tabs" role="tablist" aria-label="Sale return views">
        {([
          ['browse', 'Browse'],
          ['create', 'Create'],
        ] as const).map(([tab, label]) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={activeTab === tab ? 'is-active' : ''}
            key={tab}
            onClick={() => setActiveTab(tab)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'browse' ? (
        <SaleReturnBrowse />
      ) : (
        <form className="sale-return-form" onSubmit={handleSave} role="tabpanel">
          <div className="sale-return-primary-grid">
            <ReturnField label="Return Date" type="date" defaultValue={getToday()} required />
            <ReturnField label="Customer" options={['Ava Johnson', 'Mia Davis', 'Noah Williams']} required />
            <label className="sale-return-checkbox">
              <input type="checkbox" checked={againstBilled} onChange={(event) => setAgainstBilled(event.currentTarget.checked)} />
              <span>Agst. Billed</span>
            </label>
            <ReturnField label="Bill No." options={['SB-2491', 'SB-2478', 'SB-2462']} disabled={!againstBilled} required={againstBilled} />
            <ReturnField label="Return Type" options={['With Stock', 'Without Stock']} defaultValue="With Stock" required />
            <ReturnField label="GST Type" options={['All', 'GST', 'Non-GST']} defaultValue="All" />
          </div>

          <ReturnSection title="Return details">
            <div className="sale-return-address-grid">
              <ReturnField label="Return Address" placeholder="Select return address" options={['Main store', 'Billing address']} required />
              <ReturnField label="Return Details" placeholder="Return address details" required />
              <ReturnField label="Remarks" placeholder="Remarks" />
            </div>
          </ReturnSection>

          <ReturnSection title="Return items">
            <div className="sale-return-item-entry">
              <ReturnField
                label="Product"
                options={Object.keys(PRODUCT_RATES)}
                value={product}
                onChange={(value) => {
                  setProduct(value)
                  setRate(value ? String(PRODUCT_RATES[value]) : '')
                }}
              />
              <ReturnField label="Return Qty" type="number" placeholder="0" value={returnQty} onChange={setReturnQty} />
              <ReturnField label="Rate" type="number" placeholder="0.00" value={rate} onChange={setRate} />
              <button type="button" className="sale-return-add-button" onClick={handleAddItem}>Add item</button>
            </div>
            <div className="sale-return-table-wrap">
              <table className="sale-return-table sale-return-items-table">
                <thead>
                  <tr>
                    {['Sl No', 'Product', 'Bill Qty', 'Bill All Qty', 'Balance Qty', 'Balance All Qty', 'Return Qty', 'Return All Qty', 'Rate', 'Taxable Amt.', 'CESS Amt.', 'CGST Amt.', 'SGST Amt.', 'IGST Amt.', 'Gross Amt.', 'Net Amt.'].map((column) => <th key={column}>{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {items.length ? items.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>{item.product}</td>
                      <td>{item.billQty}</td>
                      <td>0</td>
                      <td>{item.balanceQty}</td>
                      <td>0</td>
                      <td>{item.returnQty}</td>
                      <td>0</td>
                      <td>{formatCurrency(item.rate)}</td>
                      <td>{formatCurrency(item.amount)}</td>
                      <td>{formatCurrency(0)}</td>
                      <td>{formatCurrency(0)}</td>
                      <td>{formatCurrency(0)}</td>
                      <td>{formatCurrency(0)}</td>
                      <td>{formatCurrency(item.amount)}</td>
                      <td>{formatCurrency(item.amount)}</td>
                    </tr>
                  )) : (
                    <tr><td className="sale-return-empty-row" colSpan={16}>No return items added.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </ReturnSection>

          <div className="sale-return-totals" aria-label="Return totals">
            {[
              ['A) Amount', formatCurrency(amount)],
              ['B) Taxable Amount', formatCurrency(amount)],
              ['C) CGST Amount', formatCurrency(0)],
              ['D) SGST Amount', formatCurrency(0)],
              ['E) IGST Amount', formatCurrency(0)],
              ['F) Total Amount (B+C+D+E)', formatCurrency(amount)],
              ['G) Gross Amount', formatCurrency(amount)],
              ['H) Rounded Off (-/+)', formatCurrency(roundedOff)],
              ['I) Net Amount', formatCurrency(netAmount)],
            ].map(([label, total]) => (
              <div className="sale-return-total-line" key={label}>
                <span>{label}</span>
                <strong>{total}</strong>
              </div>
            ))}
          </div>

          <footer className="sale-return-footer">
            {message && <p role="status">{message}</p>}
            <button type="submit" className="sale-return-save-button">Save</button>
          </footer>
        </form>
      )}
    </div>
  )
}

export default SaleReturnPage
