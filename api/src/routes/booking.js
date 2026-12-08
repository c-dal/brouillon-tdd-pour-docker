const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const {
  checkAvailability,
  createBooking,
} = require("../controllers/bookingController");

const router = Router();

router.use(requireAuth);

/**
 * @swagger
 * /api/booking/availability:
 *   get:
 *     summary: Vérifier la disponibilité d'une salle
 *     tags:
 *       - Réservations
 *     description: Vérifie si une salle est disponible sur une période donnée.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *         description: Identifiant de la salle.
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Date et heure de début.
 *         example: "2027-01-15T09:00:00.000Z"
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Date et heure de fin.
 *         example: "2027-01-15T11:00:00.000Z"
 *     responses:
 *       200:
 *         description: La salle est disponible.
 *       400:
 *         description: Paramètres manquants ou dates invalides.
 *       401:
 *         description: Authentification nécessaire.
 *       404:
 *         description: Salle introuvable.
 *       409:
 *         description: La salle est déjà réservée sur cette période.
 *       500:
 *         description: Erreur lors de la vérification de disponibilité.
 */
router.get("/availability", checkAvailability);

/**
 * @swagger
 * /api/booking:
 *   post:
 *     summary: Créer une réservation
 *     tags:
 *       - Réservations
 *     description: >
 *       Crée une réservation pour une salle sur une période donnée.
 *       La salle doit être disponible et la date de réservation
 *       ne doit pas être dans le passé.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roomId
 *               - startDate
 *               - endDate
 *             properties:
 *               roomId:
 *                 type: string
 *                 description: Identifiant de la salle à réserver.
 *                 example: "65a123456789abcdef123456"
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 description: Date et heure de début.
 *                 example: "2027-01-15T09:00:00.000Z"
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 description: Date et heure de fin.
 *                 example: "2027-01-15T11:00:00.000Z"
 *     responses:
 *       201:
 *         description: Réservation créée avec succès.
 *       400:
 *         description: Paramètres manquants ou dates invalides.
 *       401:
 *         description: Authentification nécessaire.
 *       404:
 *         description: Salle introuvable.
 *       409:
 *         description: Salle indisponible sur cette période.
 *       500:
 *         description: Erreur lors de la création de la réservation.
 */
router.post("/", createBooking);

module.exports = { bookingRouter: router };
