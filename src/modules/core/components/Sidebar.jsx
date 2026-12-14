import { Link, useLocation } from "react-router-dom"
import { Fragment, useEffect, useEffectEvent, useState } from "react"
import { usePermissions } from "@/modules/auth/hooks/usePermissions"
import { Factory, ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, X } from "lucide-react"
import {
  buildSidebarNav,
  groupsOf,
  isGroup,
  isGroupActive,
  isLinkActive,
  isVisible,
} from "./sidebar-nav"

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { pathname } = useLocation()
  const nav = buildSidebarNav(usePermissions())
  const [openGroups, setOpenGroups] = useState(
    () =>
      new Set(
        groupsOf(nav)
          .filter((group) => isGroupActive(group, pathname))
          .map((group) => group.id),
      ),
  )

  const closeOnEscape = useEffectEvent((event) => {
    if (event.key === "Escape") onCloseMobile()
  })

  useEffect(() => {
    if (!mobileOpen) return
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [mobileOpen])

  const toggleGroup = (id) => {
    if (collapsed) onToggleCollapse()
    setOpenGroups((current) => {
      const next = new Set(current)
      if (collapsed || !next.has(id)) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const renderNavItem = ({ path, label, icon: Icon }) => {
    const active = pathname.startsWith(path)
    return (
      <Link
        key={path}
        to={path}
        onClick={onCloseMobile}
        title={collapsed ? label : undefined}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition duration-300 group ${
          collapsed ? "lg:justify-center lg:px-0" : ""
        } ${active ? "bg-brand text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
      >
        <Icon
          className={`w-5 h-5 shrink-0 ${
            active ? "text-white" : "text-slate-500 group-hover:text-white"
          }`}
        />
        <span className={`font-medium text-[15px] ${collapsed ? "lg:hidden" : ""}`}>{label}</span>
      </Link>
    )
  }

  const renderSubItems = (children) =>
    children.filter(isVisible).map((child) =>
      isGroup(child) ? (
        <div key={child.id} className="ml-3 space-y-1 border-l border-slate-800 pl-3">
          {renderSubItems(child.children)}
        </div>
      ) : (
        <Link
          key={child.path}
          to={child.path}
          onClick={onCloseMobile}
          className={`block py-2 text-sm transition duration-300 ${
            isLinkActive(child, pathname)
              ? "text-white font-medium"
              : "text-slate-500 hover:text-white"
          }`}
        >
          {child.label}
        </Link>
      ),
    )

  const renderGroup = (group) => {
    const { id, label, icon: Icon, children } = group
    const open = openGroups.has(id)
    const highlighted = open || isGroupActive(group, pathname)
    return (
      <>
        <button
          onClick={() => toggleGroup(id)}
          title={collapsed ? label : undefined}
          className={`w-full flex justify-between items-center px-4 py-3 rounded-xl transition duration-300 group ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          } ${
            highlighted
              ? "text-white bg-white/5"
              : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon
              className={`w-5 h-5 shrink-0 ${
                highlighted ? "text-white" : "text-slate-500 group-hover:text-white"
              }`}
            />
            <span className={`font-medium text-[15px] ${collapsed ? "lg:hidden" : ""}`}>
              {label}
            </span>
          </div>
          <span className={collapsed ? "lg:hidden" : ""}>
            {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </span>
        </button>

        {open && !collapsed && (
          <div className="ml-9 mt-1.5 space-y-1 border-l border-slate-800 pl-4 py-1">
            {renderSubItems(children)}
          </div>
        )}
      </>
    )
  }

  const renderSection = (section, index) => {
    const nodes = section.filter(isVisible)
    if (nodes.length === 0) return null
    if (index === 0) return <Fragment key={index}>{nodes.map(renderNavItem)}</Fragment>
    if (!nodes.some(isGroup)) {
      return (
        <div key={index} className="pt-2 space-y-1.5">
          {nodes.map(renderNavItem)}
        </div>
      )
    }
    return nodes.map((node) => (
      <div key={node.id} className="pt-2">
        {renderGroup(node)}
      </div>
    ))
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen z-50 bg-slate-900 border-r border-white/5 flex flex-col p-6 shadow-2xl transition-all duration-300 w-72 ${
          collapsed ? "lg:w-20 lg:px-3" : "lg:w-72"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        <button
          onClick={onCloseMobile}
          aria-label="Fechar menu"
          className="lg:hidden absolute top-5 right-5 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className={`flex items-center gap-3 mb-10 px-2 ${
            collapsed ? "lg:px-0 lg:justify-center" : ""
          }`}
        >
          <div className="w-10 h-10 bg-brand rounded-lg flex items-center justify-center shrink-0">
            <Factory className="text-white w-6 h-6" />
          </div>
          <div className={collapsed ? "lg:hidden" : ""}>
            <h1 className="text-xl font-bold text-white tracking-tight leading-none">AutoFlow</h1>
            <span className="text-[10px] text-brand-muted font-semibold uppercase tracking-wide mt-1 block">
              Center
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar pr-1 scrollbar-thin">
          {nav.main.map(renderSection)}
        </nav>

        <div className="mt-8 pt-6 border-t border-white/5 space-y-1">
          <div>{renderGroup(nav.footer)}</div>

          <button
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expandir menu" : "Recolher menu"}
            className={`hidden lg:flex w-full items-center gap-3 px-4 py-3 text-slate-500 hover:text-white hover:bg-slate-800 transition duration-300 rounded-xl ${
              collapsed ? "lg:justify-center lg:px-0" : ""
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-5 h-5 shrink-0" />
            ) : (
              <PanelLeftClose className="w-5 h-5 shrink-0" />
            )}
            <span className={collapsed ? "lg:hidden" : ""}>Recolher menu</span>
          </button>
        </div>
      </aside>
    </>
  )
}
