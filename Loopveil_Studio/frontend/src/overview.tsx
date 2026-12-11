import { useState } from "react"
import { flushSync } from "react-dom"
import { createRoot, type Root } from "react-dom/client"
import {
  ArrowRight, ArrowUpRight, CalendarClock, CalendarDays, CalendarPlus, CircleCheck,
  ClipboardCheck, Clock3, Plus, ShieldCheck, UserRoundCheck, UsersRound, Wallet,
  type LucideIcon,
} from "lucide-react"
import { Pie, PieChart } from "recharts"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import "./styles.css"

type Renewal = {
  id: string
  name: string
  code: string
  href: string
  expiry: string
  days: number
  due: number
  contact: string | null
  followUp: string | null
}

type OverviewData = {
  today: string
  timezone: string
  total: number
  active: number
  due: number
  overdue: number
  renewalCount: number
  packageName: string
  accessEnd: string | null
  membersHref: string
  activeHref: string
  duesHref: string
  renewalsHref: string
  overdueHref: string
  renewals: Renewal[]
}

const number = new Intl.NumberFormat("en-IN")
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })
const percent = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 1 })
const longDate = new Intl.DateTimeFormat("en-IN", {
  weekday: "long", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
})
const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
})

function formatDay(value: string, format = shortDate) {
  return format.format(new Date(value + "T00:00:00Z"))
}

function Metric({ title, value, note, href, icon: Icon }: {
  title: string
  value: string
  note: string
  href: string
  icon: LucideIcon
}) {
  return (
    <a href={href} data-route="" className="lv-metric block min-w-0 rounded-xl text-inherit no-underline" aria-label={title + ": " + value}>
      <Card className="h-full">
        <CardHeader>
          <div className="lv-metric-icon"><Icon aria-hidden="true" /></div>
          <CardAction><ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" /></CardAction>
        </CardHeader>
        <CardContent className="grid gap-1">
          <CardTitle className="text-sm">{title}</CardTitle>
          <span className="lv-metric-number">{value}</span>
          <CardDescription>{note}</CardDescription>
        </CardContent>
      </Card>
    </a>
  )
}

const membershipChart = {
  active: { label: "Active", color: "var(--lv-chart-active)" },
  other: { label: "Other", color: "var(--lv-chart-other)" },
} satisfies ChartConfig

function MembershipCard({ active, total }: Pick<OverviewData, "active" | "total">) {
  const other = Math.max(0, total - active)
  const rows = [
    { name: "active", value: active, fill: "var(--color-active)" },
    { name: "other", value: total ? other : 1, fill: "var(--color-other)" },
  ]

  return (
    <Card className="lv-membership h-full">
      <CardHeader>
        <CardTitle><h2>Membership Overview</h2></CardTitle>
          <CardDescription>Registered members by membership status</CardDescription>
      </CardHeader>
      <CardContent className="lv-membership-body">
        <div className="lv-membership-visual">
          <ChartContainer config={membershipChart} className="h-full w-full" aria-hidden="true">
            <PieChart accessibilityLayer={false}>
              <Pie data={rows} dataKey="value" nameKey="name" innerRadius="76%" outerRadius="98%"
                startAngle={90} endAngle={-270} cornerRadius={5}
                paddingAngle={active && other ? 4 : 0} stroke="none" isAnimationActive={false} />
            </PieChart>
          </ChartContainer>
          <div className="lv-membership-value">
            <strong>{percent.format(total ? active / total : 0)}</strong>
            <span>active</span>
          </div>
        </div>
        <dl className="lv-membership-legend min-w-0">
          <div><dt><span data-series="active" />Active members</dt><dd>{number.format(active)}</dd></div>
          <Separator className="h-px w-full" />
          <div><dt><span data-series="other" />Other members</dt><dd>{number.format(other)}</dd></div>
        </dl>
      </CardContent>
    </Card>
  )
}

