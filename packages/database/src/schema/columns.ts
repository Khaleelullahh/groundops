import { sql } from "drizzle-orm";
import { customType, timestamp, uuid } from "drizzle-orm/pg-core";

export const id = () =>
  uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`);

export const timestamptz = () => timestamp({ withTimezone: true, mode: "date" });

export const createdAt = () => timestamptz().defaultNow().notNull();

export const updatedAt = () =>
  timestamptz()
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date());

/** Case-insensitive text (requires the `citext` extension). */
export const citext = customType<{ data: string }>({ dataType: () => "citext" });
