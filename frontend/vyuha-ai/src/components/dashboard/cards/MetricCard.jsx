import React from "react";

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "blue",
  trend,
  trendPositive = true,
  unit,
}) {
  const colorMap = {
    red: {
      iconBg: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      valueColor: "text-slate-100",
    },
    cyan: {
      iconBg: "bg-sky-500/10 text-sky-400 border-sky-500/20",
      valueColor: "text-slate-100",
    },
    blue: {
      iconBg: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      valueColor: "text-slate-100",
    },
    yellow: {
      iconBg: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      valueColor: "text-slate-100",
    },
    green: {
      iconBg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      valueColor: "text-slate-100",
    },
  };

  const currentTheme = colorMap[color] || colorMap.blue;

  return (
    <div
      className="
        group relative rounded-xl p-4 sm:p-5
        bg-[#111625] border border-slate-800/90
        hover:border-slate-700/80
        transition-all duration-150 shadow-sm
      "
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 truncate">
            {title}
          </p>

          <div className="mt-2 flex items-baseline gap-1.5">
            <h3 className={`text-2xl sm:text-3xl font-bold tracking-tight ${currentTheme.valueColor}`}>
              {value}
            </h3>
            {unit && <span className="text-xs font-medium text-slate-400">{unit}</span>}
          </div>

          <div className="mt-2.5 flex items-center gap-2 flex-wrap">
            {trend && (
              <span
                className={`
                  inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded
                  ${
                    trendPositive
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  }
                `}
              >
                {trend}
              </span>
            )}
            {subtitle && (
              <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Icon Container */}
        {Icon && (
          <div
            className={`
              w-10 h-10 rounded-lg border flex items-center justify-center shrink-0
              ${currentTheme.iconBg}
            `}
          >
            {React.isValidElement(Icon) ? Icon : <Icon size={20} />}
          </div>
        )}
      </div>
    </div>
  );
}

export default MetricCard;