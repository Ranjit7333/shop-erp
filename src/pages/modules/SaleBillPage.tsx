import { useEffect, useRef, useState } from 'react'
import type { FormEvent, HTMLInputTypeAttribute, KeyboardEvent, ReactNode } from 'react'
import './SaleBillPage.css'

function getCurrentDateInputValue() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function roundCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function hasInvalidPrecision(value: string, decimalPlaces: number) {
  const match = /^(?:\d+(?:\.(\d*))?|\.(\d+))$/.exec(value)
  if (!match) return true

  const fraction = match[1] ?? match[2] ?? ''
  return decimalPlaces === 0 ? value.includes('.') : fraction.length > decimalPlaces
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

interface SaleBillItem {
  id: number
  product: string
  batch: string
  quantity: number
  rate: number
  amount: number
  discountAmount: number
  taxableAmount: number
  cgst: number
  sgst: number
  igst: number
  totalAmount: number
}

interface SaleBillPendingItem {
  product: string
  quantity: number
  rate: number
  amount: number
  discountAmount: number
  taxableAmount: number
}

const PRODUCT_BATCHES: Record<string, string[]> = {
  'Cotton shirt': ['CS-BATCH-001', 'CS-BATCH-002'],
  'Classic jeans': ['CJ-BATCH-001', 'CJ-BATCH-002'],
  'Canvas bag': ['CB-BATCH-001', 'CB-BATCH-002'],
}

interface SaleBillSearchableSelectProps {
  id: string
  label: string
  value: string
  options: string[]
  placeholder?: string
  required?: boolean
  onChange: (value: string) => void
}

function SaleBillSearchableSelect({
  id,
  label,
  value,
  options,
  placeholder,
  required = false,
  onChange,
}: SaleBillSearchableSelectProps) {
  const [query, setQuery] = useState(value)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = `${id}-options`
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
    inputRef.current?.setCustomValidity('')
    onChange(option)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!isOpen) {
        setActiveIndex(0)
        setIsOpen(true)
      } else {
        setActiveIndex((index) => Math.min(index + 1, filteredOptions.length - 1))
      }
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
      setQuery(value)
      event.currentTarget.setCustomValidity('')
    }
  }

  return (
    <div className="sale-bill-searchable-select" ref={containerRef}>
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
        value={isOpen ? query : value}
        placeholder={placeholder}
        onFocus={() => {
          setQuery(value)
          setActiveIndex(0)
          setIsOpen(true)
        }}
        onBlur={(event) => {
          setIsOpen(false)
          setQuery(value)
          event.currentTarget.setCustomValidity('')
        }}
        onChange={(event) => {
          const nextQuery = event.currentTarget.value
          const match = options.find((option) => option.toLowerCase() === nextQuery.trim().toLowerCase())
          setQuery(nextQuery)
          setActiveIndex(0)
          setIsOpen(true)
          event.currentTarget.setCustomValidity(match || !nextQuery ? '' : `Choose a valid ${label.toLowerCase()}.`)
          if (match) selectOption(match)
          else if (value) onChange('')
        }}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="sale-bill-searchable-select-toggle"
        tabIndex={-1}
        aria-label={`Show ${label} options`}
        aria-expanded={isOpen}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          setQuery('')
          setActiveIndex(0)
          setIsOpen((open) => !open)
        }}
      >
        <span aria-hidden="true" />
      </button>
      {isOpen && (
        <ul id={listId} className="sale-bill-searchable-options" role="listbox" aria-label={`${label} options`}>
          {filteredOptions.length ? filteredOptions.map((option, index) => (
            <li
              id={`${listId}-${index}`}
              key={option}
              role="option"
              aria-selected={option === value}
              className={index === activeIndex ? 'is-active' : ''}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => selectOption(option)}
            >
              {option}
            </li>
          )) : (
            <li className="sale-bill-no-options" role="presentation">No matching options</li>
          )}
        </ul>
      )}
    </div>
  )
}

interface SaleBillFieldProps {
  label: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  options?: string[]
  required?: boolean
  defaultValue?: string
  readOnly?: boolean
  value?: string
  decimalPlaces?: number
  onValueChange?: (value: string) => void
}

