import { Router } from 'express';
import verifierAuth from '../middleware/verifierAuth.ts';
import { creervoyage, recherchervoyage } from '../controllers/voyage.ts';
import { z } from 'zod';
import { sanitizeZod } from '../middleware/sanitizeZod.ts';
 
 
// --- 1. LES RÉGLES DE VALIDATION DES ROUTES (SÉCURITÉ) ---
// RÈGLE IMPORTANTE EN SÉCURITÉ - NEVER TRUST USER INPUT
// Vous devez définir des schémas Zod et les appeler dans vos route pour
// vous protéger contre les injections SQL ou XSS
const voyageSchema = z.object({
  depart: z.string().min(1, "Le départ est obligatoire").max(100),
  arrivee: z.string().min(1, "L'arrivée est obligatoire").max(100),
  date: z.iso.date("Date invalide"),
  prix: z.coerce.number().min(0, "Le prix doit être positif").max(100, "Le prix ne peut pas dépasser 100"),
  places: z.coerce.number().positive("Le nombre maximum de passagers doit être positif").max(20, "")
}).strict()

const rechercherSchema = z.object({
  depart: z.string().max(100).default(''),
  arrivee : z.string().max(100).default(''),
  date : z.string().default('')
})
// Très important de mettre strict() pour éviter les attaques par injections
 
// --- 2. LES ROUTES ---
const router = Router();
 
// L'authentification est gérée part token (Azure AD) : middleware verifierAuth.ts
// Les tokens sont validés par le middleware verifierAuth.ts sur les routes protégées
 
// body : formulaire
router.get("/", verifierAuth, sanitizeZod({query : rechercherSchema}), recherchervoyage)
router.post("/", verifierAuth, sanitizeZod({ body: voyageSchema }), creervoyage)
 
export default router;
 