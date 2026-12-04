import { Router } from 'express';
import bonjourRoutes from './bonjour.ts';
import routevoyage from './voyage.ts';

const router = Router();

// --- DÉBUT DÉFINITIONS DES ROUTES  ---

router.use('/bonjour', bonjourRoutes);

router.use('/voyages', routevoyage);

// --- FIN DES DÉFINITIONS DES ROUTES ---

export default router;