import {sqliteTable,text} from "drizzle-orm/sqlite-core";
export const requests=sqliteTable("requests",{id:text("id").primaryKey(), slot:text("slot").unique(),details:text("details").notNull()})
