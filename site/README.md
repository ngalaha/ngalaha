# Site Génie Civil Pro

Site vitrine de vente des livres de Pierre Ngalaha (RDM et béton armé).
Pur HTML/CSS/JS, sans outil de build : on peut l'héberger tel quel (GitHub Pages, Netlify, Vercel, OVH…).

- `index.html` : le contenu (textes, prix, liens d'achat)
- `styles.css` : le graphisme
- `app.js` : les animations et la poutre interactive (calcul réel des réactions, de la déformée et du moment)
- `narration.js` : le bouton « Écouter » et le lecteur audio des pages (fichiers dans `audio/lecture/`, textes et outils dans `../narration/`)
- Fractions : toujours empilées (numérateur, barre horizontale, dénominateur), jamais avec une barre oblique. Après avoir ajouté une formule, lancer `python3 outils/fractions.py site/*.html` ; dans les scripts, utiliser la fonction `fr(num, dén)` de `courses.js`. Les unités (kN/m, cm²/m) et les classes de béton (C25/30) gardent leur barre oblique.

## Vidéos, réseaux sociaux et contact
Tout se règle dans **`config.js`** :
- `videos` : une ligne par vidéo (titre, catégorie, lien YouTube ou Facebook, durée). La section Vidéos s'affiche dès la première vidéo.
- `socials` : les adresses de vos pages. Seules les pages renseignées apparaissent en bas du site.
- `email` : l'adresse qui reçoit les messages du formulaire de contact (service gratuit FormSubmit ; cliquer une fois sur le lien de confirmation reçu au premier message). Sans email, le formulaire ouvre WhatsApp avec le message prêt.

## Modifier un prix ou un lien d'achat
Dans `index.html`, cherchez `prd_xlqjp915` (Tome 1) ou `prd_mxqf02ox` (Tome 2).
Le paiement (carte et Mobile Money) se fait sur la boutique Chariow.

## Ajouter un livre
Copiez un bloc `<article class="book-card reveal">` dans la section `#livres` et changez le texte, l'image et le lien.

## Voir le site en local
Ouvrez `index.html` dans un navigateur.
