import {
  mysqlTable,
  int,
  bigint,
  smallint,
  varchar,
  text,
  decimal,
  datetime,
  timestamp,
  primaryKey,
  foreignKey,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

// =========================================
// 1. TABLES SANS CLÉS ÉTRANGÈRES
// =========================================

export const client = mysqlTable("client", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 60 }).notNull(),
  adresse: varchar("adresse", { length: 100 }),
  email: varchar("email", { length: 50 }),
  numTelephone: varchar("num_telephone", { length: 15 }),
});

export const listeAppareils = mysqlTable("liste_appareils", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 30 }),
  type: varchar("type", { length: 30 }),
});

export const typeFichier = mysqlTable("type_fichier", {
  id: int("id").autoincrement().primaryKey(),
  type: varchar("type", { length: 10 }).notNull(),
});

export const typeEspece = mysqlTable("type_espece", {
  id: int("id").autoincrement().primaryKey(),
  type: varchar("type", { length: 30 }).notNull(),
});

export const sousEspece = mysqlTable("sous_espece", {
  id: int("id").autoincrement().primaryKey(),
  sousEspece: varchar("sous_espece", { length: 50 }),
});

export const listeMilieu = mysqlTable("liste_milieu", {
  id: int("id").autoincrement().primaryKey(),
  nomMilieu: varchar("nom_milieu", { length: 30 }),
});

export const typeDetection = mysqlTable("type_detection", {
  id: int("id").autoincrement().primaryKey(),
  type: varchar("type", { length: 20 }).notNull(),
});

// =========================================
// 2. TABLES AVEC CLÉS ÉTRANGÈRES DE PREMIER NIVEAU
// =========================================

export const projet = mysqlTable(
  "projet",
  {
    id: int("id").autoincrement().primaryKey(),
    nom: varchar("nom", { length: 60 }).notNull(),
    clientId: int("client_id").notNull(),
  },
  (t) => [
    foreignKey({
      name: "fk_client_projet",
      columns: [t.clientId],
      foreignColumns: [client.id],
    }),
  ]
);

export const station = mysqlTable("station", {
  id: int("id").autoincrement().primaryKey(),
  nomStation: varchar("nom_station", { length: 100 }).notNull(),
  latitude: decimal("latitude", { precision: 9, scale: 6 }),
  longitude: decimal("longitude", { precision: 9, scale: 6 }),
});

export const espece = mysqlTable(
  "espece",
  {
    id: int("id").autoincrement().primaryKey(),
    nomCommun: varchar("nom_commun", { length: 100 }).notNull(),
    nomScientifique: varchar("nom_scientifique", { length: 150 }),
    codeEspece: varchar("code_espece", { length: 10 }),
    typeEspeceId: int("type_espece_id").notNull(),
    sousEspeceId: int("sous_espece_id"),
  },
  (t) => [
    foreignKey({
      name: "fk_espece_type",
      columns: [t.typeEspeceId],
      foreignColumns: [typeEspece.id],
    }),
    foreignKey({
      name: "fk_espece_sous_espece",
      columns: [t.sousEspeceId],
      foreignColumns: [sousEspece.id],
    }),
  ]
);

// =========================================
// 3. MILIEUX DES STATIONS
// =========================================

export const milieuPrincipal = mysqlTable(
  "milieu_principal",
  {
    stationId: int("station_id").primaryKey(),
    milieuId: int("milieu_id").notNull(),
  },
  (t) => [
    foreignKey({
      name: "fk_principal_station",
      columns: [t.stationId],
      foreignColumns: [station.id],
    }),
    foreignKey({
      name: "fk_principal_milieu",
      columns: [t.milieuId],
      foreignColumns: [listeMilieu.id],
    }),
  ]
);

export const milieuSecondaire = mysqlTable(
  "milieu_secondaire",
  {
    stationId: int("station_id").notNull(),
    milieuId: int("milieu_id").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.stationId, t.milieuId] }),
    foreignKey({
      name: "fk_secondaire_station",
      columns: [t.stationId],
      foreignColumns: [station.id],
    }),
    foreignKey({
      name: "fk_secondaire_milieu",
      columns: [t.milieuId],
      foreignColumns: [listeMilieu.id],
    }),
  ]
);

// =========================================
// 4. ÉQUIPEMENT ET FICHIERS SOURCES
// =========================================

export const appareil = mysqlTable(
  "appareil",
  {
    id: int("id").autoincrement().primaryKey(),
    projetId: int("projet_id").notNull(),
    stationId: int("station_id").notNull(),
    listeAppareilsId: int("liste_appareils_id").notNull(),
  },
  (t) => [
    foreignKey({
      name: "fk_appareil_projet",
      columns: [t.projetId],
      foreignColumns: [projet.id],
    }),
    foreignKey({
      name: "fk_appareil_station",
      columns: [t.stationId],
      foreignColumns: [station.id],
    }),
    foreignKey({
      name: "fk_appareil_liste",
      columns: [t.listeAppareilsId],
      foreignColumns: [listeAppareils.id],
    }),
  ]
);

