import { mysqlTable as table, int, varchar, decimal, date, index, primaryKey, check, type AnyMySqlColumn, timestamp, mysqlTable } from "drizzle-orm/mysql-core";
import { user } from "./auth-schema.ts"
import { sql } from "drizzle-orm/sql/sql";
// Documentation officielle :
// https://orm.drizzle.team/docs/sql-schema-declaration#example
// https://orm.drizzle.team/docs/column-types
export const voyage = table("voyage", {
  id: int().primaryKey().autoincrement(),
  depart: varchar({ length: 255 }).notNull(),
  arrivee: varchar({ length: 255 }).notNull(),
  date: date({ mode: "date" }).notNull(),
  prix: decimal({ precision: 10, scale: 2 }).notNull(),
  placesTotales: int().notNull(),
  placesDisponibles: int().notNull(),
  // Note: Better-Auth utilise des varchar(36) pour la table user
  // contrairement aux int habituels
  conducteurId: varchar({ length: 36 }).notNull().references((): AnyMySqlColumn => user.id, { onDelete: "cascade" })
},
  (voyage) =>
    [
      index("voyages_recherche_idx").on(voyage.depart, voyage.arrivee, voyage.date)
    ]
);

export const passager = table("passager", {
  voyageid: int().notNull().references((): AnyMySqlColumn => voyage.id, { onDelete: "cascade" }),
  usagerid: varchar({ length: 36 }).notNull().references((): AnyMySqlColumn => user.id, { onDelete: "cascade" }),
  dateReservation: timestamp().notNull().defaultNow(),
  placeReservees: int().notNull().default(1)



},
  (passager) => [
    primaryKey({ columns: [passager.voyageid, passager.usagerid] })
  ]
)

export const evaluation = table("evaluation", {
  voyageid: int().notNull().references((): AnyMySqlColumn => voyage.id, { onDelete: "cascade" }),
  usagerDonneur: varchar({ length: 36 }).notNull().references((): AnyMySqlColumn => user.id, { onDelete: "cascade" }),
  usagerReceveurid: varchar({ length: 36 }).notNull().references((): AnyMySqlColumn => user.id, { onDelete: "cascade" }),
  note: int().notNull(),
  dateEvaluation: timestamp().notNull().defaultNow(),

},
  (evaluation) => [
    primaryKey({ columns :[evaluation.voyageid, evaluation.usagerReceveurid, evaluation.usagerDonneur]})
  ]
)