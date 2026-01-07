/**
 * Application Constants
 * Shared constants used across the application
 */

// Firestore Collection Names
export const COLLECTIONS = {
  ARTICLES: 'articles',
  STAFF: 'staff',
  USERS: 'users',
  MEDIA: 'media',
  CATEGORIES: 'categories'
}

// Article Status
export const ARTICLE_STATUS = {
  DRAFT: 'Draft',
  IN_REVIEW: 'In Review',
  APPROVED: 'Approved',
  PUBLISHED: 'Published',
  ARCHIVED: 'Archived'
}

// Staff Roles
export const STAFF_ROLES = {
  WRITER: 'Writer',
  EDITOR: 'Editor',
  COPY_EDITOR: 'Copy Editor',
  ARTIST: 'Artist',
  PHOTOGRAPHER: 'Photographer',
  VIDEO_PRODUCER: 'Video Producer',
  SOCIAL_MEDIA: 'Social Media',
  SECTION_LEADER: 'Section Leader'
}

export const AVAILABLE_ROLES = Object.values(STAFF_ROLES)

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  EDITOR: 'editor',
  WRITER: 'writer',
  VIEWER: 'viewer'
}

// Article Categories
export const CATEGORIES = {
  NEWS: 'News',
  SPORTS: 'Sports',
  FEATURES: 'Features',
  ARTS_ENTERTAINMENT: 'Arts & Entertainment',
  OPINION: 'Opinion',
  PATTON_PAGES: 'Patton Pages',
  PODCAST: 'Podcast'
}

// Storage Paths
export const STORAGE_PATHS = {
  ARTICLES: 'articles',
  MEDIA: 'media',
  PROFILES: 'profiles',
  THUMBNAILS: 'thumbnails'
}

// Workflow States
export const WORKFLOW_STATES = {
  ASSIGNED: 'Assigned',
  WRITING: 'Writing',
  REVISION: 'Revision',
  EDITING: 'Editing',
  COPY_EDIT: 'Copy Edit',
  LAYOUT: 'Layout',
  FINAL_REVIEW: 'Final Review',
  READY_TO_PUBLISH: 'Ready to Publish',
  PUBLISHED: 'Published'
}
