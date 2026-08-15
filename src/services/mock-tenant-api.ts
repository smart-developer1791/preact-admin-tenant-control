import { del, get, set } from 'idb-keyval'
import {
  tenantCollectionSchema,
  tenantFixtureCollectionSchema,
  type Tenant,
  type TenantFixture,
  type TenantStatus,
} from '../domain/tenants'

const STORAGE_KEY = 'northstar-tenant-control-v1'
const wait = (milliseconds: number) => new Promise(resolve => setTimeout(resolve, milliseconds))

function hydrateTenant(fixture: TenantFixture, now: number): Tenant {
  return {
    ...fixture,
    lastActiveAt: new Date(now - fixture.lastActiveMinutesAgo * 60 * 1000).toISOString(),
    audit: fixture.audit.map((event, index) => ({
      id: `${fixture.id}-audit-${index + 1}`,
      occurredAt: new Date(now - event.minutesAgo * 60 * 1000).toISOString(),
      actor: event.actor,
      action: event.action,
      detail: event.detail,
    })),
  }
}

async function loadFixture() {
  const response = await fetch('/sample-tenants.json')
  if (!response.ok) throw new Error('The sample tenant catalog could not be loaded.')
  const fixture = tenantFixtureCollectionSchema.parse(await response.json())
  const now = Date.now()
  return fixture.tenants.map(tenant => hydrateTenant(tenant, now))
}

async function readTenants() {
  const saved = tenantCollectionSchema.safeParse(await get(STORAGE_KEY))
  if (saved.success) return saved.data
  const tenants = await loadFixture()
  await set(STORAGE_KEY, tenants)
  return tenants
}

async function commit(update: (tenants: Tenant[]) => Tenant[]) {
  const tenants = tenantCollectionSchema.parse(update(await readTenants()))
  await set(STORAGE_KEY, tenants)
  return tenants
}

function audit(tenant: Tenant, action: string, detail: string): Tenant['audit'] {
  return [
    {
      id: crypto.randomUUID(),
      occurredAt: new Date().toISOString(),
      actor: 'Alex Morgan',
      action,
      detail,
    },
    ...tenant.audit,
  ]
}

export async function listTenants() {
  await wait(480)
  return readTenants()
}

export async function setTenantStatus(tenantId: string, status: TenantStatus) {
  await wait(620)
  return commit(tenants =>
    tenants.map(tenant =>
      tenant.id === tenantId
        ? {
            ...tenant,
            status,
            audit: audit(
              tenant,
              status === 'restricted' ? 'Tenant restricted' : 'Tenant reactivated',
              status === 'restricted'
                ? 'Interactive access was restricted while billing and data retention remain active.'
                : 'Normal workspace access was restored by an administrator.',
            ),
          }
        : tenant,
    ),
  )
}

export async function toggleTenantFeature(tenantId: string, feature: string) {
  await wait(380)
  return commit(tenants =>
    tenants.map(tenant => {
      if (tenant.id !== tenantId) return tenant
      const enabled = !tenant.flags[feature]
      return {
        ...tenant,
        flags: { ...tenant.flags, [feature]: enabled },
        audit: audit(
          tenant,
          enabled ? 'Feature enabled' : 'Feature disabled',
          `${feature.replaceAll('_', ' ')} was ${enabled ? 'enabled' : 'disabled'}.`,
        ),
      }
    }),
  )
}

export async function updateSeatLimit(tenantId: string, seatLimit: number) {
  await wait(440)
  return commit(tenants =>
    tenants.map(tenant =>
      tenant.id === tenantId
        ? {
            ...tenant,
            seatLimit,
            audit: audit(tenant, 'Seat limit changed', `Seat capacity changed to ${seatLimit}.`),
          }
        : tenant,
    ),
  )
}

export async function resetTenantDemo() {
  await wait(360)
  await del(STORAGE_KEY)
  const tenants = await loadFixture()
  await set(STORAGE_KEY, tenants)
  return tenants
}
