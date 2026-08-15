import { useSignal } from '@preact/signals'
import { useEffect, useMemo, useState } from 'preact/hooks'
import {
  Building2,
  CircleDollarSign,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-preact'
import { TenantList } from './components/tenant-list'
import { TenantPanel } from './components/tenant-panel'
import { getTenantSummary, type Tenant, type TenantFilter, type TenantTab } from './domain/tenants'
import {
  listTenants,
  resetTenantDemo,
  setTenantStatus,
  toggleTenantFeature,
  updateSeatLimit,
} from './services/mock-tenant-api'

type Toast = { tone: 'success' | 'error' | 'info'; text: string }

const metrics = [
  { key: 'total', label: 'Organizations', icon: Building2 },
  { key: 'active', label: 'Active tenants', icon: ShieldCheck },
  { key: 'restricted', label: 'Need review', icon: ShieldAlert },
] as const

export function App() {
  const query = useSignal('')
  const filter = useSignal<TenantFilter>('all')
  const activeTab = useSignal<TenantTab>('overview')
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [mobilePanel, setMobilePanel] = useState<'list' | 'detail'>('list')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [confirmStatus, setConfirmStatus] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)

  useEffect(() => {
    void listTenants()
      .then(items => {
        setTenants(items)
        setSelectedId(items[0]?.id ?? '')
      })
      .catch(error =>
        setToast({
          tone: 'error',
          text: error instanceof Error ? error.message : 'Tenant data could not be loaded.',
        }),
      )
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const selected = useMemo(
    () => tenants.find(tenant => tenant.id === selectedId) ?? tenants[0] ?? null,
    [selectedId, tenants],
  )
  const summary = getTenantSummary(tenants)

  const mutate = async (task: () => Promise<Tenant[]>, message: string) => {
    setBusy(true)
    try {
      setTenants(await task())
      setToast({ tone: 'success', text: message })
    } catch (error) {
      setToast({
        tone: 'error',
        text: error instanceof Error ? error.message : 'The tenant action could not be completed.',
      })
    } finally {
      setBusy(false)
    }
  }

  const selectTenant = (tenant: Tenant) => {
    setSelectedId(tenant.id)
    activeTab.value = 'overview'
    setMobilePanel('detail')
  }

  const applyStatus = async () => {
    if (!selected) return
    const nextStatus = selected.status === 'restricted' ? 'active' : 'restricted'
    setConfirmStatus(false)
    await mutate(
      () => setTenantStatus(selected.id, nextStatus),
      nextStatus === 'restricted' ? 'Tenant access was restricted.' : 'Tenant access was restored.',
    )
  }

  const reset = async () => {
    await mutate(resetTenantDemo, 'The sample tenant catalog was restored.')
    query.value = ''
    filter.value = 'all'
    activeTab.value = 'overview'
  }

  return (
    <div class="min-h-screen bg-[#f0f3f1]">
      <header class="border-b border-[#28443e] bg-[#17332e] text-white">
        <div class="mx-auto flex min-h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div class="flex items-center gap-3">
            <span class="flex h-9 w-9 items-center justify-center rounded-md bg-[#e4b35d] text-[#17332e]">
              <Building2 size={18} aria-hidden="true" />
            </span>
            <div>
              <p class="text-sm font-semibold">Northstar Control</p>
              <p class="text-[11px] text-white/65">Tenant administration</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              class="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white/75 hover:bg-white/8"
              type="button"
              disabled={busy}
              onClick={() => void reset()}
              title="Restore sample tenants"
              aria-label="Restore sample tenants"
            >
              <RefreshCw class={busy ? 'animate-spin' : ''} size={16} />
            </button>
            <div class="ml-1 flex items-center gap-2 border-l border-white/15 pl-3">
              <span class="flex h-8 w-8 items-center justify-center rounded-full bg-[#dcece7] text-xs font-bold text-[#286254]">
                AM
              </span>
              <div class="hidden md:block">
                <p class="text-xs font-semibold">Alex Morgan</p>
                <p class="text-[10px] text-white/65">Platform admin</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section class="border-b border-[#d9e1de] bg-white" aria-labelledby="page-title">
        <div class="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
          <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p class="text-xs font-bold text-[#347464]">PLATFORM OPERATIONS</p>
              <h1 id="page-title" class="mt-1 text-2xl font-semibold sm:text-3xl">
                Tenant control center
              </h1>
              <p class="mt-1 text-sm text-[#596762]">
                Review account health, capacity, features, and administrative history.
              </p>
            </div>
            <p class="text-xs font-medium text-[#53615c]">Last synchronized just now</p>
          </div>
          <div class="mt-5 grid overflow-hidden rounded-md border border-[#d9e1de] bg-[#f8faf9] sm:grid-cols-4">
            {metrics.map(({ key, label, icon: Icon }) => (
              <div class="flex min-h-20 items-center gap-3 border-b border-[#d9e1de] px-4 py-3 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
                <span class="flex h-9 w-9 items-center justify-center rounded-md bg-white text-[#347464] shadow-sm ring-1 ring-[#d9e1de]">
                  <Icon size={17} />
                </span>
                <div>
                  <p class="text-xl font-semibold">{summary[key]}</p>
                  <p class="text-xs text-[#53615c]">{label}</p>
                </div>
              </div>
            ))}
            <div class="flex min-h-20 items-center gap-3 px-4 py-3">
              <span class="flex h-9 w-9 items-center justify-center rounded-md bg-white text-[#976c28] shadow-sm ring-1 ring-[#d9e1de]">
                <CircleDollarSign size={17} />
              </span>
              <div>
                <p class="text-xl font-semibold">${summary.revenue.toLocaleString()}</p>
                <p class="text-xs text-[#53615c]">Monthly revenue</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main class="mx-auto w-full max-w-[1440px] py-0 sm:px-6 sm:py-6 lg:px-8">
        {loading ? (
          <div
            class="flex min-h-[560px] items-center justify-center border border-[#d7deda] bg-white sm:rounded-md"
            aria-busy="true"
          >
            <div class="text-center">
              <Loader2 class="mx-auto animate-spin text-[#347464]" size={25} />
              <p class="mt-3 text-sm text-[#596762]">Loading tenant catalog…</p>
            </div>
          </div>
        ) : (
          <div class="grid gap-4 lg:grid-cols-[370px_minmax(0,1fr)]">
            <div class={mobilePanel === 'list' ? 'block' : 'hidden lg:block'}>
              <TenantList
                tenants={tenants}
                selectedId={selected?.id ?? ''}
                query={query.value}
                filter={filter.value}
                onQuery={value => (query.value = value)}
                onFilter={value => (filter.value = value)}
                onSelect={selectTenant}
              />
            </div>
            <div class={mobilePanel === 'detail' ? 'block' : 'hidden lg:block'}>
              {selected ? (
                <TenantPanel
                  tenant={selected}
                  tab={activeTab.value}
                  busy={busy}
                  onTab={value => (activeTab.value = value)}
                  onBack={() => setMobilePanel('list')}
                  onStatus={() => setConfirmStatus(true)}
                  onFeature={feature =>
                    void mutate(
                      () => toggleTenantFeature(selected.id, feature),
                      'Feature configuration updated.',
                    )
                  }
                  onSeats={value =>
                    void mutate(() => updateSeatLimit(selected.id, value), 'Seat limit updated.')
                  }
                />
              ) : null}
            </div>
          </div>
        )}
      </main>

      <footer class="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-5 text-[11px] text-[#596762] sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <p>Northstar Control · Administrative changes are audited</p>
        <p>All organizations and events are synthetic.</p>
      </footer>

      {confirmStatus && selected ? (
        <div
          class="fixed inset-0 z-40 flex items-center justify-center bg-[#15231f]/60 p-4"
          role="presentation"
          onMouseDown={event => {
            if (event.currentTarget === event.target && !busy) setConfirmStatus(false)
          }}
        >
          <section
            class="w-full max-w-md rounded-md border border-[#d6dedb] bg-white shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-dialog-title"
          >
            <div class="flex items-start gap-3 border-b border-[#dfe5e2] p-5">
              <span
                class={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${selected.status === 'restricted' ? 'bg-[#e1efe8] text-[#2d694f]' : 'bg-[#ffe5e0] text-[#963d34]'}`}
              >
                {selected.status === 'restricted' ? (
                  <ShieldCheck size={18} />
                ) : (
                  <ShieldAlert size={18} />
                )}
              </span>
              <div class="min-w-0 flex-1">
                <h2 id="status-dialog-title" class="text-base font-semibold">
                  {selected.status === 'restricted'
                    ? `Reactivate ${selected.name}?`
                    : `Restrict ${selected.name}?`}
                </h2>
                <p class="mt-1.5 text-sm leading-6 text-[#596762]">
                  {selected.status === 'restricted'
                    ? 'Members regain normal workspace access immediately.'
                    : 'Interactive access is suspended while retained data and billing remain unchanged.'}
                </p>
              </div>
              <button
                class="flex h-8 w-8 items-center justify-center rounded-md text-[#596762] hover:bg-[#edf1ef]"
                type="button"
                onClick={() => setConfirmStatus(false)}
                aria-label="Close confirmation"
              >
                <X size={17} />
              </button>
            </div>
            <div class="flex flex-col-reverse gap-2 bg-[#f7f9f8] p-4 sm:flex-row sm:justify-end">
              <button
                class="h-10 rounded-md border border-[#c9d3cf] bg-white px-4 text-sm font-semibold"
                type="button"
                onClick={() => setConfirmStatus(false)}
              >
                Cancel
              </button>
              <button
                class={`inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold text-white ${selected.status === 'restricted' ? 'bg-[#2f705f]' : 'bg-[#a44137]'}`}
                type="button"
                onClick={() => void applyStatus()}
              >
                {selected.status === 'restricted' ? 'Reactivate tenant' : 'Restrict access'}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {toast ? (
        <div
          class="fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-md border border-[#acd0c2] bg-white px-4 py-3 text-sm font-medium text-[#2d694f] shadow-xl"
          role="status"
          aria-live="polite"
        >
          <ShieldCheck class="mt-0.5 shrink-0" size={17} />
          <span class="min-w-0 flex-1">{toast.text}</span>
          <button
            class="flex h-6 w-6 items-center justify-center rounded hover:bg-black/5"
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ) : null}
    </div>
  )
}