function SaleBillField({
  label,
  type = 'text',
  placeholder,
  options,
  required = false,
  defaultValue,
  readOnly = false,
  value,
  decimalPlaces,
  onValueChange,
}: SaleBillFieldProps) {
  const fieldId = `sale-bill-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  const [selectedValue, setSelectedValue] = useState(defaultValue ?? '')
  const [fieldValue, setFieldValue] = useState(defaultValue ?? '')

  return (
    <div className="sale-bill-field">
      <label htmlFor={fieldId}>
        <span>{label}{required && <b aria-hidden="true"> *</b>}</span>
      </label>
      {options ? (
        <SaleBillSearchableSelect
          id={fieldId}
          label={label}
          value={value ?? selectedValue}
          options={options}
          placeholder={placeholder ?? `Search ${label.toLowerCase()}`}
          required={required}
          onChange={(value) => {
            setSelectedValue(value)
            onValueChange?.(value)
          }}
        />
      ) : (
        <input
          id={fieldId}
          type={type}
          placeholder={placeholder}
          required={required}
          readOnly={readOnly}
          step={decimalPlaces === undefined ? (type === 'number' ? 'any' : undefined) : decimalPlaces === 0 ? '1' : '0.01'}
          value={value ?? fieldValue}
          onChange={(event) => {
            setFieldValue(event.currentTarget.value)
            onValueChange?.(event.currentTarget.value)
          }}
          onBlur={(event) => {
            const inputValue = event.currentTarget.value
            if (decimalPlaces === undefined || !inputValue || hasInvalidPrecision(inputValue, decimalPlaces)) return

            const formattedValue = Number(inputValue).toFixed(decimalPlaces)
            setFieldValue(formattedValue)
            onValueChange?.(formattedValue)
          }}
        />
      )}
    </div>
  )
}

function SaleBillSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sale-bill-section">
      <h2 className="sale-bill-section-title">{title}</h2>
      {children}
    </section>
  )
}

function SaleBillBatchDialog({
  product,
  quantity,
  batches,
  selectedBatch,
  onSelect,
  onCancel,
  onConfirm,
}: {
  product: string
  quantity: number
  batches: string[]
  selectedBatch: string
  onSelect: (batch: string) => void
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <div
      className="sale-bill-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <section
        className="sale-bill-batch-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sale-bill-batch-dialog-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onCancel()
        }}
      >
        <header className="sale-bill-batch-dialog-header">
          <div>
            <h2 id="sale-bill-batch-dialog-title">Select product batch</h2>
            <p>{product} · Quantity: {quantity}</p>
          </div>
          <button type="button" className="sale-bill-dialog-close" aria-label="Close batch selection" onClick={onCancel}>×</button>
        </header>

        <fieldset className="sale-bill-batch-list">
          <legend>Available batches</legend>
          {batches.map((batch, index) => (
            <label className={selectedBatch === batch ? 'is-selected' : ''} key={batch}>
              <input
                type="radio"
                name="sale-bill-batch"
                value={batch}
                checked={selectedBatch === batch}
                autoFocus={index === 0}
                onChange={() => onSelect(batch)}
              />
              <span>{batch}</span>
            </label>
          ))}
        </fieldset>

        <footer className="sale-bill-batch-dialog-footer">
          <button type="button" className="sale-bill-dialog-cancel" onClick={onCancel}>Cancel</button>
          <button type="button" className="sale-bill-dialog-confirm" disabled={!selectedBatch} onClick={onConfirm}>Add to Bill</button>
        </footer>
      </section>
    </div>
  )
}

function SaleBillBrowse() {
  const [fromDate, setFromDate] = useState(getCurrentDateInputValue)
  const [toDate, setToDate] = useState(getCurrentDateInputValue)
  const [customer, setCustomer] = useState('')
  const [searchText, setSearchText] = useState('')
  const [browseMessage, setBrowseMessage] = useState('')
  const [pageSize, setPageSize] = useState('100')

  const clearFilters = () => {
    const today = getCurrentDateInputValue()
    setFromDate(today)
    setToDate(today)
    setCustomer('')
    setSearchText('')
    setBrowseMessage('')
  }

  return (
    <section className="sale-bill-browse" aria-label="Browse sales bills">
      <form
        className="sale-bill-browse-filters"
        onSubmit={(event) => {
          event.preventDefault()
          setBrowseMessage('Browsing saved bills will be available when the sales API is connected.')
        }}
      >
        <fieldset className="sale-bill-date-range">
          <legend>Date Range</legend>
          <div>
            <label>
              <span className="sale-bill-visually-hidden">From date</span>
              <input aria-label="From date" type="date" value={fromDate} onChange={(event) => setFromDate(event.currentTarget.value)} />
            </label>
            <span aria-hidden="true">–</span>
            <label>
              <span className="sale-bill-visually-hidden">To date</span>
              <input aria-label="To date" type="date" value={toDate} onChange={(event) => setToDate(event.currentTarget.value)} />
            </label>
          </div>
        </fieldset>
        <div className="sale-bill-browse-customer">
          <span>Customer</span>
          <SaleBillSearchableSelect
            id="sale-bill-browse-customer"
            label="Customer"
            value={customer}
            options={['Olivia Martin', 'Noah Williams', 'Ava Johnson']}
            placeholder="All customers"
            onChange={setCustomer}
          />
        </div>
        <button type="submit" className="sale-bill-browse-search">Search</button>
      </form>

      <div className="sale-bill-browse-toolbar">
        <button type="button" className="sale-bill-clear-button" onClick={clearFilters}>Clear</button>
        <label className="sale-bill-table-search">
          <span>Search table</span>
          <input value={searchText} onChange={(event) => setSearchText(event.currentTarget.value)} placeholder="Search" />
        </label>
      </div>

      <div className="sale-bill-table-wrap sale-bill-browse-table-wrap">
        <table className="sale-bill-table sale-bill-browse-table">
          <thead>
            <tr>
              {['Action', 'Doc No', 'Date', 'Type', 'Customer', 'Amount', 'Discount Amt.', 'Taxable Amt.', 'IGST Amt.', 'CGST Amt.', 'SGST Amt.', 'Bill Amt.'].map((column) => (
                <th scope="col" key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={12} className="sale-bill-empty-row">No saved bills found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer className="sale-bill-browse-footer">
        <span>{browseMessage || 'Saved bill browsing is not connected to the sales API yet.'}</span>
        <div className="sale-bill-pagination" aria-label="Table pagination">
          <span>Showing 0 to 0 of 0 entries</span>
          <button type="button" disabled aria-label="Previous page">‹</button>
          <button type="button" disabled aria-label="Next page">›</button>
          <SaleBillSearchableSelect
            id="sale-bill-page-size"
            label="Rows per page"
            value={pageSize}
            options={['25', '50', '100']}
            onChange={setPageSize}
          />
        </div>
      </footer>
    </section>
  )
}

function SaleBillPage() {
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse')
  const [saveMessage, setSaveMessage] = useState('')
  const [discountType, setDiscountType] = useState('')
  const [product, setProduct] = useState('')
  const [quantity, setQuantity] = useState('')
  const [rate, setRate] = useState('')
  const [discountValue, setDiscountValue] = useState('')
  const [billItems, setBillItems] = useState<SaleBillItem[]>([])
  const [pendingItem, setPendingItem] = useState<SaleBillPendingItem | null>(null)
  const [selectedBatch, setSelectedBatch] = useState('')
  const nextItemId = useRef(0)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!billItems.length) {
      setSaveMessage('Add at least one product before saving the bill.')
      return
    }
    setSaveMessage('Saving is not connected yet. Connect the sales API to save this bill.')
  }

  const handleAddItem = () => {
    const parsedQuantity = Number(quantity)
    const parsedRate = Number(rate)
    const parsedDiscount = Number(discountValue)

    if (!product) {
      setSaveMessage('Select a product before adding the item.')
      return
    }
    if (!quantity || !Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setSaveMessage('Enter a quantity greater than zero.')
      return
    }
    if (!Number.isInteger(parsedQuantity) || hasInvalidPrecision(quantity, 0)) {
      setSaveMessage('Quantity must be a whole number.')
      return
    }
    if (rate === '' || !Number.isFinite(parsedRate) || parsedRate < 0) {
      setSaveMessage('Enter a valid rate.')
      return
    }
    if (hasInvalidPrecision(rate, 2)) {
      setSaveMessage('Rate can have up to 2 decimal places.')
      return
    }

    const amount = roundCurrency(parsedQuantity * parsedRate)
    let discountAmount = 0

    if (discountType) {
      if (discountValue === '' || !Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
        setSaveMessage('Enter a valid discount value.')
        return
      }
      if (hasInvalidPrecision(discountValue, 2)) {
        setSaveMessage('Discount can have up to 2 decimal places.')
        return
      }
      if (discountType === '%' && parsedDiscount > 100) {
        setSaveMessage('Discount percentage cannot exceed 100%.')
        return
      }
      discountAmount = roundCurrency(discountType === '%' ? amount * parsedDiscount / 100 : parsedDiscount)
      if (discountAmount > amount) {
        setSaveMessage('Discount cannot exceed the item amount.')
        return
      }
    }

    const taxableAmount = roundCurrency(amount - discountAmount)
    setPendingItem({
      product,
      quantity: parsedQuantity,
      rate: parsedRate,
      amount,
      discountAmount,
      taxableAmount,
    })
    setSelectedBatch('')
    setSaveMessage('')
  }

  const handleConfirmBatch = () => {
    if (!pendingItem || !selectedBatch) return

    const item: SaleBillItem = {
      id: nextItemId.current++,
      ...pendingItem,
      batch: selectedBatch,
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalAmount: pendingItem.taxableAmount,
    }

    setBillItems((items) => [...items, item])
    setPendingItem(null)
    setSelectedBatch('')
    setProduct('')
    setQuantity('')
    setRate('')
    setDiscountType('')
    setDiscountValue('')
    setSaveMessage('')
  }

  const handleCancelBatch = () => {
    setPendingItem(null)
    setSelectedBatch('')
  }

  const itemTotals = billItems.reduce((totals, item) => ({
    amount: totals.amount + item.amount,
    discountAmount: totals.discountAmount + item.discountAmount,
    taxableAmount: totals.taxableAmount + item.taxableAmount,
    cgst: totals.cgst + item.cgst,
    sgst: totals.sgst + item.sgst,
    igst: totals.igst + item.igst,
    totalAmount: totals.totalAmount + item.totalAmount,
  }), {
    amount: 0,
    discountAmount: 0,
    taxableAmount: 0,
    cgst: 0,
    sgst: 0,
    igst: 0,
    totalAmount: 0,
  })

  return (
    <div className="sale-bill-page">
      <div className="sale-bill-tabs" role="tablist" aria-label="Sale bill views">
        <button
          type="button"
          id="sale-bill-browse-tab"
          role="tab"
          aria-selected={activeTab === 'browse'}
          aria-controls="sale-bill-tab-panel"
          className={activeTab === 'browse' ? 'is-active' : ''}
          onClick={() => setActiveTab('browse')}
        >
          Browse
        </button>
        <button
          type="button"
          id="sale-bill-create-tab"
          role="tab"
          aria-selected={activeTab === 'create'}
          aria-controls="sale-bill-tab-panel"
          className={activeTab === 'create' ? 'is-active' : ''}
          onClick={() => setActiveTab('create')}
        >
          Create
        </button>
      </div>

      <div
        id="sale-bill-tab-panel"
        className="sale-bill-tab-panel"
        role="tabpanel"
        aria-labelledby={activeTab === 'browse' ? 'sale-bill-browse-tab' : 'sale-bill-create-tab'}
      >
        {activeTab === 'browse' ? (
          <SaleBillBrowse />
        ) : (
          <form className="sale-bill-form" onSubmit={handleSubmit}>
            <div className="sale-bill-primary-grid">
              <SaleBillField label="Bill Date" type="date" defaultValue={getCurrentDateInputValue()} required />
              <SaleBillField label="Bill No" placeholder="Auto-generated" readOnly />
              <SaleBillField label="Customer" placeholder="Select customer" options={['Olivia Martin', 'Noah Williams', 'Ava Johnson']} required />
              <SaleBillField label="Bill Type" placeholder="Select bill type" options={['Taxable', 'Non-Taxable']} required />
              <SaleBillField label="Bill Mode" placeholder="Select bill mode" options={['Cash', 'UPI', 'Card']} required />
            </div>

            <SaleBillSection title="Billing details">
              <div className="sale-bill-address-grid">
                <SaleBillField label="Billing Details" placeholder="Billing address details" />
                <SaleBillField label="Remarks" placeholder="Enter remarks" />
              </div>
            </SaleBillSection>

            <SaleBillSection title="Product details">
              <div className="sale-bill-product-fields">
                <SaleBillField
                  label="Product"
                  placeholder="Select product"
                  options={['Cotton shirt', 'Classic jeans', 'Canvas bag']}
                  value={product}
                  onValueChange={setProduct}
                />
                <SaleBillField label="Qty" type="number" placeholder="0" decimalPlaces={0} value={quantity} onValueChange={setQuantity} />
                <SaleBillField label="Rate" type="number" placeholder="0.00" decimalPlaces={2} value={rate} onValueChange={setRate} />
                <SaleBillField
                  label="Discount Type"
                  placeholder="Select discount type"
                  options={['Amount', '%']}
                  value={discountType}
                  onValueChange={(value) => {
                    setDiscountType(value)
                    setDiscountValue('')
                  }}
                />
                {discountType && (
                  <SaleBillField
                    key={`discount-${discountType}`}
                    label={discountType === '%' ? 'Discount (%)' : 'Discount Amount'}
                    type="number"
                    placeholder="0.00"
                    decimalPlaces={2}
                    value={discountValue}
                    onValueChange={setDiscountValue}
                  />
                )}
                <button type="button" className="sale-bill-add-button" onClick={handleAddItem}>
                  Add item
                </button>
              </div>
              <div className="sale-bill-table-wrap">
                <table className="sale-bill-table">
                  <thead>
                    <tr>
                      {['S No', 'Product', 'Batch / Serial', 'Qty', 'Rate', 'Amount', 'Normal Discount', 'Cash Discount', 'Sales Promotion', 'Other Discount', 'Taxable Amount', 'CGST', 'SGST', 'IGST', 'Total Amount', 'Action'].map((column) => (
                        <th key={column}>{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {billItems.length ? billItems.map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{item.product}</td>
                        <td>{item.batch}</td>
                        <td>{item.quantity.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                        <td>{formatCurrency(item.rate)}</td>
                        <td>{formatCurrency(item.amount)}</td>
                        <td>{formatCurrency(item.discountAmount)}</td>
                        <td>{formatCurrency(0)}</td>
                        <td>{formatCurrency(0)}</td>
                        <td>{formatCurrency(0)}</td>
                        <td>{formatCurrency(item.taxableAmount)}</td>
                        <td>{formatCurrency(item.cgst)}</td>
                        <td>{formatCurrency(item.sgst)}</td>
                        <td>{formatCurrency(item.igst)}</td>
                        <td>{formatCurrency(item.totalAmount)}</td>
                        <td>
                          <button
                            type="button"
                            className="sale-bill-delete-item"
                            aria-label={`Delete ${item.product} row`}
                            title="Delete item"
                            onClick={() => setBillItems((items) => items.filter((row) => row.id !== item.id))}
                          >
                            <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                              <path d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 9.5H6.1L5.5 6m2.2 2.2v5.1m4.6-5.1v5.1" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={16} className="sale-bill-empty-row">No products added to this bill.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="sale-bill-tax-note">Tax amounts remain 0.00 until product GST rates are configured.</p>
              <div className="sale-bill-totals">
                {[
                  ['A) Amount', formatCurrency(itemTotals.amount)],
                  ['B) Bill Discount Amount', formatCurrency(itemTotals.discountAmount)],
                  ['C) Taxable Amount (A-B)', formatCurrency(itemTotals.taxableAmount)],
                  ['D) CGST Amount', formatCurrency(itemTotals.cgst)],
                  ['E) SGST Amount', formatCurrency(itemTotals.sgst)],
                  ['F) IGST Amount', formatCurrency(itemTotals.igst)],
                  ['Round Off', '₹0.00'],
                  ['Net Amount', formatCurrency(itemTotals.totalAmount)],
                ].map(([label, amount]) => (
                  <div className="sale-bill-total-line" key={label}>
                    <span>{label}</span>
                    <strong>{amount}</strong>
                  </div>
                ))}
              </div>
            </SaleBillSection>

            <footer className="sale-bill-form-footer">
              {saveMessage && <p role="status">{saveMessage}</p>}
              <button type="submit" className="sale-bill-save-button">Save</button>
            </footer>
          </form>
        )}
      </div>
      {pendingItem && (
        <SaleBillBatchDialog
          product={pendingItem.product}
          quantity={pendingItem.quantity}
          batches={PRODUCT_BATCHES[pendingItem.product] ?? []}
          selectedBatch={selectedBatch}
          onSelect={setSelectedBatch}
          onCancel={handleCancelBatch}
          onConfirm={handleConfirmBatch}
        />
      )}
    </div>
  )
}

export default SaleBillPage
