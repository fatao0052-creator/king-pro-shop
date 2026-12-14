# King Pro Shop

Première version de l'application King Pro Shop, indépendante de INTELLIGENT AI.

## Déploiement
Importer ce dépôt dans Vercel puis déployer la branche main. Configurer les variables d'environnement suivantes dans Vercel :

- GOOGLE_CLIENT_ID : identifiant OAuth Web Google.
- SESSION_SECRET : secret aléatoire d'au moins 32 caractères.
- ADMIN_EMAIL : adresse Google de l'administrateur.
- GEMINI_API_KEY : clé API Gemini, uniquement côté serveur.
- GEMINI_MODEL : modèle Gemini, par défaut gemini-2.5-flash.

Après ajout des variables, redéployer le projet. Configurer le domaine Vercel dans les origines JavaScript autorisées du client OAuth Google.

## Sécurité
Le jeton Google est vérifié côté serveur. La session est signée et placée dans un cookie HttpOnly, Secure et SameSite=Lax. Le rôle admin est calculé côté serveur par comparaison avec ADMIN_EMAIL. Ne jamais publier les clés secrètes dans le navigateur.

## À terminer avant ouverture commerciale
Les paiements, le portefeuille de crédits, l'historique et les statistiques nécessitent une base de données et un prestataire de paiement. L'API de paiement reste désactivée et ne simule aucun encaissement.