import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export const maps = sqliteTable('maps', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull(),
  title: text('title').notNull(),
  document: text('document').notNull(),
  version: integer('version').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [index('maps_owner_updated').on(table.ownerId, table.updatedAt)]);
