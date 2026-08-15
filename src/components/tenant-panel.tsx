import { format, formatDistanceToNowStrict } from 'date-fns'
import { useEffect, useState } from 'preact/hooks'
import {
  Activity,
  ArrowLeft,
  Building2,
  CalendarClock,
  Database,
  Gauge,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-preact'
import { featureLabels, type Tenant, type TenantTab } from '../domain/tenants'

type TenantPanelProps = {
  tenant: Tenant
  tab: TenantTab
  busy: boolean
  onTab: (tab: TenantTab) => void
  onBack: () => void
  onStatus: () => void
  onFeature: (feature: string) => void
  onSeats: (seatLimit: number) => void
}

const tabs: { id: TenantTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'limits', label: 'Limits' },
  { id: 'features', label: 'Features' },
  { id: 'audit', label: 'Audit' },
]

function Meter({
  label,
  value,
  limit,
  unit = '',
}: {
  label: string
  value: number
  limit: number
  unit?: string
}) {
  const percent = Math.min(100, Math.round((value / limit) * 100))
  const tone = percent >= 85 ? 'bg-[#c55246]' : percent >= 70 ? 'bg-[#cf9034]' : 'bg-[#3b806e]'
  return (
    <div>
      <div class="flex items-center justify-between gap-3 text-xs">
        <span class="font-semibold text-[#3a4944]">{label}</span>
        <span class="text-[#596762]">
          {value.toLocaleString()}
          {unit} / {limit.toLocaleString()}
          {unit}
        </span>
      </div>
      <div
        class="mt-2 h-2 overflow-hidden rounded-full bg-[#e5eae8]"
        role="progressbar"
        aria-label={`${label} usage`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div class={`h-full rounded-full ${tone}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function Overview({ tenant }: { tenant: Tenant }) {
  return (
    <div class="grid gap-6 py-5 lg:grid-cols-2">
      <section aria-labelledby="account-heading">
        <h3 id="account-heading" class="text-xs font-bold text-[#5a6762]">
          ACCOUNT
        </h3>
        <dl class="mt-3 divide-y divide-[#e1e6e4] border-y border-[#e1e6e4]">
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-xs text-[#596762]">Owner</dt>
            <dd class="text-right text-sm font-semibold">{tenant.owner}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-xs text-[#596762]">Email</dt>
            <dd class="break-all text-right text-sm font-medium">{tenant.ownerEmail}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-xs text-[#596762]">Region</dt>
            <dd class="text-right text-sm font-medium">{tenant.region}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-xs text-[#596762]">Workspace slug</dt>
            <dd class="text-right font-mono text-xs">{tenant.slug}</dd>
          </div>
        </dl>
      </section>
      <section aria-labelledby="subscription-heading">
        <h3 id="subscription-heading" class="text-xs font-bold text-[#5a6762]">
          SUBSCRIPTION
        </h3>
        <div class="mt-3 grid grid-cols-2 gap-3">
          <div class="border-l-2 border-[#3f7c6e] pl-3">
            <p class="text-[11px] text-[#596762]">Plan</p>
            <p class="mt-1 text-sm font-semibold">{tenant.plan}</p>
          </div>
          <div class="border-l-2 border-[#d5a04c] pl-3">
            <p class="text-[11px] text-[#596762]">Monthly revenue</p>
            <p class="mt-1 text-sm font-semibold">${tenant.monthlyRevenue.toLocaleString()}</p>
          </div>
          <div class="border-l-2 border-[#6684a1] pl-3">
            <p class="text-[11px] text-[#596762]">Renewal</p>
            <p class="mt-1 text-sm font-semibold">In {tenant.renewalDays} days</p>
          </div>
          <div class="border-l-2 border-[#826b99] pl-3">
            <p class="text-[11px] text-[#596762]">Features</p>
            <p class="mt-1 text-sm font-semibold">
              {Object.values(tenant.flags).filter(Boolean).length} enabled
            </p>
          </div>
        </div>
      </section>
      <section class="lg:col-span-2" aria-labelledby="usage-heading">
        <h3 id="usage-heading" class="text-xs font-bold text-[#5a6762]">
          CURRENT USAGE
        </h3>
        <div class="mt-4 grid gap-5 sm:grid-cols-3">
          <Meter label="Seats" value={tenant.members} limit={tenant.seatLimit} />
          <Meter label="API requests" value={tenant.apiUsage} limit={tenant.apiLimit} />
          <Meter
            label="Storage"
            value={tenant.storageGb}
            limit={tenant.storageLimitGb}
            unit=" GB"
          />
        </div>
      </section>
    </div>
  )
}

function Limits({
  tenant,
  busy,
  onSeats,
}: {
  tenant: Tenant
  busy: boolean
  onSeats: (value: number) => void
}) {
  const [seatLimit, setSeatLimit] = useState(tenant.seatLimit)

  useEffect(() => setSeatLimit(tenant.seatLimit), [tenant.id, tenant.seatLimit])

  return (
    <div class="py-5">
      <div class="grid gap-4 sm:grid-cols-3">
        <div class="border border-[#dce3e0] p-4">
          <Users class="text-[#367363]" size={18} />
          <p class="mt-3 text-xs text-[#596762]">Seat utilization</p>
          <p class="mt-1 text-xl font-semibold">
            {Math.round((tenant.members / tenant.seatLimit) * 100)}%
          </p>
        </div>
        <div class="border border-[#dce3e0] p-4">
          <Gauge class="text-[#4b718f]" size={18} />
          <p class="mt-3 text-xs text-[#596762]">API utilization</p>
          <p class="mt-1 text-xl font-semibold">
            {Math.round((tenant.apiUsage / tenant.apiLimit) * 100)}%
          </p>
        </div>
        <div class="border border-[#dce3e0] p-4">
          <Database class="text-[#8b6840]" size={18} />
          <p class="mt-3 text-xs text-[#596762]">Storage utilization</p>
          <p class="mt-1 text-xl font-semibold">
            {Math.round((tenant.storageGb / tenant.storageLimitGb) * 100)}%
          </p>
        </div>
      </div>
      <div class="mt-6 border-t border-[#dfe5e2] pt-5">
        <label class="text-sm font-semibold" for="seat-limit">
          Seat limit
        </label>
        <p class="mt-1 text-xs text-[#596762]">
          The limit cannot be lower than the current {tenant.members} members.
        </p>
        <div class="mt-3 flex max-w-md gap-2">
          <input
            id="seat-limit"
            class="h-10 min-w-0 flex-1 rounded-md border border-[#c9d4cf] px-3 text-sm outline-none focus:border-[#397266]"
            type="number"
            min={tenant.members}
            value={seatLimit}
            onInput={event =>
              setSeatLimit(
                Math.max(tenant.members, Number(event.currentTarget.value) || tenant.members),
              )
            }
            disabled={busy}
          />
          <button
            class="h-10 rounded-md bg-[#2f705f] px-4 text-xs font-bold text-white disabled:bg-[#718c84]"
            type="button"
            disabled={busy || seatLimit === tenant.seatLimit}
            onClick={() => onSeats(seatLimit)}
          >
            Save limit
          </button>
        </div>
      </div>
    </div>
  )
}

function Features({
  tenant,
  busy,
  onFeature,
}: {
  tenant: Tenant
  busy: boolean
  onFeature: (feature: string) => void
}) {
  return (
    <div class="divide-y divide-[#e0e6e3] py-2">
      {Object.entries(featureLabels).map(([id, metadata]) => {
        const enabled = Boolean(tenant.flags[id])
        return (
          <div class="flex items-center justify-between gap-4 py-4">
            <div class="min-w-0">
              <p class="text-sm font-semibold">{metadata.name}</p>
              <p class="mt-1 text-xs leading-5 text-[#596762]">{metadata.description}</p>
            </div>
            <button
              class={`relative h-6 w-11 shrink-0 rounded-full transition ${enabled ? 'bg-[#347464]' : 'bg-[#aeb9b5]'}`}
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label={`${metadata.name}: ${enabled ? 'enabled' : 'disabled'}`}
              disabled={busy}
              onClick={() => onFeature(id)}
            >
              <span
                class={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${enabled ? 'left-6' : 'left-1'}`}
              />
            </button>
          </div>
        )
      })}
    </div>
  )
}

