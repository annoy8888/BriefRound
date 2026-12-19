import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const feedback=sqliteTable('feedback',{
 id:integer('id').primaryKey({autoIncrement:true}),
 submitted:text('submitted').notNull(),
 item:text('item').notNull(),
 rating:integer('rating').notNull(),
 again:text('again').notNull(),
 topic:text('topic').notNull(),
 note:text('note').notNull()
})