function OperationsCard(data: Pick<OverviewData, "overdue" | "renewalCount" | "packageName" | "accessEnd" | "overdueHref" | "renewalsHref">) {
  const upcoming = Math.max(0, data.renewalCount - data.overdue)
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle><h2>Renewals &amp; Access</h2></CardTitle>
        <CardDescription>Membership follow-up and software access</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="lv-operation">
          <span className="lv-operation-icon"><Clock3 aria-hidden="true" /></span>
          <div>
            <h3>{number.format(data.overdue)} overdue {data.overdue === 1 ? "renewal" : "renewals"}</h3>
            <p className="text-muted-foreground">{number.format(upcoming)} due within 7 days</p>
          </div>
          <Button asChild size="sm" variant="outline">
            <a href={data.overdue ? data.overdueHref : data.renewalsHref} data-route="">
              {data.overdue ? "Review Overdue" : "View Renewals"}
            </a>
          </Button>
        </div>
        <Separator className="h-px w-full" />
        <div className="lv-operation">
          <span className="lv-operation-icon"><ShieldCheck aria-hidden="true" /></span>
          <div>
            <h3>{data.packageName}</h3>
            {data.accessEnd && <p className="text-muted-foreground">Access ends {formatDay(data.accessEnd)}</p>}
          </div>
          <Badge variant="outline"><CircleCheck aria-hidden="true" /> Active</Badge>
        </div>
      </CardContent>
    </Card>
  )
}

function renewalTiming(days: number) {
  if (!days) return "Ends today"
  if (days === -1) return "Expired yesterday"
  return days < 0 ? `${-days} days overdue` : `In ${days} ${days === 1 ? "day" : "days"}`
}

