import type { HTMLInputTypeAttribute } from 'react'
import { Link } from 'react-router-dom'
import './ModulePrimitives.css'

export interface ModuleMetric {
  label: string
  value: string
  detail: string
}

export interface ModuleTable {
  title: string
  description: string
  columns: string[]
  rows: string[][]
}

export function MetricGrid({ items }: { items: ModuleMetric[] }) {
  return (
    <section className="module-stat-grid" aria-label="Summary metrics">
      {items.map((item) => (
        <article className="module-stat-card" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
          <small>{item.detail}</small>
        </article>
      ))}
    </section>
  )
}

export function DataPanel({ title, description, columns, rows }: ModuleTable) {
  return (
    <section className="module-data-panel">
      <header className="module-section-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <span className="module-record-count">{rows.length} records</span>
      </header>
      <div className="module-table-wrap">
        <table className="module-table">
          <thead>
            <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={`${title}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td className={cellIndex === 0 ? 'module-primary-cell' : undefined} key={`${rowIndex}-${cellIndex}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

interface FormFieldProps {
  label: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  options?: string[]
}

export function FormField({ label, type = 'text', placeholder, options }: FormFieldProps) {
  const fieldId = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <label className="module-field" htmlFor={fieldId}>
      <span>{label}</span>
      {options ? (
        <select id={fieldId} defaultValue="">
          <option value="" disabled>{placeholder ?? `Select ${label.toLowerCase()}`}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : (
        <input id={fieldId} type={type} placeholder={placeholder} />
      )}
    </label>
  )
}

export function ReportLinkGrid({ items }: { items: Array<{ label: string; to: string; description: string }> }) {
  return (
    <section className="module-report-grid" aria-label="Available reports">
      {items.map((item) => (
        <Link className="module-report-link" to={item.to} key={item.label}>
          <span className="module-report-icon" aria-hidden="true">{item.label.charAt(0)}</span>
          <span className="module-report-copy">
            <strong>{item.label}</strong>
            <small>{item.description}</small>
          </span>
          <span className="module-report-arrow" aria-hidden="true">→</span>
        </Link>
      ))}
    </section>
  )
}
