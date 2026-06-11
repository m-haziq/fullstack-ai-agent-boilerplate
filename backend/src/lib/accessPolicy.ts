// Deterministic access-policy helper for generated resources.
//
// The external AppContract compiler chooses a scope PER RESOURCE and the
// generated model/handler builds its Prisma `where` filter through this helper,
// so ownership/tenancy rules stay consistent across every generated resource.
//
//   owner  → filter by userId + tenantId   (private to the creating user)
//   tenant → filter by tenantId            (shared within the tenant/org)
//   public → no scoping                    (read access only, where configured)
//
// This is intentionally NOT a permissions engine — just a single, auditable
// place that maps a scope to a query filter.

export type AccessScope = 'owner' | 'tenant' | 'public';

export interface AccessContext {
  userId: number;
  tenantId: string;
}

export interface ScopeFilter {
  userId?: number;
  tenantId?: string;
}

/**
 * Build the Prisma `where` fragment that enforces an access scope.
 * Spread the result into a query's `where` (optionally alongside an `id`).
 */
export function scopeWhere(scope: AccessScope, ctx: AccessContext): ScopeFilter {
  switch (scope) {
    case 'owner':
      return { userId: ctx.userId, tenantId: ctx.tenantId };
    case 'tenant':
      return { tenantId: ctx.tenantId };
    case 'public':
      return {};
  }
}

export default { scopeWhere };
