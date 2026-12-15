# Historique des versions

## 1.1.0

**Disposition libre**
- Chaque module de la bande se déplace : limite 5 h, limite hebdo, contexte, coût, cache, session, raccourcis, favoris, Git, et les boutons Thème et réglages.
- Réglages > Disposition : clique sur un module, puis ◀ Avant, Après ▶, ▲ Ligne du dessus, ▼ Ligne du dessous. Le module choisi s'allume aussi dans la bande.
- Retirer un module le range dans « Retirés », d'où un clic le remet sur sa ligne d'origine. « Disposition d'origine » remet tout en place.
- La disposition est gardée d'une session à l'autre et enregistrée dans les profils.
- Les cases « Afficher » et « Chiffres » de la 1.0 sont reprises telles quelles dans la nouvelle disposition, profils compris.
- Au premier démarrage, tous les modules sont affichés, cache et session compris.

**La mascotte à part**
- Quinquet a sa petite bulle à lui, juste à droite de la bande, hors du cadre des chiffres, sa pointe tournée vers elle et une marge sur la droite. L'app n'affiche pas d'image à cet endroit : la lampe du README y est redessinée en petits blocs de couleur, avec un mot selon son humeur.
- Réglages > Mascotte : à droite hors de la bande, dans la bande en haut à droite (dessin d'origine et phrase complète), ou masquée.
- L'explication du chiffre survolé s'affiche là où il y a le plus de place, sans plus jamais s'écraser.
- Une mascotte retirée en 1.0 reste masquée.

**Chiffres justes**
- Le contexte se compte comme le compteur de l'app : par rapport à la fenêtre de compactage (par exemple 297,8 k sur 400 k = 74 %), et non plus à la fenêtre du modèle (1 M, qui donnait 30 %). L'alerte des 80 % suit le même chiffre.

**Bande**
- Les limites et le contexte passent en première ligne, le coût, le cache et la session en dessous.
- Un léger espace en haut de la bande.
- Le bouton Compacter apparaît à côté de la jauge du contexte.

## 1.0.0

Première version publique.

**La bande**
- Ligne du haut : la mascotte Quinquet et sa phrase, puis le coût, le cache et la durée de la session. L'explication du chiffre survolé s'affiche à droite.
- Grandes jauges : limite 5 h, limite hebdo et contexte, avec pourcentage et heure de réinitialisation visibles sans cliquer.
- Raccourcis en un clic (Continuer, Plus simple, Résumer, Vérifier, Faire un plan, Lancer les tests, Copier la réponse), favoris, et Thème, Réglages et Réduire sur la même ligne.
- Bloc Git : branche, fichiers à valider, commits à pousser.
- Bouton Compacter dès 70 % de contexte.

**La mascotte**
- Une petite lampe aux grands yeux, en quatre humeurs : en attente, tout roule, ça chauffe (60 %), doucement (85 %).
- Se masque dans Réglages > Afficher > Mascotte.

**Réglages**
- Sept thèmes : Dev, Encre, Néon, Sauge, Ambre, Glacier, Focus, et le look d'origine de l'app au départ.
- Taille du texte, style de jauge, blocs et chiffres à afficher, raccourcis, alertes, favoris.
- Mes profils : « Profil 1 » proposé d'office, chargement en un clic, profil par défaut pour toutes les conversations.
- Synchronisation des réglages entre les conversations ouvertes en moins de 30 secondes.

**Sécurité**
- Aucun accès réseau, aucun pistage, aucune dépendance.
- Seules trois commandes Git en lecture seule sont lancées.
- Rien n'est envoyé à la place de l'utilisateur.
- Vérification automatique à chaque modification : manifestes valides, aucun appel réseau, aucun autre programme.
