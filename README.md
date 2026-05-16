# Multi-Tenant Incident Response Platform

A full-stack SaaS incident management platform built with React, Node.js, Express, Prisma, and SQLite.

---

# Features

## Authentication & Authorization

- JWT-based authentication
- Multi-tenant architecture
- Role-Based Access Control (RBAC)
- Admin / Manager / User roles

---

# Incident Management

- Create incidents
- Update incident status
- Resolve incidents
- Add comments
- Activity timeline
- Audit logs
- Search incidents
- Filter by status

---

# Multi-Tenant Isolation

Each tenant can only access:

- their own incidents
- comments
- audit logs
- users

Tenant isolation is enforced using tenantId filtering in every backend query.

Example:

```js
where: {
  tenantId: req.user.tenantId
}