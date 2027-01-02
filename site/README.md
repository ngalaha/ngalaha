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
Chaque livre a deux boutons, toujours visibles (bloc `<div class="pay-btns">`) :
- « Payer par carte ou PayPal » → Payhip : béton armé `payhip.com/b/ltgBW`, RDM expliquée simplement `payhip.com/b/goS1T`, RDM sans détour Tome 2 `payhip.com/b/H39oZ`, Les bonnes pratiques de la construction `payhip.com/b/fHCQO` ;
- « Payer par Mobile Money » → Chariow : `prd_xdohxdfh` (béton armé), `prd_xlqjp915` (RDM expliquée simplement), `prd_mxqf02ox` (RDM sans détour Tome 2), `prd_g7p80rtr` (Les bonnes pratiques de la construction), `prd_g30jd5ya` (Bien exploiter son terrain, Chariow seulement).

Les prix sont dans `index.html` (section `#livres`) et dans `livre-beton-arme-eurocode-2.html`, `livre-bonnes-pratiques-construction.html` et `livre-exploiter-son-terrain.html`. Le code promo affiché vient de `config.js` (`promo`).

## Ajouter un livre
Copiez un bloc `<article class="book-card reveal">` dans la section `#livres` et changez le texte, l'image et le lien.

## Voir le site en local
Ouvrez `index.html` dans un navigateur.
