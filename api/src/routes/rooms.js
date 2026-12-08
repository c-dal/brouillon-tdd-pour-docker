const { Router } = require("express");
const requireAuth = require("../middleware/auth");
const { listRooms } = require("../controllers/roomController");

const router = Router();

router.use(requireAuth);


/**
 * @swagger
 * /api/rooms:
 *   get:
 *     summary: Récupérer la liste des salles
 *     tags:
 *       - Salles
 *     description: >
 *       Retourne toutes les salles enregistrées dans la base de données,
 *       triées par ordre alphabétique selon leur nom.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des salles récupérée avec succès.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 rooms:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Authentification nécessaire.
 *       500:
 *         description: Erreur lors de la récupération des salles.
 */
router.get("/", listRooms);

module.exports = { roomsRouter: router };