function Audit({ tenant }: { tenant: Tenant }) {
  return (
    <ol class="py-4">
      {tenant.audit.map((event, index) => (
        <li class="relative flex gap-3 pb-5 last:pb-0">
          {index < tenant.audit.length - 1 ? (
            <span
              class="absolute top-8 bottom-0 left-[15px] w-px bg-[#dce3e0]"
              aria-hidden="true"
            />
          ) : null}
          <span class="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d5dedb] bg-white text-[#397266]">
            <Activity size={14} aria-hidden="true" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-col gap-0.5 sm:flex-row sm:justify-between">
              <p class="text-sm font-semibold">{event.action}</p>
              <time
                class="text-[11px] text-[#596762]"
                dateTime={event.occurredAt}
                title={format(new Date(event.occurredAt), 'MMM d, yyyy HH:mm')}
              >
                {formatDistanceToNowStrict(new Date(event.occurredAt), { addSuffix: true })}
              </time>
            </div>
            <p class="mt-1 text-xs leading-5 text-[#596762]">{event.detail}</p>
            <p class="mt-1 text-[11px] font-semibold text-[#4a5c56]">{event.actor}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function TenantPanel({
  tenant,
  tab,
  busy,
  onTab,
  onBack,
  onStatus,
  onFeature,
  onSeats,
}: TenantPanelProps) {
  return (
    <section
      class="border border-[#d7deda] bg-white lg:h-[720px] lg:overflow-y-auto lg:rounded-md"
      aria-labelledby="tenant-title"
    >
      <div class="sticky top-0 z-10 border-b border-[#dce3e0] bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <button
          class="inline-flex items-center gap-2 text-xs font-semibold text-[#52645e] lg:hidden"
          type="button"
          onClick={onBack}
        >
          <ArrowLeft size={15} aria-hidden="true" /> Tenants
        </button>
        <div class="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between lg:mt-0">
          <div class="flex min-w-0 items-start gap-3">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#e0ece8] text-sm font-bold text-[#2e695b]">
              {tenant.initials}
            </span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 id="tenant-title" class="text-xl font-semibold">
                  {tenant.name}
                </h2>
                <span
                  class={`rounded-full px-2 py-1 text-[9px] font-bold ${tenant.status === 'restricted' ? 'bg-[#ffe5e0] text-[#963d34]' : tenant.status === 'trial' ? 'bg-[#fff0cf] text-[#7d5919]' : 'bg-[#e1efe8] text-[#2d694f]'}`}
                >
                  {tenant.status.toUpperCase()}
                </span>
              </div>
              <p class="mt-1 text-xs text-[#596762]">
                {tenant.plan} · {tenant.region} · {tenant.members} members
              </p>
            </div>
          </div>
          <button
            class={`inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-xs font-bold ${tenant.status === 'restricted' ? 'bg-[#2f705f] text-white hover:bg-[#285e50]' : 'border border-[#dda9a1] bg-[#fff6f4] text-[#923c33] hover:bg-[#ffe9e5]'}`}
            type="button"
            disabled={busy}
            onClick={onStatus}
          >
            {tenant.status === 'restricted' ? <ShieldCheck size={15} /> : <ShieldAlert size={15} />}
            {tenant.status === 'restricted' ? 'Reactivate' : 'Restrict access'}
          </button>
        </div>
        <div
          class="mt-4 grid grid-cols-4 border-t border-[#e0e6e3] pt-2"
          aria-label="Tenant sections"
        >
          {tabs.map(item => (
            <button
              class={`border-b-2 px-1 py-2 text-[11px] font-bold ${tab === item.id ? 'border-[#347464] text-[#2e695b]' : 'border-transparent text-[#596762] hover:text-[#263630]'}`}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => onTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div class="px-4 sm:px-6">
        {tab === 'overview' ? <Overview tenant={tenant} /> : null}
        {tab === 'limits' ? <Limits tenant={tenant} busy={busy} onSeats={onSeats} /> : null}
        {tab === 'features' ? <Features tenant={tenant} busy={busy} onFeature={onFeature} /> : null}
        {tab === 'audit' ? <Audit tenant={tenant} /> : null}
      </div>
      <div class="mx-4 mb-5 flex flex-wrap gap-3 border-t border-[#e0e6e3] pt-4 text-[11px] text-[#596762] sm:mx-6">
        <span class="inline-flex items-center gap-1.5">
          <Building2 size={13} /> {tenant.slug}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Mail size={13} /> {tenant.ownerEmail}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <CalendarClock size={13} /> Renews in {tenant.renewalDays} days
        </span>
      </div>
    </section>
  )
}
