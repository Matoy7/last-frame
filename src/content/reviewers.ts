import data from './data.json' with { type: 'json' }

/** The team, in the order of the about page, set in the admin. The bios are the writers' own. */
export const reviewers = Object.fromEntries(data.reviewers.map(({ id, ...r }) => [id, r])) as Record<string, { name: string; bio: string }>

export type ReviewerId = string