export const fichierSource = mysqlTable(
  "fichier_source",
  {
    id: int("id").autoincrement().primaryKey(),
    nom: varchar("nom", { length: 255 }).notNull(),
    chemin: text("chemin").notNull(),
    typeFichierId: int("type_fichier_id"),
    taille: bigint("taille", { mode: "number" }),
    dureeSecondes: decimal("duree_secondes", { precision: 10, scale: 3 }),
    heureEnregistrement: datetime("heure_enregistrement"),
    heureTeleversement: timestamp("heure_televersement").defaultNow(),
    appareilId: int("appareil_id"),
  },
  (t) => [
    foreignKey({
      name: "fk_source_appareil",
      columns: [t.appareilId],
      foreignColumns: [appareil.id],
    }),
    foreignKey({
      name: "fk_type_source",
      columns: [t.typeFichierId],
      foreignColumns: [typeFichier.id],
    }),
  ]
);

// =========================================
// 5. ANALYSE IA ET DÉTECTIONS
// =========================================

export const analyseIa = mysqlTable(
  "analyse_ia",
  {
    id: int("id").autoincrement().primaryKey(),
    fichierSourceId: int("fichier_source_id").notNull(),
    nomModele: varchar("nom_modele", { length: 100 }),
    nomVersion: varchar("nom_version", { length: 50 }),
    debutAnalyse: timestamp("debut_analyse"),
    finAnalyse: timestamp("fin_analyse"),
    statusAnalyse: varchar("status_analyse", { length: 30 }),
  },
  (t) => [
    foreignKey({
      name: "fk_source_analyse",
      columns: [t.fichierSourceId],
      foreignColumns: [fichierSource.id],
    }),
  ]
);

export const detection = mysqlTable(
  "detection",
  {
    id: int("id").autoincrement().primaryKey(),
    analyseIaId: int("analyse_ia_id").notNull(),
    especeId: int("espece_id").notNull(),
    debutSeconds: decimal("debut_seconds", { precision: 10, scale: 3 }).notNull(),
    finSeconds: decimal("fin_seconds", { precision: 10, scale: 3 }).notNull(),
    confiance: decimal("confiance", { precision: 5, scale: 4 }),
    typeDetectionId: int("type_detection_id"),
    heureDetection: timestamp("heure_detection").defaultNow(),
  },
  (t) => [
    foreignKey({
      name: "fk_detection_analysis",
      columns: [t.analyseIaId],
      foreignColumns: [analyseIa.id],
    }),
    foreignKey({
      name: "fk_espece_detectee",
      columns: [t.especeId],
      foreignColumns: [espece.id],
    }),
    foreignKey({
      name: "fk_detection_type",
      columns: [t.typeDetectionId],
      foreignColumns: [typeDetection.id],
    }),
  ]
);

export const fichierAnalyse = mysqlTable(
  "fichier_analyse",
  {
    id: int("id").autoincrement().primaryKey(),
    detectionId: int("detection_id").notNull(),
    cheminFichier: text("chemin_fichier").notNull(),
    dureeSeconds: decimal("duree_seconds", { precision: 10, scale: 3 }),
    heureCreation: timestamp("heure_creation").defaultNow(),
  },
  (t) => [
    foreignKey({
      name: "fk_clip_detection",
      columns: [t.detectionId],
      foreignColumns: [detection.id],
    }),
  ]
);

// =========================================
// 6. DONNÉES MÉTÉO
// =========================================

export const meteo = mysqlTable(
  "meteo",
  {
    id: int("id").autoincrement().primaryKey(),
    stationId: int("station_id").notNull(),
    dateHeure: datetime("date_heure")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    vitesseVent: decimal("vitesse_vent", { precision: 7, scale: 3 }),
    vitesseVentMax: decimal("vitesse_vent_max", { precision: 7, scale: 3 }),
    pulseCount: int("pulse_count"),
    quantitePluie: decimal("quantite_pluie", { precision: 7, scale: 3 }),
    directionVent: smallint("direction_vent"),
    voltageBatterie: decimal("voltage_batterie", { precision: 6, scale: 3 }),
    temperature: decimal("temperature", { precision: 5, scale: 2 }),
    humidite: decimal("humidite", { precision: 5, scale: 2 }),
    pressionBarometrique: decimal("pression_barometrique", { precision: 7, scale: 2 }),
  },
  (t) => [
    foreignKey({
      name: "fk_meteo_station",
      columns: [t.stationId],
      foreignColumns: [station.id],
    }),
  ]
);
