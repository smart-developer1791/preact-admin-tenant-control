import { formatDistanceToNowStrict } from 'date-fns'
import { Search } from 'lucide-preact'
import { matchesTenant, type Tenant, type TenantFilter } from '../domain/tenants'

type TenantListProps = {
  tenants: Tenant[]
  selectedId: string
  query: string
  filter: TenantFilter
  onQuery: (query: string) => void
  onFilter: (filter: TenantFilter) => void
  onSelect: (tenant: Tenant) => void
}

const filters: { id: TenantFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'trial', label: 'Trial' },
  { id: 'restricted', label: 'Restricted' },
]

const statusStyles = {
  active: 'bg-[#e1efe8] text-[#2d694f]',
  trial: 'bg-[#fff0cf] text-[#7d5919]',
  restricted: 'bg-[#ffe5e0] text-[#963d34]',
}

export function TenantList({
  tenants,
  selectedId,
  query,
  filter,
  onQuery,
  onFilter,
  onSelect,
}: TenantListProps) {
  const visible = tenants.filter(tenant => matchesTenant(tenant, query, filter))

  return (
    <section
      class="flex min-h-0 flex-col border border-[#d7deda] bg-white lg:h-[720px] lg:rounded-md"
      aria-label="Tenant directory"
    >
      <div class="shrink-0 border-b border-[#dde4e1] p-3 sm:p-4">
        <label class="relative block" for="tenant-search">
          <span class="sr-only">Search tenants</span>
          <Search
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#5e6b67]"
            size={16}
            aria-hidden="true"
          />
          <input
            id="tenant-search"
            class="h-10 w-full rounded-md border border-[#c9d4cf] bg-[#fbfcfb] pr-3 pl-9 text-sm outline-none placeholder:text-[#73807b] focus:border-[#397266] focus:ring-2 focus:ring-[#397266]/15"
            type="search"
            placeholder="Tenant, owner, plan, or region"
            value={query}
            onInput={event => onQuery(event.currentTarget.value)}
          />
        </label>
        <div class="mt-3 grid grid-cols-4 rounded-md bg-[#ebefed] p-1" aria-label="Tenant filters">
          {filters.map(item => (
            <button
              class={`min-w-0 rounded px-1 py-2 text-[10px] font-bold transition sm:text-[11px] ${filter === item.id ? 'bg-white text-[#2e675b] shadow-sm' : 'text-[#52605b] hover:text-[#20302b]'}`}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => onFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto" aria-live="polite">
        {visible.map(tenant => (
          <button
            class={`w-full border-b border-[#e1e6e4] px-4 py-4 text-left transition last:border-b-0 hover:bg-[#f5f8f6] ${selectedId === tenant.id ? 'bg-[#edf6f3] shadow-[inset_3px_0_0_#347464]' : 'bg-white'}`}
            type="button"
            aria-current={selectedId === tenant.id ? 'true' : undefined}
            onClick={() => onSelect(tenant)}
          >
            <span class="flex items-start gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#e2ece8] text-xs font-bold text-[#2e695b]">
                {tenant.initials}
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex items-start justify-between gap-2">
                  <span class="min-w-0">
                    <span class="block truncate text-sm font-semibold text-[#22312c]">
                      {tenant.name}
                    </span>
                    <span class="mt-0.5 block truncate text-xs text-[#5d6a66]">{tenant.owner}</span>
                  </span>
                  <span
                    class={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${statusStyles[tenant.status]}`}
                  >
                    {tenant.status.toUpperCase()}
                  </span>
                </span>
                <span class="mt-3 flex items-center justify-between gap-2 text-[11px] text-[#596762]">
                  <span>
                    {tenant.plan} · {tenant.region}
                  </span>
                  <span>
                    {formatDistanceToNowStrict(new Date(tenant.lastActiveAt), { addSuffix: true })}
                  </span>
                </span>
              </span>
            </span>
          </button>
        ))}
        {!visible.length ? (
          <div class="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <p class="text-sm font-semibold text-[#2d3b36]">No tenants found</p>
            <p class="mt-1 text-xs text-[#596762]">Try another search or status filter.</p>
          </div>
        ) : null}
      </div>
      <div class="shrink-0 border-t border-[#dde4e1] px-4 py-3 text-[11px] text-[#596762]">
        Showing {visible.length} of {tenants.length} tenants
      </div>
    </section>
  )
}
