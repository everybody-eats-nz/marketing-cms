import type { Access } from 'payload'

/**
 * Read access for collections with `versions.drafts`: signed-in admin users can
 * read every document (the admin UI and live preview need drafts), while
 * anonymous REST/GraphQL callers only see published ones. Without this,
 * `GET /api/<collection>` hands out never-published drafts to anyone.
 *
 * Server-side Local API reads (`payload.find` in the frontend) default to
 * `overrideAccess: true` and skip this entirely, so public routes still have to
 * filter on `_status` themselves; this only guards the HTTP APIs.
 */
export const publishedOrSignedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}
