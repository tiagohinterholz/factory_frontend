const BADGE_TONES = {
  muted: "bg-slate-100 text-slate-500",
  success: "bg-emerald-50 text-emerald-700",
}

const ACTION_VARIANTS = {
  primary: "px-4 py-2 bg-brand text-brand-fg hover:bg-brand-hover shadow-sm",
  success: "px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm",
  secondary:
    "px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm",
  "secondary-brand":
    "px-4 py-2 bg-white border border-slate-200 text-brand hover:bg-brand-subtle shadow-sm",
  danger: "p-3 bg-danger-subtle text-danger hover:bg-rose-100",
}

export function HeaderAction({ variant = "secondary", icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      className={`flex items-center gap-2 rounded-xl font-bold text-sm transition-all disabled:opacity-50 ${ACTION_VARIANTS[variant]}`}
      {...props}
    >
      {Icon && <Icon size={18} />}
      {children}
    </button>
  )
}

export default function DocumentHeader({
  title,
  subtitle,
  status,
  statusTone,
  badges = [],
  children,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
      <div>
        <h1 className="text-xl font-semibold text-ink tracking-tight">{title}</h1>
        <div className="flex items-center gap-3 mt-1 text-sm uppercase font-bold tracking-wider">
          <p className="text-slate-400">{subtitle}</p>
          <span className={`px-2 py-0.5 rounded-md ${statusTone}`}>{status}</span>
          {badges
            .filter((badge) => badge.label)
            .map((badge) => (
              <span
                key={badge.label}
                className={`px-2 py-0.5 rounded-md font-medium normal-case tracking-normal ${BADGE_TONES[badge.tone ?? "muted"]}`}
              >
                {badge.label}
              </span>
            ))}
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}