function RenewalQueue({ records, href, total, overdue }: { records: Renewal[]; href: string; total: number; overdue: number }) {
  const [filter, setFilter] = useState("all")
  const rows = records.filter(row => filter === "all" || (filter === "overdue" ? row.days < 0 : row.days >= 0)).slice(0, 8)
  const available = filter === "overdue" ? overdue : filter === "upcoming" ? total - overdue : total
  const view = filter === "overdue" ? "overdue" : filter === "upcoming" ? "due soon" : ""
  return (
    <Card className="lv-renewal-card">
      <CardHeader>
        <CardTitle><h2>Renewal Queue</h2></CardTitle>
        <CardDescription>Memberships that have expired or end within 7 days</CardDescription>
        <CardAction>
          <Button asChild variant="outline" size="sm">
            <a href={href} data-route="">View All Renewals <ArrowRight data-icon="inline-end" aria-hidden="true" /></a>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="lv-queue-toolbar">
          <ToggleGroup type="single" value={filter} onValueChange={value => { if (value) setFilter(value) }}
            variant="outline" size="sm" spacing={2} aria-label="Filter renewal queue">
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="overdue">Overdue</ToggleGroupItem>
            <ToggleGroupItem value="upcoming">Due Soon</ToggleGroupItem>
          </ToggleGroup>
          <p role="status" className="text-xs text-muted-foreground">
            {rows.length < available
              ? `Showing ${number.format(rows.length)} of ${number.format(available)} renewals`
              : `${number.format(available)} ${available === 1 ? "renewal" : "renewals"}`}
            {view ? ` · ${view}` : ""}
          </p>
        </div>
        {rows.length ? (
          <div className="lv-renewal-table">
            <Table role="table" aria-label="Membership renewals">
              <TableHeader role="rowgroup">
                <TableRow role="row">
                  <TableHead scope="col">Member</TableHead>
                  <TableHead scope="col">Expiry</TableHead>
                  <TableHead scope="col" className="text-right">Balance</TableHead>
                  <TableHead scope="col">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody role="rowgroup">
                {rows.map(row => (
                  <TableRow key={row.id} role="row">
                    <TableCell role="cell" className="lv-renewal-member">
                      <a className="lv-member-link" href={row.href} data-route="">{row.name}</a>
                      <span className="lv-renewal-meta">
                        {row.code && <span translate="no">{row.code}</span>}
                        <span>{row.contact ? `Last contact: ${row.contact}` : "No contact logged"}</span>
                      </span>
                      {row.followUp && <span className="lv-renewal-follow-up">Follow-up {formatDay(row.followUp)}</span>}
                    </TableCell>
                    <TableCell role="cell" className="lv-renewal-expiry">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={row.days < 0 ? "destructive" : "secondary"} data-urgency={row.days <= 0 ? "urgent" : "upcoming"}>
                          {row.days < 0 ? "Expired" : row.days === 0 ? "Due Today" : "Due Soon"}
                        </Badge>
                      </div>
                      <span className="lv-renewal-meta">
                        <time dateTime={row.expiry}>{formatDay(row.expiry)}</time><span>{renewalTiming(row.days)}</span>
                      </span>
                    </TableCell>
                    <TableCell role="cell" className="lv-renewal-amount text-right">
                      <span className="lv-mobile-label" aria-hidden="true">Balance </span>{currency.format(row.due / 100)}
                    </TableCell>
                    <TableCell role="cell" className="lv-renewal-actions">
                      <div className="lv-renewal-buttons">
                        <Button type="button" variant="outline" size="sm" data-action="term" data-id={row.id}>Renew</Button>
                        <Button type="button" variant="ghost" size="sm" data-action="whatsapp" data-id={row.id}>WhatsApp</Button>
                        <Button type="button" variant="ghost" size="sm" data-action="contact" data-id={row.id}>Log Contact</Button>
                        <Button type="button" variant="ghost" size="sm" data-action="contact_history" data-id={row.id}>History</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon"><ClipboardCheck aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>No matching renewals</EmptyTitle>
              <EmptyDescription>There are no membership expiries to follow up in this view.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </CardContent>
    </Card>
  )
}

function Overview(data: OverviewData) {
  return (
    <div className="loopveil-shadcn">
      <header className="lv-overview-header">
        <div>
          <div className="lv-overview-date">
            <CalendarDays aria-hidden="true" />
            <time dateTime={data.today}>{formatDay(data.today, longDate)}</time>
            <Badge variant="outline">{data.timezone}</Badge>
          </div>
          <h1 tabIndex={-1}>Gym Overview</h1>
          <p>Manage today’s check-ins, balances, and renewal follow-ups.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="lg" variant="outline" data-action="visit">
            <CalendarPlus data-icon="inline-start" aria-hidden="true" /> Check In
          </Button>
          <Button type="button" size="lg" data-action="member_add">
            <Plus data-icon="inline-start" aria-hidden="true" /> Add Member
          </Button>
        </div>
      </header>
      <div className="lv-metrics overview-kpis">
        <Metric title="Total Members" value={number.format(data.total)} note="Excluding archived records" href={data.membersHref} icon={UsersRound} />
        <Metric title="Active Members" value={number.format(data.active)} note="Valid memberships today" href={data.activeHref} icon={UserRoundCheck} />
        <Metric title="Outstanding Dues" value={currency.format(data.due / 100)} note="Unpaid membership balances" href={data.duesHref} icon={Wallet} />
        <Metric title="Renewals Due" value={number.format(data.renewalCount)} note="Overdue or due within 7 days" href={data.renewalsHref} icon={CalendarClock} />
      </div>
      <div className="lv-overview-workspace">
        <RenewalQueue records={data.renewals} href={data.renewalsHref} total={data.renewalCount} overdue={data.overdue} />
        <aside className="lv-overview-detail" aria-label="Membership and software access">
          <MembershipCard active={data.active} total={data.total} />
          <OperationsCard overdue={data.overdue} renewalCount={data.renewalCount}
            packageName={data.packageName} accessEnd={data.accessEnd}
            overdueHref={data.overdueHref} renewalsHref={data.renewalsHref} />
        </aside>
      </div>
    </div>
  )
}

let root: Root | null = null

export function mount(container: HTMLElement, data: OverviewData) {
  root = createRoot(container)
  flushSync(() => root?.render(<Overview {...data} />))
}

export function unmount() {
  root?.unmount()
  root = null
}
