const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const { getHistory } = require("../controllers/historyController");
const { cancelBooking } = require("../controllers/bookingController");

const router = Router();

/**
 * @swagger
 * /api/history:
 *   get:
 *     summary: Récupérer l'historique des réservations
 *     tags:
 *       - Historique
 *     description: Retourne l'historique des réservations de l'utilisateur connecté.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Historique récupéré avec succès.
 *       401:
 *         description: Authentification nécessaire.
 *       500:
 *         description: Erreur lors de la récupération de l'historique.
 */
router.get("/", getHistory);

/**
 * @swagger
 * /api/history/{bookingId}:
 *   delete:
 *     summary: Annuler une réservation
 *     tags:
 *       - Historique
 *     description: Annule une réservation à partir de son identifiant.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Identifiant de la réservation à annuler.
 *     responses:
 *       200:
 *         description: Réservation annulée avec succès.
 *       400:
 *         description: Identifiant de réservation invalide.
 *       401:
 *         description: Authentification nécessaire.
 *       404:
 *         description: Réservation introuvable.
 *       500:
 *         description: Erreur lors de l'annulation.
 */
router.delete("/:bookingId", cancelBooking);

router.delete("/:bookingId", cancelBooking);

module.exports = { historyRouter: router };
