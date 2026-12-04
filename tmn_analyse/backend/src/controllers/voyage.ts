import type { Response, NextFunction } from 'express';
import type { AuthRequest } from "../middleware/verifierAuth.ts";
import { bd } from '../database/bd.ts';
import { voyage } from '../database/schema.ts';
import { number } from 'zod';
import { eq } from 'drizzle-orm';
import { and } from 'drizzle-orm';
import { asc, gte } from 'drizzle-orm';
// POST /api/voyage
export const creervoyage = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const { id: idusager, nom, email, role } = req.authUsager!;
  const { depart, arrivee, date, prix, places } = req.body
  try {
    await bd.insert(voyage).values({
      depart,
      arrivee,
      date: new Date(date),
      prix: Number(prix).toFixed(2),
      placesDisponibles: Number(places),
      placesTotales: Number(places),
      conducteurId: idusager

    })
    return res.status(201).json({ message: "Travail terminé!" })
  }

  catch (erreur) {
    return res.status(400).json({ erreur })
  }
};

export const recherchervoyage = async (req: AuthRequest, res: Response, next: NextFunction) => {

  try {
    const conditions = []
    console.log("recherche de caca")

    if (req.query.depart) {
      conditions.push(eq(voyage.depart, String(req.query.depart)))
    }
    if (req.query.arrivee) {
      conditions.push(eq(voyage.arrivee, String(req.query.arrivee)))
    }
    if (req.query.date) {
      conditions.push(eq(voyage.date, new Date(String(req.query.date))))
    }

    conditions.push(gte(voyage.placesDisponibles, 1))

    const tableauVoyages = await bd
      .select()
      .from(voyage)
      .where(
        and(
          ...conditions
        )
      )
      .orderBy(asc(voyage.date), asc(voyage.id))

    return res.status(200).json(tableauVoyages)
  }

  catch (erreur) {
    return res.status(400).json(erreur)
  }
};