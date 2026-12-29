# Fiches de poche

Appli web : une élève photographie un devoir fait, une IA en tire une fiche de révision à lire ou à imprimer (A5, A6).

- `public/` : l'appli. Fiches et photos restent sur le téléphone.
- `src/worker.js` : transmet les photos à Workers AI (Cloudflare) et renvoie le texte. Rien n'est conservé.
- Coût : 0 €. Offre gratuite Cloudflare, 10 000 « neurons » par jour. Au-delà, l'IA s'arrête jusqu'au lendemain.

## Mise en ligne

1. Cloudflare > Workers & Pages > Create application > GitHub > ce dépôt > Save and Deploy.
2. Dans le Worker : Settings > Variables and Secrets > ajouter un **Secret** `CODE_FAMILLE`.
3. Sur l'iPhone : ouvrir l'adresse `workers.dev` dans Safari, Partager > Sur l'écran d'accueil, puis Réglages > Code famille.

Le code famille ne doit jamais être écrit dans ce dépôt. Chaque envoi sur `main` met l'appli à jour.

Tests : `npm test`
