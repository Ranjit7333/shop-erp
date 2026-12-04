import { useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import menuAccessData from '../config/menuAccess.json'
import './DashboardPage.css'
import { MODULE_PAGES } from './modules'

interface DashboardPageProps {
  username: string
  defaultPage?: string
  onSignOut: () => void
}

interface MenuItem {
  label: string
  icon: string
  children?: MenuChildItem[]
}

interface MenuChildItem {
  label: string
}

interface MenuAccessConfig {
  menus: MenuItem[]
  administratorUsernames: string[]
  defaultUserMenus: string[]
  userDefaultPages: Record<string, string>
  userMenus: Record<string, string[]>
}

interface MenuRoute {
  label: string
  path: string
  icon: string
  parentLabel?: string
}

const MENU_ACCESS_CONFIG = menuAccessData as MenuAccessConfig
const NAV_ITEMS = MENU_ACCESS_CONFIG.menus

function urlSegment(label: string) {
  return label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function menuRoutePath(menuLabel: string, childLabel?: string) {
  const menuPath = menuLabel === 'Dashboard' ? '/dashboard' : `/${urlSegment(menuLabel)}`
  return childLabel ? `${menuPath}/${urlSegment(childLabel)}` : menuPath
}

function createMenuRoutes(menus: MenuItem[]): MenuRoute[] {
  return menus.flatMap((menu) => [
    { label: menu.label, path: menuRoutePath(menu.label), icon: menu.icon },
    ...(menu.children ?? []).map((child) => ({
      label: child.label,
      path: menuRoutePath(menu.label, child.label),
      icon: menu.icon,
      parentLabel: menu.label,
    })),
  ])
}

const METRICS = [
  { label: 'Total sales', value: '₹1,84,320', change: '+12.8%', icon: 'sales' },
  { label: 'Orders', value: '128', change: '+8.2%', icon: 'orders' },
  { label: 'Low stock items', value: '14', change: 'Needs attention', icon: 'purchases' },
  { label: 'Customers', value: '1,286', change: '+5.4%', icon: 'customers' },
] as const

const RECENT_ORDERS = [
  { number: '#ORD-2408', customer: 'Olivia Martin', date: 'Today, 10:42', amount: '₹4,250', status: 'Paid' },
  { number: '#ORD-2407', customer: 'Noah Williams', date: 'Today, 10:18', amount: '₹1,890', status: 'Paid' },
  { number: '#ORD-2406', customer: 'Ava Johnson', date: 'Today, 09:56', amount: '₹3,120', status: 'Pending' },
]

function NavIcon({ name }: { name: string }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  switch (name) {
    case 'dashboard':
      return <svg viewBox="0 0 24 24" {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
    case 'sales':
      return <svg viewBox="0 0 24 24" {...common}><path d="M4 5h2l2.1 10.1a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H7" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
    case 'purchases':
      return <svg viewBox="0 0 24 24" {...common}><path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3Z" /><path d="m3.8 7.7 8.2 4.4 8.2-4.4M12 12.1V21" /></svg>
    case 'customers':
      return <svg viewBox="0 0 24 24" {...common}><circle cx="9" cy="8" r="3.5" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0M16 5.2a3.5 3.5 0 0 1 0 6.7m2 2.2a5.7 5.7 0 0 1 3.2 5.2" /></svg>
    case 'suppliers':
      return <svg viewBox="0 0 24 24" {...common}><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" /><circle cx="7" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 9h5m-5 3h4" /></svg>
    case 'reports':
      return <svg viewBox="0 0 24 24" {...common}><path d="M4 20V4m0 16h17" /><path d="m7 15 4-4 3 2 6-7" /><path d="M16 6h4v4" /></svg>
    case 'settings':
      return <svg viewBox="0 0 24 24" {...common}><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1.9-1.6 2.8-1.4-.5a7.8 7.8 0 0 1-1.6.9l-.2 1.5h-3.2l-.2-1.5a7.8 7.8 0 0 1-1.6-.9l-1.4.5-1.6-2.8 1.1-.9a7 7 0 0 1 0-1.9l-1.1-.9 1.6-2.8 1.4.5a7.8 7.8 0 0 1 1.6-.9l.2-1.5h3.2l.2 1.5a7.8 7.8 0 0 1 1.6.9l1.4-.5 1.6 2.8-1.1.9a7 7 0 0 1-.1 1.8Z" /></svg>
    case 'orders':
      return <svg viewBox="0 0 24 24" {...common}><path d="M5 4h14v17H5zM8 8h8m-8 4h8m-8 4h5" /><path d="M9 4V2h6v2" /></svg>
    case 'collapse':
      return <svg viewBox="0 0 24 24" {...common}><path d="m14 6-6 6 6 6" /></svg>
    case 'expand':
      return <svg viewBox="0 0 24 24" {...common}><path d="m10 6 6 6-6 6" /></svg>
    case 'menu':
      return <svg viewBox="0 0 24 24" {...common}><path d="M4 6h16M4 12h16M4 18h16" /></svg>
    case 'logout':
      return <svg viewBox="0 0 24 24" {...common}><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></svg>
    default:
      return null
  }
}

function initialsFor(username: string) {
  return username.slice(0, 2).toUpperCase()
}

function DashboardOverview({
  onSelectPage,
  canAccessPage,
}: {
  onSelectPage: (page: string) => void
  canAccessPage: (page: string) => boolean
}) {
  return (
    <>
      <section className="dashboard-metrics" aria-label="Store metrics">
        {METRICS.map((metric) => (
          <article className="dashboard-metric-card" key={metric.label}>
            <div className={`dashboard-metric-icon ${metric.icon}`}>
              <NavIcon name={metric.icon} />
            </div>
            <p>{metric.label}</p>
            <strong>{metric.value}</strong>
            <span className={metric.change.startsWith('+') ? 'metric-change positive' : 'metric-change'}>
              {metric.change}
            </span>
          </article>
        ))}
      </section>

      <div className="dashboard-content-grid">
        <section className="dashboard-panel stock-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Stock attention</h2>
              <p>Items to review today</p>
            </div>
            <span className="stock-count">14</span>
          </div>
          <div className="stock-alert-row">
            <span className="stock-dot urgent" />
            <div><strong>Low stock</strong><small>8 products need restocking</small></div>
            <span className="stock-row-count">8</span>
          </div>
          <div className="stock-alert-row">
            <span className="stock-dot warning" />
            <div><strong>Out of stock</strong><small>6 products unavailable</small></div>
            <span className="stock-row-count">6</span>
          </div>
          {canAccessPage('Purchases') && (
            <button type="button" className="text-action" onClick={() => onSelectPage('Purchases')}>
              Review purchases
            </button>
          )}
        </section>
      </div>

      <section className="dashboard-panel orders-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Recent Online orders</h2>
            <p>Your latest store transactions</p>
          </div>
          {canAccessPage('Sales') && (
            <button type="button" className="text-action" onClick={() => onSelectPage('Sales')}>
              View all
            </button>
          )}
        </div>
        <div className="orders-table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              {RECENT_ORDERS.map((order) => (
                <tr key={order.number}>
                  <td className="order-number">{order.number}</td>
                  <td>{order.customer}</td>
                  <td>{order.date}</td>
                  <td className="order-amount">{order.amount}</td>
                  <td><span className={`order-status ${order.status.toLowerCase()}`}>{order.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

function NoAccessPage() {
  return (
    <section className="dashboard-panel module-placeholder">
      <h2>No menu access</h2>
      <p>Ask an administrator to grant access to a menu.</p>
    </section>
  )
}

function MissingModulePage({ title }: { title: string }) {
  return (
    <section className="dashboard-panel module-placeholder">
      <h2>{title}</h2>
      <p>This menu does not have a page component configured yet.</p>
    </section>
  )
}

function DashboardPage({ username, defaultPage, onSignOut }: DashboardPageProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const normalizedUsername = username.trim().toLowerCase()
  const isAdministrator = MENU_ACCESS_CONFIG.administratorUsernames.some(
    (administrator) => administrator.toLowerCase() === normalizedUsername,
  )
  const userDefaultPageEntry = Object.entries(MENU_ACCESS_CONFIG.userDefaultPages).find(
    ([configuredUsername]) => configuredUsername.toLowerCase() === normalizedUsername,
  )
  const userMenuEntry = Object.entries(MENU_ACCESS_CONFIG.userMenus).find(
    ([configuredUsername]) => configuredUsername.toLowerCase() === normalizedUsername,
  )
  const allowedMenuLabels = isAdministrator
    ? NAV_ITEMS.map((item) => item.label)
    : userMenuEntry?.[1] ?? MENU_ACCESS_CONFIG.defaultUserMenus
  const visibleNavItems = NAV_ITEMS.filter((item) => allowedMenuLabels.includes(item.label))
  const pageRoutes = createMenuRoutes(visibleNavItems)
  const pathname = location.pathname.replace(/\/+$/, '') || '/'
  const currentRoute = pageRoutes.find((route) => route.path === pathname)
  const requestedDefaultPage = defaultPage
    ?? userDefaultPageEntry?.[1]
    ?? MENU_ACCESS_CONFIG.defaultUserMenus[0]
    ?? visibleNavItems[0]?.label
    ?? ''
  const defaultRoute = pageRoutes.find((route) => route.label === requestedDefaultPage) ?? pageRoutes[0]
  const activePage = currentRoute?.label ?? ''
  const initialMenuToExpand = (() => {
    const route = currentRoute ?? defaultRoute
    if (!route) return undefined
    if (route.parentLabel) return route.parentLabel
    return visibleNavItems.find((item) => item.label === route.label && item.children?.length)?.label
  })()
  const [expandedMenus, setExpandedMenus] = useState<string[]>(
    () => initialMenuToExpand ? [initialMenuToExpand] : [],
  )
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const canAccessPage = (label: string) => pageRoutes.some((route) => route.label === label)
  const navigateToPage = (label: string) => {
    const route = pageRoutes.find((page) => page.label === label)
    if (!route) return

    const parentMenu = route.parentLabel
      ?? visibleNavItems.find((item) => item.label === label && item.children?.length)?.label
    if (parentMenu) {
      setExpandedMenus((expanded) => expanded.includes(parentMenu) ? expanded : [...expanded, parentMenu])
    }

    setSidebarOpen(false)
    navigate(route.path)
  }
  const toggleMenu = (label: string) => {
    setExpandedMenus((expanded) => (
      expanded.includes(label) ? expanded.filter((item) => item !== label) : [...expanded, label]
    ))
  }
  const handleMenuLinkClick = (item: MenuItem) => {
    setSidebarOpen(false)
    if (item.children?.length) {
      setExpandedMenus((expanded) => expanded.includes(item.label) ? expanded : [...expanded, item.label])
    }
  }
  const handleChildLinkClick = (parentLabel: string) => {
    setSidebarOpen(false)
    setExpandedMenus((expanded) => expanded.includes(parentLabel) ? expanded : [...expanded, parentLabel])
  }

  return (
    <div className={`erp-shell${sidebarOpen ? ' sidebar-open' : ''}${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className="erp-sidebar" aria-label="Main navigation">
        <button
          type="button"
          className="erp-sidebar-toggle"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!sidebarCollapsed}
          onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
        >
          <NavIcon name={sidebarCollapsed ? 'expand' : 'collapse'} />
        </button>
        <div className="erp-brand">
          <span className="erp-brand-mark" aria-hidden="true"><NavIcon name="purchases" /></span>
          <span>Shop<span>ERP</span></span>
        </div>

        <nav className="erp-nav">
          <p className="erp-nav-label">WORKSPACE</p>
          {visibleNavItems.map((item) => {
            const route = pageRoutes.find((page) => page.label === item.label)
            if (!route) return null

            const hasChildren = Boolean(item.children?.length)
            const isExpanded = expandedMenus.includes(item.label)
            const hasActiveChild = item.children?.some((child) => child.label === activePage) ?? false
            const submenuId = `submenu-${urlSegment(item.label)}`

            return (
              <div className="erp-nav-group" key={item.label}>
                <div className="erp-nav-row">
                  <NavLink
                    end
                    to={route.path}
                    className={({ isActive }) => `erp-nav-item${isActive ? ' active' : ''}${hasActiveChild ? ' has-active-child' : ''}${hasChildren ? ' has-children' : ''}`}
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => handleMenuLinkClick(item)}
                  >
                    <NavIcon name={item.icon} />
                    <span>{item.label}</span>
                  </NavLink>
                  {hasChildren && (
                    <button
                      type="button"
                      className="erp-nav-group-toggle"
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.label} submenu`}
                      aria-expanded={isExpanded}
                      aria-controls={submenuId}
                      onClick={() => toggleMenu(item.label)}
                    >
                      <span className={`erp-nav-chevron${isExpanded ? ' expanded' : ''}`} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {hasChildren && isExpanded && (
                  <div className="erp-subnav" id={submenuId}>
                    {item.children?.map((child) => {
                      const childRoute = pageRoutes.find((page) => page.label === child.label)
                      if (!childRoute) return null

                      return (
                        <NavLink
                          end
                          to={childRoute.path}
                          key={child.label}
                          className={({ isActive }) => isActive ? 'erp-subnav-item active' : 'erp-subnav-item'}
                          aria-label={child.label}
                          title={child.label}
                          onClick={() => handleChildLinkClick(item.label)}
                        >
                          {child.label}
                        </NavLink>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <div className="erp-sidebar-footer">
          <button type="button" className="erp-signout" onClick={onSignOut}>
            <NavIcon name="logout" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="erp-main">
        <header className="erp-topbar">
          <button
            type="button"
            className="erp-menu-toggle"
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <NavIcon name="menu" />
          </button>
          <div className="erp-breadcrumb"><span>Workspace</span><b>/</b><strong>{activePage || 'No access'}</strong></div>
          <div className="erp-topbar-actions">
            <div className="erp-topbar-user">
              <div className="erp-avatar">{initialsFor(username)}</div>
              <strong>{username}</strong>
            </div>
            <button type="button" className="erp-topbar-signout" onClick={onSignOut}>Sign out</button>
          </div>
        </header>

        <main className="erp-page-content">
          <div className="erp-page-title">
            <div>
              <span>SHOP ERP</span>
              <h1>{activePage || 'No access'}</h1>
              <p>{activePage === 'Dashboard' ? 'A clear view of your store operations.' : activePage ? `${activePage} workspace` : 'Ask an administrator to grant access to a menu.'}</p>
            </div>
          </div>

          <Routes>
            {pageRoutes.map((route) => {
              const PageComponent = MODULE_PAGES[route.label]
              const element = route.label === 'Dashboard'
                ? <DashboardOverview onSelectPage={navigateToPage} canAccessPage={canAccessPage} />
                : PageComponent
                  ? <PageComponent />
                  : <MissingModulePage title={route.label} />

              return <Route key={route.path} path={route.path} element={element} />
            })}
            <Route
              path="/"
              element={defaultRoute ? <Navigate to={defaultRoute.path} replace /> : <NoAccessPage />}
            />
            <Route
              path="*"
              element={defaultRoute ? <Navigate to={defaultRoute.path} replace /> : <NoAccessPage />}
            />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default DashboardPage
