import Link from "next/link";
import { Inbox, type LucideIcon } from "lucide-react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  badgeText?: string;
  badgeVariant?: "ok" | "warn" | "bad";
  action?: {
    label: string;
    href: string;
    variant?: "primary" | "danger" | "secondary";
  };
}

export function PageHeader({
  eyebrow,
  title,
  description,
  badgeText,
  badgeVariant = "ok",
  action,
}: PageHeaderProps) {
  const verdictClass =
    badgeVariant === "bad"
      ? "hs-v-bad"
      : badgeVariant === "warn"
      ? "hs-v-warn"
      : "hs-v-ok";

  const actionClass =
    action?.variant === "danger"
      ? "hs-btn red sm"
      : action?.variant === "secondary"
      ? "hs-btn alt sm"
      : "hs-btn sm";

  return (
    <div className="space-y-2">
      <div className="hs-ph">
        <div>
          {eyebrow && (
            <p className="text-[13px] font-semibold uppercase tracking-wider text-[#5C6A80] mb-1">
              {eyebrow}
            </p>
          )}
          <h2>{title}</h2>
        </div>

        <div className="flex items-center gap-3">
          {badgeText && (
            <span className={`hs-verdict ${verdictClass}`}>{badgeText}</span>
          )}
          {action && (
            <Link href={action.href} className={actionClass}>
              {action.label}
            </Link>
          )}
        </div>
      </div>

      {description && (
        <p className="text-[15px] text-[#5C6A80] max-w-3xl">{description}</p>
      )}
    </div>
  );
}

interface PolicyBannerProps {
  variant?: "info" | "warning" | "success" | "danger";
  title: string;
  description: string;
}

export function PolicyBanner({
  variant = "info",
  title,
  description,
}: PolicyBannerProps) {
  const borderClass =
    variant === "danger"
      ? "border-l-[#B3262E] bg-[#FBEAEA]"
      : variant === "warning"
      ? "border-l-[#8F6419] bg-[#F6EFDF]"
      : variant === "success"
      ? "border-l-[#358A2D] bg-[#E9F5E6]"
      : "border-l-[#3E5F8A] bg-[#F4F7F5]";

  return (
    <div
      className={`p-3.5 rounded-[4px] border border-[#E3E8EC] border-l-[3px] text-[15px] ${borderClass}`}
    >
      <p className="font-semibold text-[#1B2B4A]">{title}</p>
      <p className="text-[13px] text-[#5C6A80] mt-0.5">{description}</p>
    </div>
  );
}

interface SectionCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function SectionCard({ title, subtitle, children }: SectionCardProps) {
  return (
    <section className="hs-card overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E3E8EC] bg-white">
        <h3>{title}</h3>
        {subtitle && (
          <p className="text-[13px] text-[#5C6A80] mt-0.5">{subtitle}</p>
        )}
      </div>
      <div className="p-6">{children}</div>
    </section>
  );
}

interface EmptyTableScaffoldProps {
  columns: string[];
  emptyTitle: string;
  emptyDescription: string;
  icon?: LucideIcon;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyTableScaffold({
  columns,
  emptyTitle,
  emptyDescription,
  icon: Icon = Inbox,
  actionLabel,
  actionHref,
}: EmptyTableScaffoldProps) {
  return (
    <div className="hs-card overflow-hidden">
      <div className="hs-table-wrap">
        <table className="hs-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col} scope="col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={columns.length} className="py-12 px-5 text-center">
                <div className="max-w-md mx-auto space-y-2">
                  <Icon
                    className="w-8 h-8 mx-auto text-[#CBD5E1]"
                    aria-hidden="true"
                  />
                  <p className="font-semibold text-[#1B2B4A]">{emptyTitle}</p>
                  <small className="text-[#5C6A80]">{emptyDescription}</small>
                  {actionLabel && actionHref && (
                    <div className="pt-2">
                      <Link href={actionHref} className="hs-btn sm">
                        {actionLabel}
                      </Link>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface KpiStripProps {
  items: { value: string; label: string; tone: "g" | "r" | "b" }[];
}

export function KpiStrip({ items }: KpiStripProps) {
  return (
    <div className="hs-kpis">
      {items.map((item) => (
        <div key={item.label} className={`hs-card hs-kpi ${item.tone}`}>
          <b>{item.value}</b>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
