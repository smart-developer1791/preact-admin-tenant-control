import { z } from 'zod'

export const tenantStatusSchema = z.enum(['active', 'trial', 'restricted'])
export const tenantPlanSchema = z.enum(['Starter', 'Growth', 'Enterprise'])

const auditFixtureSchema = z.object({
  minutesAgo: z.number().nonnegative(),
  actor: z.string(),
  action: z.string(),
  detail: z.string(),
})

const tenantFixtureSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  initials: z.string(),
  region: z.string(),
  status: tenantStatusSchema,
  plan: tenantPlanSchema,
  owner: z.string(),
  ownerEmail: z.string().email(),
  members: z.number().int().nonnegative(),
  seatLimit: z.number().int().positive(),
  apiUsage: z.number().int().nonnegative(),
  apiLimit: z.number().int().positive(),
  storageGb: z.number().nonnegative(),
  storageLimitGb: z.number().positive(),
  monthlyRevenue: z.number().nonnegative(),
  renewalDays: z.number().int().nonnegative(),
  lastActiveMinutesAgo: z.number().nonnegative(),
  flags: z.record(z.string(), z.boolean()),
  audit: z.array(auditFixtureSchema),
})

export const tenantFixtureCollectionSchema = z.object({
  tenants: z.array(tenantFixtureSchema).min(1),
})

export const auditEventSchema = z.object({
  id: z.string(),
  occurredAt: z.string().datetime(),
  actor: z.string(),
  action: z.string(),
  detail: z.string(),
})

export const tenantSchema = tenantFixtureSchema
  .omit({ lastActiveMinutesAgo: true, audit: true })
  .extend({
    lastActiveAt: z.string().datetime(),
    audit: z.array(auditEventSchema),
  })

export const tenantCollectionSchema = z.array(tenantSchema)

export type Tenant = z.infer<typeof tenantSchema>
export type TenantStatus = z.infer<typeof tenantStatusSchema>
export type TenantFilter = 'all' | TenantStatus
export type TenantTab = 'overview' | 'limits' | 'features' | 'audit'
export type TenantFixture = z.infer<typeof tenantFixtureSchema>

export const featureLabels: Record<string, { name: string; description: string }> = {
  ai_assistant: {
    name: 'AI assistant',
    description: 'Workspace drafting and summarization tools.',
  },
  advanced_exports: {
    name: 'Advanced exports',
    description: 'Scheduled and high-volume data exports.',
  },
  audit_streaming: {
    name: 'Audit streaming',
    description: 'Continuous security events to external SIEM.',
  },
  custom_roles: {
    name: 'Custom roles',
    description: 'Organization-defined permission bundles.',
  },
}

export function getTenantSummary(tenants: Tenant[]) {
  return {
    total: tenants.length,
    active: tenants.filter(tenant => tenant.status === 'active').length,
    restricted: tenants.filter(tenant => tenant.status === 'restricted').length,
    revenue: tenants.reduce((total, tenant) => total + tenant.monthlyRevenue, 0),
  }
}

export function matchesTenant(tenant: Tenant, query: string, filter: TenantFilter) {
  const normalized = query.trim().toLowerCase()
  const matchesFilter = filter === 'all' || tenant.status === filter
  const matchesQuery =
    !normalized ||
    [tenant.name, tenant.slug, tenant.owner, tenant.ownerEmail, tenant.region, tenant.plan].some(
      value => value.toLowerCase().includes(normalized),
    )
  return matchesFilter && matchesQuery
}
