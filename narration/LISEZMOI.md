# Lecture audio du site (bouton « Écouter »)

- `textes.py` : le texte lu sur chaque page, partie par partie, avec l'élément de la page que chaque partie décrit.
- `site/audio/lecture/<page>.mp3` : les enregistrements (voix de synthèse ElevenLabs « Sébastien - French Narrator », modèle `eleven_v4`, une piste par page, parties séparées par `[long pause]`).
- `align.py` : retrouve dans chaque enregistrement le début de chaque partie (silences) et écrit `align.json`. Il lit les originaux dans `narration/raw/` (non versionnés).
- `build.py` : assemble `site/narration.js` à partir de `narration.tpl.js` et de `align.json`.

Pour changer un texte : modifier `textes.py`, régénérer la piste de la page, la placer dans `raw/` puis dans `site/audio/lecture/` (mp3 mono 64 kbit/s), lancer `python3 align.py` puis `python3 build.py`.
