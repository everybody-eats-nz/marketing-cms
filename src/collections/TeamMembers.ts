import type { CollectionConfig } from 'payload'
import { publishedOrSignedIn } from '../access/published-or-signed-in'
import { slugField } from '../fields/slug'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: { singular: 'Team member', plural: 'Team members' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'jobTitle', 'staffType', 'updatedAt'],
  },
  access: { read: publishedOrSignedIn },
  versions: { drafts: true },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField({ from: 'name' }),
    { name: 'jobTitle', type: 'text' },
    {
      name: 'staffType',
      type: 'select',
      hasMany: false,
      options: [
        { label: 'Board', value: 'board' },
        { label: 'Leadership', value: 'leadership' },
        { label: 'Kitchen', value: 'kitchen' },
        { label: 'Front of house', value: 'foh' },
        { label: 'Operations', value: 'operations' },
        { label: 'Volunteer', value: 'volunteer' },
      ],
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 0,
      admin: { description: 'Lower numbers appear first' },
    },
    {
      name: 'profilePicture',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Portrait, at least 1400px wide. Shown as a 4:5 portrait card, so keep the face centred.',
      },
    },
    { name: 'bioSummary', type: 'textarea' },
    { name: 'bio', type: 'richText' },
    {
      name: 'contact',
      type: 'group',
      admin: { hideGutter: true },
      fields: [
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
        { name: 'twitter', type: 'text' },
        { name: 'facebook', type: 'text' },
        { name: 'linkedin', type: 'text' },
      ],
    },
  ],
}
