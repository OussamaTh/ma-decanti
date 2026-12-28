# My Decanti — boutique de décants (Next.js)

## Installation
```bash
npm install
cp .env.example .env      # puis modifiez ADMIN_PASSWORD, AUTH_SECRET, NEXT_PUBLIC_WHATSAPP
npx prisma db push        # crée la base SQLite (prisma/dev.db)
npm run dev
```
- Site : http://localhost:3000
- Admin : http://localhost:3000/admin

## Production (VPS / serveur Node)
```bash
npm run build && npm start
```
Les images sont enregistrées dans `public/uploads` (chemins stockés en base). Conservez ce dossier et `prisma/dev.db` lors des déploiements.
⚠️ Sur Vercel/Netlify le disque est en lecture seule : utilisez un VPS (ou passez à un stockage cloud).

## Mise à jour : packs
Après avoir ajouté les packs, mettez la base à jour :
```bash
npx prisma db push
```
Les packs se gèrent dans l'admin : `/admin/packs`.

## Commande
Chaque fiche produit et chaque pack a un bouton « Commander sur WhatsApp » qui envoie un message pré-rempli (nom du décant, format et prix, ou contenu du pack et prix).
La connexion admin utilise `ADMIN_USERNAME` et `ADMIN_PASSWORD` définis dans `.env`.

## Mise à jour : frais de livraison
Ajoutez la colonne en base avec :
```bash
npx prisma db push
```
Chaque produit et chaque pack a un champ « Frais de livraison » : vide = prix final, 0 = livraison incluse, sinon le montant s'ajoute au prix (ex : 40 + 19 = 59 MAD) et apparaît dans le message WhatsApp.

## Popup de confidentialité et messages bilingues
- Un popup s'affiche à la première visite (composant `PrivacyNotice.tsx`). Son état « déjà vu » reste uniquement dans le navigateur du visiteur. Pour le revoir en test : DevTools > Application > Local Storage > supprimer `decanti-privacy-seen`.
- Les messages de commande sont en français puis en arabe, avec la phrase de confirmation (« Confirmer » / « تأكيد »). Les textes sont dans `src/lib/utils.ts`.

## Déploiement sur Vercel
1. Pousser le projet sur GitHub et l'importer dans Vercel.
2. Storage > Prisma Postgres : connecter la base au projet (préfixe vide, pour obtenir `DATABASE_URL`).
3. Storage > Blob : créer un store et le connecter au projet (crée `BLOB_READ_WRITE_TOKEN`).
4. Settings > Environment Variables : ajouter `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `AUTH_SECRET`, `NEXT_PUBLIC_WHATSAPP`.
5. Redéployer. Le build crée les tables automatiquement (`prisma db push`).

## Version 2 : nouveautés
- Carrousel de la page d'accueil, géré dans l'admin (`/admin/carrousel`).
- Décant offert (10 ml) dans un pack : section « Décant offert » du formulaire de pack.
- Case « Activer la livraison » sur chaque parfum et chaque pack : affiche « Livraison partout au Maroc à partir de 29 DH ». Le texte se modifie dans `src/lib/utils.ts` (`SHIPPING_TEXT`).
- Lien Instagram dans la barre de navigation et le pied de page (`INSTAGRAM_URL` dans `src/lib/utils.ts`).
- Animations d'apparition et effets au survol (désactivés si le visiteur a réduit les animations dans son système).

### Commandes après la mise à jour
```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```
Sur Vercel, `npm run build` exécute déjà `prisma generate` et `prisma db push` automatiquement.
