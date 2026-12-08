const { Router } = require("express");
const { register, login, getMe } = require("../controllers/authController");
const requireAuth = require("../middleware/auth");

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Inscription d'un nouvel utilisateur
 *     tags:
 *       - Authentification
 *     description: >
 *       Permet de créer un nouveau compte utilisateur.
 *       L'email et le username doivent être uniques.
 *       Le mot de passe doit contenir au moins 12 caractères,
 *       une majuscule, un chiffre et un caractère spécial.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - username
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: utilisateur@example.com
 *               username:
 *                 type: string
 *                 example: userBooking
 *               password:
 *                 type: string
 *                 minLength: 12
 *                 example: MotDePasse123!
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès. Un token JWT est retourné.
 *       400:
 *         description: Données invalides ou manquantes.
 *       409:
 *         description: Email ou nom d'utilisateur déjà utilisé.
 *       500:
 *         description: Erreur interne lors de l'inscription.
 */
router.post("/register", register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Connecter un utilisateur
 *     tags:
 *       - Authentification
 *     description: Vérifie les identifiants et retourne un token JWT.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: utilisateur@example.com
 *               password:
 *                 type: string
 *                 example: MotDePasse123!
 *     responses:
 *       200:
 *         description: Connexion réussie. Retourne les informations utilisateur et un token JWT.
 *       400:
 *         description: Email ou mot de passe manquant.
 *       401:
 *         description: Email ou mot de passe incorrect.
 *       500:
 *         description: Erreur interne lors de la connexion.
 */
router.post("/login", login);
/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Récupérer le profil de l'utilisateur connecté (route de test)
 *     tags:
 *       - Authentification
 *     description: Retourne les informations de l'utilisateur authentifié grâce à son token JWT.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil utilisateur récupéré avec succès.
 *       401:
 *         description: Token JWT absent ou invalide.
 *       404:
 *         description: Utilisateur introuvable.
 *       500:
 *         description: Erreur interne du serveur.
 */
router.get("/me", requireAuth, getMe);

module.exports = { authRouter: router };
