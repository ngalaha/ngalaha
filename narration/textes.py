# Textes de narration du site — écrits pour l'oreille, à partir du contenu de chaque page.
# Chaque piste = liste de (cible sur la page, texte). Cibles : "h1", "#id", "fig:N" (N-ième figure), "cta" (encart livre), ou sélecteur CSS.
BA = ("Tout cela est déroulé pas à pas, avec tous les autres éléments d'un bâtiment, dans le livre de Pierre Ngalaha : "
      "« Calculer une structure en béton armé, enfin simple ». Plus de 220 exercices corrigés et un projet complet, de A à Z. "
      "Le lien pour le télécharger est juste ici, sur cette page.")
def rdm(t): return t + " Le lien pour télécharger les livres est juste ici, sur cette page."

N = {}

N["reactions-appui-poutre"] = [
 ("h1", "Les réactions d'appui d'une poutre. Avant tout calcul de poutre, il faut savoir ce que les appuis lui renvoient. Ces réactions se trouvent avec trois équations d'équilibre, toujours les mêmes."),
 ("fig:1", "Il existe trois types d'appuis, que tu vois côte à côte sur le schéma. L'appui simple, à rouleaux, renvoie une seule force, perpendiculaire à la surface d'appui. L'articulation renvoie deux forces : une horizontale et une verticale. L'encastrement renvoie deux forces et un moment. Une poutre posée sur une articulation et un appui simple a donc trois inconnues : on dit qu'elle est isostatique."),
 ("#la-methode-des-3-equations", "La méthode tient en trois équations. La somme des forces horizontales est nulle : elle donne la réaction horizontale. La somme des moments autour de l'appui A est nulle : elle donne directement la réaction en B. Enfin, la somme des forces verticales est nulle : elle donne la réaction en A. L'astuce, c'est d'écrire les moments autour d'un appui : sa réaction disparaît de l'équation. Et si la charge est répartie, on la remplace d'abord par sa résultante."),
 ("#exemple-1-deux-charges-ponctuelles", "Premier exemple. Une poutre de 6 mètres, articulée en A, sur appui simple en B. Elle porte 20 kilonewtons à 2 mètres de A, et 30 kilonewtons à 4 mètres 50. Les moments autour de A donnent une réaction en B de 29,17 kilonewtons. La somme des forces verticales donne alors 20,83 kilonewtons en A."),
 ("fig:2", "Sur le schéma, les flèches vertes des réactions sont tracées en proportion de leur valeur : l'appui B, plus proche de la plus grosse charge, travaille davantage. On vérifie toujours en écrivant les moments autour de l'autre appui : on doit trouver zéro."),
 ("#exemple-2-charge-uniformement-repartie", "Deuxième exemple : la même poutre, avec une charge répartie de 12 kilonewtons par mètre. Sa résultante vaut 72 kilonewtons, placée au milieu. Par symétrie, chaque appui reprend 36 kilonewtons."),
 ("#exemple-3-une-console-poutre-encastree", "Troisième exemple : une console de 2 mètres, chargée en bout par 10 kilonewtons. L'encastrement reprend une force verticale de 10 kilonewtons et un moment de 20 kilonewtons-mètres. C'est le cas d'un balcon en porte-à-faux."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : oublier de remplacer la charge répartie par sa résultante, se tromper de signe sur un moment, mélanger les unités, et ne pas vérifier son résultat."),
 ("fig:3", "Ce dernier schéma est interactif : déplace la charge, change sa valeur, et les réactions se recalculent sous tes yeux, avec les mêmes équations."),
 ("cta", rdm("Cette notion est détaillée dans le premier chapitre du livre de Pierre Ngalaha, « RDM expliquée simplement », Tome 1 : le principe physique, les formules démontrées et des exercices corrigés.")),
]

N["diagrammes-effort-tranchant-moment-flechissant"] = [
 ("h1", "Les diagrammes de l'effort normal, de l'effort tranchant et du moment fléchissant. Ils montrent comment les efforts varient le long d'une poutre. Ils indiquent où elle travaille le plus, donc où la dimensionner et la ferrailler."),
 ("#les-trois-efforts-internes", "Il y a trois efforts internes. L'effort normal, noté N, tire ou comprime la poutre le long de son axe. L'effort tranchant, noté T, tend à faire glisser une partie de la poutre par rapport à l'autre. Le moment fléchissant, noté M, tend à la faire plier."),
 ("#la-methode-en-4-etapes", "La méthode a quatre étapes. Un : calculer les réactions d'appui. Deux : découper la poutre en tronçons ; un nouveau tronçon commence à chaque force ponctuelle, et au début ou à la fin d'une charge répartie. Trois : écrire l'effort tranchant et le moment dans chaque tronçon, en regardant ce qui se trouve à gauche de la coupe. Quatre : tracer les diagrammes."),
 ("#exemple-corrige", "L'exemple. Une poutre de 6 mètres sur deux appuis, avec 12 kilonewtons par mètre sur toute la longueur, et une charge de 40 kilonewtons au milieu. Chaque appui reprend 56 kilonewtons. Dans le premier tronçon, l'effort tranchant part de 56 kilonewtons et descend à 20, juste avant la charge. Sous la charge, il fait un saut de 40 kilonewtons : il passe de plus 20 à moins 20. Il finit à moins 56 sur l'appui de droite. Le moment, lui, monte jusqu'à 114 kilonewtons-mètres au milieu, puis redescend à zéro."),
 ("fig:1", "Regarde le schéma : les diagrammes sont alignés sous la poutre. Là où l'effort tranchant change de signe, le moment est maximal. C'est la règle à retenir."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : oublier un tronçon, ne pas faire apparaître le saut de l'effort tranchant sous une force ponctuelle, et chercher le moment maximal au mauvais endroit. Il se trouve là où l'effort tranchant s'annule."),
 ("cta", rdm("Cette notion est détaillée dans le deuxième chapitre du livre de Pierre Ngalaha, « RDM expliquée simplement », Tome 1, avec des exemples résolus et des exercices corrigés.")),
]

N["moment-inertie-centre-gravite"] = [
 ("h1", "Le moment d'inertie et le centre de gravité d'une section. Le moment d'inertie mesure la capacité d'une section à résister à la flexion. C'est lui qui explique pourquoi une planche posée sur chant plie bien moins qu'une planche posée à plat."),
 ("#le-centre-de-gravite", "D'abord, le centre de gravité. Pour une section faite de plusieurs figures simples, on multiplie l'aire de chaque figure par la hauteur de son centre, on additionne, puis on divise par l'aire totale. Toutes les hauteurs se mesurent depuis la même référence, par exemple le bas de la section."),
 ("#le-moment-d-inertie-d-un-rectangle", "Pour un rectangle, le moment d'inertie vaut la largeur, multipliée par la hauteur au cube, le tout divisé par 12. Exemple : un rectangle de 25 centimètres de large et 50 de haut donne 260417 centimètres puissance 4."),
 ("fig:1", "Ce schéma est interactif : change les dimensions de la section. Si tu doubles la hauteur, l'inertie est multipliée par 8. Si tu tournes la section, tu retrouves l'effet de la planche."),
 ("#pourquoi-poser-une-planche-sur-chant", "Prenons justement une planche de 5 centimètres par 20. Sur chant, son inertie vaut 3333 centimètres puissance 4. À plat, seulement 208. Elle est donc 16 fois plus rigide sur chant, avec exactement la même quantité de matière."),
 ("fig:2", "Le schéma montre les deux positions de la même planche. La leçon à retenir : la hauteur de la section compte au cube."),
 ("#le-theoreme-de-huygens", "Le théorème de Huygens sert quand l'axe ne passe pas par le centre de gravité de la figure. On ajoute alors, à l'inertie propre de la figure, son aire multipliée par le carré de la distance entre son centre et l'axe."),
 ("#exemple-une-section-en-t", "Exemple avec une section en T : une table de 60 centimètres par 10, posée sur une âme de 20 par 40. Le centre de gravité se trouve à 30,71 centimètres du bas. Avec le théorème de Huygens, on additionne l'inertie de chaque rectangle et son terme de transport : on obtient environ 325950 centimètres puissance 4."),
 ("fig:3", "Sur le schéma, la section en T est découpée en deux rectangles, et son centre de gravité est repéré par la lettre G."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : oublier le terme de transport de Huygens, inverser la largeur et la hauteur dans la formule, et mélanger les unités."),
 ("cta", rdm("Cette notion est détaillée dans le troisième chapitre du livre de Pierre Ngalaha, « RDM expliquée simplement », Tome 1, avec des exemples résolus et des exercices corrigés.")),
]

N["flexion-simple-contrainte"] = [
 ("h1", "La flexion simple. Le moment fléchissant crée dans la section de la traction d'un côté et de la compression de l'autre. Il s'agit de calculer la contrainte maximale, puis de vérifier qu'elle reste sous ce que le matériau supporte."),
 ("#la-formule", "La formule : la contrainte maximale est égale au moment fléchissant, divisé par le module de flexion de la section. Ce module, c'est le moment d'inertie divisé par la distance entre le centre de gravité et la fibre la plus éloignée. Pour un profilé en acier, on le lit directement dans les tables."),
 ("fig:1", "Le schéma montre comment la contrainte se répartit sur la hauteur de la section : elle varie en ligne droite, nulle au centre, maximale sur les fibres extrêmes. C'est pourquoi un profilé en I place sa matière loin de l'axe : c'est là qu'elle travaille le plus."),
 ("#exemple-chiffre-un-ipe-240-sur-5-m", "L'exemple : une poutre en acier, un profilé I P E 240, sur deux appuis, avec une portée de 5 mètres et une charge de 15 kilonewtons par mètre. Le moment maximal vaut la charge, multipliée par la portée au carré, divisée par 8 : soit 46,875 kilonewtons-mètres. Le module de flexion du profilé vaut 324 centimètres cubes. La contrainte maximale atteint donc 144,7 mégapascals. L'acier supporte 235 mégapascals : le profilé résiste en flexion, il travaille à 62 pour cent."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : mélanger les unités, prendre le moment de la mauvaise section, confondre le moment d'inertie et le module de flexion, et appliquer cette formule à une poutre en béton armé fissurée."),
 ("cta", rdm("La flexion et les vérifications de contraintes sont détaillées dans les deux tomes de résistance des matériaux de Pierre Ngalaha, avec plus de 110 exercices corrigés.")),
]

N["fleche-poutre-formules"] = [
 ("h1", "La flèche d'une poutre. C'est son déplacement vertical maximal sous la charge. Une poutre peut résister et pourtant fléchir trop : on vérifie donc toujours la flèche, en plus de la résistance."),
 ("#les-formules-a-connaitre", "Les formules dépendent du cas de charge. Elles font toutes intervenir le module d'élasticité du matériau, noté E, le moment d'inertie de la section, noté I, et la portée, notée L. Pour une poutre sur deux appuis avec une charge répartie, la flèche vaut 5 fois la charge, fois la portée puissance 4, le tout divisé par 384 fois E fois I. Le tableau donne aussi le cas de la charge au milieu et celui de la console."),
 ("fig:1", "Sur le schéma, la flèche est le déplacement au milieu de la poutre. La déformation y est très exagérée, pour qu'on la voie."),
 ("#exemple-chiffre-un-profile-ipe-200-sur-4-m", "L'exemple : un profilé I P E 200 sur deux appuis, avec une portée de 4 mètres et une charge de 5 kilonewtons par mètre, poids propre compris. On passe tout en newtons et en millimètres, puis on applique la formule : la flèche vaut 4,1 millimètres."),
 ("#comparer-a-la-fleche-admissible", "On compare ensuite à la flèche admissible. Pour une poutre de plancher, on retient souvent la portée divisée par 250, soit ici 16 millimètres. La valeur exacte dépend du règlement et de l'ouvrage. Avec 4,1 millimètres, la poutre est très largement suffisante."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : mélanger les unités, prendre la portée en mètres alors que le module est en mégapascals, se tromper de formule entre charge répartie et charge concentrée, et oublier le poids propre."),
 ("cta", rdm("Le calcul des déformations et le formulaire complet sont expliqués pas à pas dans le Tome 2 de Pierre Ngalaha, « La RDM sans détour », avec des exercices corrigés.")),
]

N["loi-de-hooke-traction-compression"] = [
 ("h1", "La loi de Hooke. Quand on tire sur une barre, elle s'allonge. Tant que le matériau reste élastique, la déformation est proportionnelle à la contrainte."),
 ("#contrainte-deformation-module-d-young", "Trois grandeurs suffisent. La contrainte, c'est l'effort normal divisé par l'aire de la section ; elle s'exprime en mégapascals. La déformation, c'est l'allongement divisé par la longueur de départ ; elle n'a pas d'unité. Et la loi de Hooke relie les deux : la contrainte est égale au module d'Young, multiplié par la déformation. Pour l'acier, ce module vaut environ 200000 à 210000 mégapascals."),
 ("fig:1", "Le schéma montre une barre tendue qui s'allonge, et la courbe qui relie la contrainte à la déformation. Tant qu'on reste sous la limite élastique, cette courbe est une droite, et sa pente est le module d'Young."),
 ("#exemple-chiffre-une-barre-d-acier-tendue", "L'exemple : une barre d'acier de 16 millimètres de diamètre, longue de 3 mètres, tirée par 50 kilonewtons. Sa section vaut 201 millimètres carrés. La contrainte atteint 248,7 mégapascals. La déformation vaut 1,24 pour mille, et l'allongement 3,7 millimètres. La contrainte reste sous la limite élastique de 500 mégapascals : la barre est dans le domaine élastique. Au-delà, elle ne reviendrait plus à sa longueur d'origine."),
 ("#traction-et-compression", "En compression, le calcul est le même, avec un effort négatif : la pièce se raccourcit. Attention : une pièce longue et élancée peut flamber, c'est-à-dire se déformer de côté, bien avant d'atteindre sa limite de résistance."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : mélanger les newtons et les kilonewtons, confondre le diamètre et le rayon dans le calcul de l'aire, et appliquer la loi de Hooke au-delà de la limite élastique."),
 ("cta", rdm("La traction, la compression et la loi de Hooke sont détaillées dans le livre de Pierre Ngalaha, « RDM expliquée simplement », Tome 1, avec des exemples résolus et des exercices corrigés.")),
]

N["descente-de-charges"] = [
 ("h1", "La descente de charges. Elle suit le poids d'un bâtiment, du toit jusqu'aux fondations : on additionne, niveau par niveau, ce que chaque poteau reçoit. C'est le point de départ du calcul d'un poteau et de sa semelle."),
 ("#le-principe", "Le principe : chaque plancher repose sur des poutres, qui reposent sur des poteaux. Un poteau reprend donc la part de plancher qui l'entoure : sa surface d'influence. On calcule les charges sur cette surface, on ajoute le poids du poteau, puis on cumule de haut en bas."),
 ("#les-deux-familles-de-charges", "Il y a deux familles de charges. Les charges permanentes, notées G : le poids de la dalle, des revêtements, des cloisons et du poteau lui-même. Le béton armé pèse 25 kilonewtons par mètre cube. Et les charges d'exploitation, notées Q : les personnes et le mobilier. Pour un logement, on retient en général 1,5 kilonewton par mètre carré."),
 ("#les-combinaisons", "Deux combinaisons. À l'état limite ultime, pour la résistance : 1,35 fois G, plus 1,5 fois Q. À l'état limite de service, pour le sol : G plus Q, sans coefficient."),
 ("fig:1", "Sur cette vue en plan, tu vois la surface d'influence du poteau central : elle s'arrête à la moitié de chaque travée voisine. C'est cette surface qu'on multiplie par les charges au mètre carré."),
 ("#exemple-chiffre-un-poteau-central-sur-3-niveaux", "L'exemple : un poteau central de 30 par 30 centimètres, sur trois niveaux, avec une surface d'influence de 20 mètres carrés à chaque niveau. La dalle de 20 centimètres pèse 5 kilonewtons par mètre carré ; avec les revêtements et les cloisons, on arrive à 7. Un niveau apporte 146,75 kilonewtons de charges permanentes et 30 d'exploitation : soit 243 kilonewtons à l'état limite ultime."),
 ("fig:2", "Le schéma montre le cumul, de haut en bas : 243 kilonewtons sous le niveau le plus haut, 486 un niveau plus bas, et 729 à la base du poteau. C'est cette valeur qui sert à ferrailler le poteau. Pour dimensionner la semelle, on prend la charge de service : 530 kilonewtons."),
 ("#a-toi-de-jouer-le-simulateur", "Plus bas, un simulateur refait la descente de charges avec tes propres valeurs. Change la surface, les charges ou le nombre de niveaux : il propose une section de poutre, de poteau et de semelle, avec un ferraillage indicatif."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : oublier le poids propre du poteau, prendre une mauvaise surface d'influence, et mélanger les deux combinaisons."),
 ("cta", BA),
]

N["ferraillage-poutre-beton-arme"] = [
 ("h1", "Le ferraillage d'une poutre en béton armé. Dans une poutre, le béton reprend la compression et l'acier reprend la traction. Voici la méthode simplifiée pour trouver la section d'acier d'une poutre rectangulaire, en flexion simple."),
 ("fig:1", "Sous un moment positif, le haut de la section est comprimé et le bas est tendu : le béton fissure, et l'acier reprend toute la traction. Le schéma montre cet équilibre. En haut, la force de compression du béton. En bas, la force de traction de l'acier. Ces deux forces forment un couple, et la distance qui les sépare s'appelle le bras de levier."),
 ("#les-donnees-de-calcul", "Les données de calcul. La résistance de calcul du béton, c'est sa résistance caractéristique divisée par 1,5 : pour un béton C25, cela donne 16,67 mégapascals. Celle de l'acier, c'est sa limite élastique divisée par 1,15 : pour un acier B500, 434,8 mégapascals. Enfin, la hauteur utile se mesure de la fibre comprimée jusqu'aux aciers tendus."),
 ("#la-methode-simplifiee-a-l-elu", "La méthode tient en cinq lignes. On calcule le moment réduit : le moment, divisé par la largeur, fois la hauteur utile au carré, fois la résistance du béton. On vérifie qu'il reste sous 0,372 : dans ce cas, pas besoin d'aciers comprimés. On en déduit un coefficient, appelé alpha, puis le bras de levier. Enfin, la section d'acier : c'est le moment, divisé par le bras de levier, fois la résistance de l'acier."),
 ("#exemple-chiffre", "L'exemple : une poutre de 25 par 50 centimètres, sur deux appuis, portée 5 mètres, avec 12 kilonewtons par mètre de charges permanentes et 6 d'exploitation. La charge à l'état limite ultime vaut 25,2 kilonewtons par mètre, et le moment à mi-portée 78,75 kilonewtons-mètres. Le moment réduit vaut 0,0933, et le bras de levier 0,428 mètre. Il faut donc 4,23 centimètres carrés d'acier. On choisit 3 barres de 14 millimètres, qui donnent 4,62 centimètres carrés."),
 ("fig:2", "Le schéma résume cette chaîne de calcul, du moment jusqu'au choix des barres."),
 ("#et-au-canada", "Au Québec, c'est la norme canadienne qui s'applique, avec d'autres coefficients de sécurité et d'autres barres. La méthode du couple interne reste la même, mais les valeurs numériques changent."),
 ("cta", BA),
]

N["effort-tranchant-cadres-poutre"] = [
 ("h1", "L'effort tranchant et l'espacement des cadres. Les barres longitudinales reprennent la flexion. Mais près des appuis, la poutre a tendance à se fissurer en diagonale. Les cadres sont là pour coudre ces fissures."),
 ("fig:1", "L'effort tranchant est maximal aux appuis, et nul au milieu d'une poutre chargée uniformément. Il crée des fissures inclinées à environ 45 degrés. Regarde le schéma : près de l'appui, les fissures en diagonale sont traversées par les cadres, serrés à cet endroit, puis plus espacés vers le milieu. L'Eurocode 2 modélise la poutre comme un treillis : des bielles de béton comprimées, et des cadres en acier tendus."),
 ("#la-methode-en-5-etapes", "La méthode a cinq étapes. On calcule d'abord l'effort tranchant ; pour une charge répartie posée sur le dessus de la poutre, on peut le prendre à une distance égale à la hauteur utile, comptée depuis le nu de l'appui. On calcule ensuite ce que le béton reprend sans cadres : si cela suffit, les cadres minimaux conviennent. Puis on vérifie que la bielle de béton tient, on calcule les cadres, et on respecte l'espacement maximal."),
 ("#les-formules", "Les formules de l'Eurocode 2 sont réunies dans ce tableau : la résistance du béton seul, celle de la bielle, et la section des cadres."),
 ("#exemple-chiffre", "L'exemple : une poutre de 30 par 55 centimètres, portée 6 mètres, avec 25 kilonewtons par mètre de charges permanentes et 12 d'exploitation. À l'axe de l'appui, l'effort tranchant vaut 155,3 kilonewtons. Dans la section de calcul, il descend à 121,6. Le béton seul reprend 81 kilonewtons : il faut donc calculer les cadres. La bielle, elle, résiste à 419 kilonewtons : elle tient largement. Le calcul donne un espacement de 404 millimètres pour des cadres de 8 millimètres. Mais l'espacement maximal est de 375 millimètres : c'est lui qui décide. On retient des cadres de 8 millimètres tous les 35 centimètres."),
 ("fig:2", "Le schéma reprend cette chaîne de calcul, de l'effort tranchant jusqu'à l'espacement des cadres."),
 ("#les-erreurs-frequentes", "Les erreurs fréquentes : oublier l'espacement maximal, et ne pas vérifier la bielle. Si elle ne tient pas, ajouter des cadres ne sert à rien : il faut agrandir la section."),
 ("cta", BA),
]

N["poteau-beton-arme-calcul"] = [
 ("h1", "Le calcul d'un poteau en béton armé. Un poteau porte une charge verticale. S'il est trapu, il s'écrase. S'il est élancé, il flambe : il se dérobe sur le côté. Calculer un poteau, c'est d'abord mesurer ce risque, avec l'élancement."),
 ("fig:1", "La longueur de flambement dépend de la façon dont le poteau est tenu à ses deux extrémités. Plus elles sont bloquées, plus cette longueur est courte. Le schéma montre plusieurs cas de liaisons, avec, en orange, la forme que prend le poteau quand il flambe. L'élancement compare cette longueur à la section. Pour une section rectangulaire, il vaut 3,46 fois la longueur de flambement, divisée par le côté de la section dans le sens du flambement."),
 ("#la-methode-en-5-etapes", "La méthode a cinq étapes. Calculer la charge, par la descente de charges. Calculer la longueur de flambement et l'élancement, dans la direction la plus défavorable : celle du plus petit côté. Comparer l'élancement à sa valeur limite : en dessous, on peut négliger les effets du second ordre ; au-dessus, il faut en tenir compte. Calculer les armatures longitudinales, sans descendre sous le minimum. Et enfin, calculer les cadres."),
 ("#les-formules-utiles", "Ce tableau réunit les formules utiles : l'élancement limite, les armatures minimales et maximales, l'excentricité minimale, le diamètre et l'espacement des cadres."),
 ("#exemple-chiffre", "L'exemple : un poteau de 30 par 30 centimètres, haut de 3 mètres, encastré en pied et articulé en tête, qui porte 900 kilonewtons. Sa longueur de flambement vaut 2,10 mètres, et son élancement 24,2. L'élancement limite vaut 13,9 : les effets du second ordre doivent donc être pris en compte. Les armatures minimales valent 207 millimètres carrés ; on place une barre par angle, soit 4 barres de 12 millimètres. Pour les cadres, on retient des barres de 6 millimètres tous les 24 centimètres, resserrées en tête et en pied."),
 ("fig:2", "Ce schéma montre la section du poteau et sa résistance en compression centrée : 1697 kilonewtons. C'est une borne haute : elle ne tient compte ni de l'excentricité, ni du flambement."),
 ("#les-erreurs-frequentes", "Les erreurs fréquentes : calculer l'élancement sur le grand côté, alors qu'un poteau flambe dans le sens du plus petit ; s'arrêter à la compression centrée ; oublier le minimum d'acier ; et trop espacer les cadres."),
 ("cta", "Le calcul complet du poteau, avec les effets du second ordre, est déroulé pas à pas dans le livre de Pierre Ngalaha : « Calculer une structure en béton armé, enfin simple ». Plus de 220 exercices corrigés et un projet complet, de A à Z. Le lien pour le télécharger est juste ici, sur cette page."),
]

N["dalle-pleine-beton-arme"] = [
 ("h1", "La dalle pleine en béton armé. Elle se calcule comme une poutre large de 1 mètre. Il faut d'abord savoir dans quel sens elle porte, puis choisir son épaisseur, puis calculer les aciers par mètre de largeur."),
 ("fig:1", "On compare la petite portée à la grande. Si leur rapport est inférieur ou égal à 0,5, la dalle porte dans un seul sens, celui de la petite portée : on calcule alors une bande de 1 mètre. Au-dessus de 0,5, elle porte dans les deux sens. Le schéma montre ces deux fonctionnements."),
 ("#choisir-l-epaisseur", "Pour un premier choix d'épaisseur, on part de la portée. Pour une dalle sur deux appuis simples : la portée divisée par 20 à 25. Pour une dalle continue : divisée par 25 à 30. Pour une dalle sur quatre appuis : divisée par 30 à 35. Ce sont des ordres de grandeur, à confirmer par le calcul de la flèche."),
 ("#exemple-chiffre-dalle-portant-dans-un-sens", "L'exemple : une dalle de 3 mètres 20 par 7 mètres, sur appuis simples. Le rapport vaut 0,46 : elle porte dans le sens des 3 mètres 20. On choisit 15 centimètres d'épaisseur. Les charges permanentes valent 5,75 kilonewtons par mètre carré, et l'exploitation 2,5. À l'état limite ultime, cela donne 11,51 kilonewtons par mètre carré, et un moment de 14,74 kilonewtons-mètres par mètre de largeur. Il faut 2,92 centimètres carrés d'acier par mètre : on place des barres de 8 millimètres tous les 15 centimètres. Dans l'autre sens, des barres de 8 millimètres tous les 25 centimètres suffisent."),
 ("fig:2", "La coupe montre où vont ces aciers : les armatures principales tout en bas, et les armatures de répartition posées dessus."),
 ("#tableau-section-d-acier-par-metre-de-dalle", "Ce tableau donne la section d'acier par mètre de dalle, selon le diamètre des barres et leur espacement. Il évite de refaire le calcul à chaque fois."),
 ("#les-erreurs-frequentes", "Les erreurs fréquentes : mettre les aciers principaux dans le mauvais sens, oublier les aciers en chapeau sur un appui continu, et oublier le poids propre de la dalle."),
 ("cta", BA),
]

N["escalier-beton-arme-calcul"] = [
 ("h1", "Le calcul d'un escalier en béton armé. Un escalier droit se calcule comme une dalle inclinée, qui porte dans un sens. La vraie difficulté, c'est de bien compter les charges : la paillasse est inclinée, et les marches ajoutent du poids."),
 ("fig:1", "Quelques mots, que tu retrouves sur le schéma. La hauteur de marche : ce qu'on monte à chaque pas. Le giron : la profondeur de la marche, là où on pose le pied. La paillasse : la dalle inclinée qui porte les marches. Et l'emmarchement : la largeur de l'escalier."),
 ("#la-loi-de-blondel", "Pour qu'un escalier soit confortable, deux hauteurs de marche plus un giron doivent donner entre 59 et 66 centimètres : c'est la loi de Blondel. L'idéal est proche de 62 à 64. Dans un logement, on vise souvent une hauteur de 16 à 18 centimètres, et un giron de 25 à 30."),
 ("#exemple-chiffre", "L'exemple : un escalier droit qui franchit 2 mètres 72. Avec des marches de 17 centimètres, il faut 16 hauteurs, donc 15 girons : il y a toujours un giron de moins. Avec un giron de 28 centimètres, la loi de Blondel donne 62 : c'est bon. La portée horizontale vaut 4 mètres 20, et la paillasse fait 16 centimètres d'épaisseur. Côté charges, la paillasse inclinée pèse 4,68 kilonewtons par mètre carré, et les marches 2,12. Au total, 15,04 kilonewtons par mètre carré à l'état limite ultime, et un moment de 33,15 kilonewtons-mètres par mètre. Il faut 6,31 centimètres carrés d'acier par mètre : on choisit des barres de 12 millimètres tous les 15 centimètres."),
 ("#les-erreurs-frequentes", "Les erreurs fréquentes : oublier que la paillasse inclinée pèse plus lourd par mètre carré horizontal, oublier le poids des marches, compter autant de girons que de hauteurs, et mal placer les aciers aux angles."),
 ("cta", BA),
]

N["enrobage-beton-arme"] = [
 ("h1", "L'enrobage des armatures. C'est l'épaisseur de béton entre l'armature et l'extérieur. Trop faible, l'acier rouille et fait éclater le béton. Trop fort, on perd de la hauteur utile."),
 ("#a-quoi-sert-l-enrobage", "L'enrobage a trois rôles : protéger l'acier contre la corrosion, permettre à la barre de s'ancrer dans le béton, et retarder l'échauffement de l'acier en cas d'incendie."),
 ("#la-formule", "L'enrobage à inscrire sur les plans s'appelle l'enrobage nominal. C'est l'enrobage minimal, plus une tolérance d'exécution de 10 millimètres. L'enrobage minimal, lui, est la plus grande de trois valeurs : le diamètre de la barre, pour l'adhérence ; la valeur de durabilité, qui dépend de la classe d'exposition ; et 10 millimètres."),
 ("fig:1", "Le schéma zoome sur un angle de poutre. L'enrobage se mesure du parement jusqu'à l'armature la plus proche. Ici, c'est le cadre, pas la barre longitudinale."),
 ("#les-classes-d-exposition", "Les classes d'exposition décrivent l'environnement du béton : l'intérieur d'un bâtiment, les fondations, une façade exposée à la pluie, ou un milieu avec des sels. Plus l'environnement est agressif, plus l'enrobage augmente."),
 ("#tableau-des-enrobages", "Ce tableau donne les valeurs. Pour l'intérieur d'un bâtiment : 25 millimètres d'enrobage nominal. Pour les fondations : 35. Pour une façade exposée à la pluie : 40."),
 ("#exemple-chiffre", "L'exemple : une poutre à l'intérieur d'un bâtiment, avec des barres de 16 millimètres et des cadres de 8. Pour le cadre, l'enrobage minimal vaut 15 millimètres, donc l'enrobage nominal 25. La barre de 16, elle, se retrouve à 33 millimètres du parement : la condition est respectée. Conséquence : pour une poutre de 50 centimètres de haut, la hauteur utile vaut 459 millimètres. C'est cette valeur qu'il faut utiliser dans le calcul des armatures."),
 ("#les-erreurs-frequentes", "Les erreurs fréquentes : mesurer l'enrobage jusqu'à la barre longitudinale au lieu du cadre, oublier la tolérance de 10 millimètres, et garder le même enrobage partout."),
 ("cta", BA),
]

N["dimensionnement-semelle-isolee"] = [
 ("h1", "Le dimensionnement d'une semelle isolée. Elle répartit la charge d'un poteau sur le sol. On la dimensionne en trois temps : la surface, pour que le sol tienne ; la hauteur, pour que le béton résiste ; les armatures, pour reprendre la traction."),
 ("#les-donnees-de-depart", "On reprend le poteau de la leçon sur la descente de charges : 30 par 30 centimètres, 729 kilonewtons à l'état limite ultime, et 530 en service. Le sol admet 200 kilonewtons par mètre carré : c'est une donnée de l'étude de sol."),
 ("#etape-1-la-surface-de-la-semelle", "Première étape : la surface. On divise la charge de service par la contrainte du sol : il faut au moins 2,65 mètres carrés. On prend une semelle carrée de 1 mètre 70 de côté. En ajoutant son poids propre, la contrainte sur le sol vaut 194,7 kilonewtons par mètre carré. C'est inférieur à 200 : le sol tient."),
 ("fig:1", "Deuxième étape : la hauteur. La charge du poteau descend vers le sol par des bielles de béton comprimé, inclinées. Tu les vois sur le schéma : elles partent du poteau vers les aciers du bas. Pour qu'elles tiennent, la hauteur utile doit valoir au moins le quart de la différence entre le côté de la semelle et celui du poteau : ici, 35 centimètres. On prend 40, donc une hauteur totale de 45 centimètres."),
 ("#etape-3-les-armatures", "Troisième étape : les armatures. Les bielles poussent sur les côtés : le bas de la semelle est tendu. Le calcul donne 7,34 centimètres carrés d'acier dans chaque direction, soit 7 barres de 12 millimètres."),
 ("fig:2", "La vue de dessus montre ces deux nappes d'armatures, perpendiculaires, au bas de la semelle."),
 ("#resultat", "En résumé : une semelle de 1 mètre 70 par 1 mètre 70, haute de 45 centimètres, avec 7 barres de 12 millimètres dans chaque direction."),
 ("#les-erreurs-les-plus-frequentes", "Les erreurs les plus fréquentes : dimensionner la surface avec la charge ultime au lieu de la charge de service, oublier le poids propre de la semelle, et choisir une semelle trop mince."),
 ("cta", BA),
]

N["cours-rdm"] = [
 ("h1", "Le cours de résistance des matériaux. Cette discipline permet de savoir si une poutre, un poteau ou une dalle va tenir sous les charges qu'on lui applique. Voici le plan d'un cours complet, avec une page gratuite par notion."),
 ("#a-quoi-sert-la-rdm", "La résistance des matériaux calcule les efforts à l'intérieur d'une pièce, puis vérifie que les contraintes et les déformations restent acceptables. C'est la base du calcul d'une poutre, d'un plancher ou d'une semelle, que ce soit en béton armé, en acier ou en bois."),
 ("#le-plan-du-cours-dans-l-ordre", "Le cours se suit dans l'ordre, car chaque page prépare la suivante. On commence par les réactions d'appui : ce que les appuis renvoient à la poutre. Puis les diagrammes de l'effort tranchant et du moment fléchissant. Ensuite, le centre de gravité et le moment d'inertie d'une section. Puis la traction, la compression et la loi de Hooke. Puis la flexion simple. Puis la flèche d'une poutre. La suite, des treillis au flambement, se trouve dans le Tome 2. Sur la carte du cours, clique sur un numéro pour ouvrir la leçon."),
 ("#les-outils-pour-reviser", "Pour réviser, deux outils : un formulaire à imprimer, avec les réactions, les moments et les flèches des cas courants ; et un lexique, qui explique chaque mot simplement."),
 ("#pour-qui-est-ce-cours", "Ce cours s'adresse aux étudiants en génie civil, aux techniciens, aux dessinateurs et aux professionnels du bâtiment. Aucun niveau n'est requis : on part des unités et de la statique."),
 ("cta", rdm("Pour aller plus loin, les deux livres de résistance des matériaux de Pierre Ngalaha reprennent tout le cours, avec plus de 110 exercices corrigés étape par étape.")),
]

N["cours-beton-arme"] = [
 ("h1", "Le cours de béton armé. Le béton résiste bien à la compression, mal à la traction. L'acier reprend la traction. Tout le calcul du béton armé consiste à placer la bonne quantité d'acier, au bon endroit."),
 ("#le-principe-en-trois-phrases", "Le principe tient en trois phrases. Une poutre chargée fléchit : sa fibre du haut se raccourcit, celle du bas s'allonge. Le béton seul fissure dès que la traction apparaît. On place donc des armatures en acier dans la zone tendue, et des cadres pour reprendre l'effort tranchant près des appuis."),
 ("#le-plan-du-cours-dans-l-ordre-des-charges", "Le cours suit le chemin des charges. La descente de charges : combien pèse le bâtiment sur chaque poutre, chaque poteau, chaque semelle. L'enrobage des armatures. La dalle pleine. L'escalier. Le ferraillage d'une poutre. L'effort tranchant et les cadres. Le poteau. Et enfin, la semelle isolée."),
 ("#les-outils-gratuits", "Trois outils gratuits accompagnent le cours : un calculateur de ferraillage de poutre, un simulateur de descente de charges, et un formulaire."),
 ("cta", "Pour aller plus loin, tout le cours est repris et approfondi dans le livre de Pierre Ngalaha : « Calculer une structure en béton armé, enfin simple ». Plus de 220 exercices corrigés, 15 fiches mémo, et un projet complet, de A à Z. Le lien pour le télécharger est juste ici, sur cette page."),
]

N["calculateur-ferraillage-poutre"] = [
 ("h1", "Le calculateur de ferraillage d'une poutre en béton armé. Entre la section de ta poutre, sa portée et ses charges. L'outil calcule le moment, la section d'acier nécessaire, et propose un choix de barres. Chaque étape du calcul est affichée, pour que tu puisses la refaire à la main."),
 ("#ce-que-fait-le-calculateur", "Voici ce qu'il fait. Il combine les charges à l'état limite ultime. Il calcule le moment maximal d'une poutre sur deux appuis. Il vérifie qu'il n'y a pas besoin d'aciers comprimés. Il en déduit le bras de levier, puis la section d'acier. Enfin, il compare au minimum et au maximum, et cherche les barres qui tiennent sur un lit dans la largeur."),
 ("#ce-qu-il-ne-fait-pas", "Et voici ce qu'il ne fait pas. Il ne calcule pas les cadres. Il ne vérifie ni la flèche, ni l'ouverture des fissures. Il ne traite que la poutre rectangulaire sur deux appuis simples, sous charge répartie. C'est un outil pour apprendre, et pour contrôler un calcul fait à la main. Il ne remplace pas la note de calcul d'un professionnel qualifié."),
 ("#comment-choisir-la-hauteur-utile-d", "La hauteur utile va de la fibre la plus comprimée jusqu'au centre des aciers tendus. En première approche, on prend souvent 90 pour cent de la hauteur de la poutre."),
 ("cta", BA),
]

N["formulaire-rdm"] = [
 ("h1", "Le formulaire de résistance des matériaux. Toutes les formules qu'on cherche sans arrêt, sur une seule page. Tu peux l'imprimer, ou l'enregistrer en PDF."),
 ("#poutres-reactions-moments-et-fleches", "Première partie : les poutres. Pour chaque cas de charge courant, une fiche donne le schéma, les réactions, le moment maximal et la flèche. Tu y trouves la poutre sur deux appuis, la console, la poutre encastrée aux deux bouts, et la poutre encastrée d'un côté et appuyée de l'autre."),
 ("#caracteristiques-des-sections", "Deuxième partie : les caractéristiques des sections, pour calculer une aire, un centre de gravité ou un moment d'inertie."),
 ("#contraintes-et-deformations", "Troisième partie : les contraintes et les déformations."),
 ("#unites-et-conversions", "Et pour finir, les unités et les conversions. Deux repères utiles : 1 kilonewton correspond à peu près au poids de 100 kilogrammes. Et 1 mégapascal vaut 1 newton par millimètre carré."),
 ("cta", rdm("Chaque formule de cette page est démontrée et appliquée dans les deux livres de résistance des matériaux de Pierre Ngalaha, avec plus de 110 exercices corrigés.")),
]

N["outils"] = [
 ("h1", "Les outils gratuits du site. Des outils simples, pour apprendre et pour contrôler un calcul fait à la main. Ils fonctionnent dans le navigateur, sur téléphone comme sur ordinateur, sans inscription."),
 ("#calculer", "Pour calculer, il y en a quatre. Le calculateur de ferraillage d'une poutre. Le simulateur de descente de charges, étage par étage. Et deux schémas interactifs : les réactions d'appui, et le moment d'inertie."),
 ("#reviser", "Pour réviser : un formulaire à imprimer, un lexique de 40 mots, une animation de la coupe d'une poutre, et les vidéos de cours et d'épreuves corrigées."),
 ("#une-limite-a-connaitre", "Une limite à connaître : ces outils sont pédagogiques. Ils simplifient volontairement les cas pour montrer la méthode. Ils ne remplacent ni une note de calcul, ni la vérification d'un ouvrage par un professionnel qualifié."),
 ("cta", "Et pour aller plus loin, Pierre Ngalaha a écrit cinq livres : trois pour apprendre la résistance des matériaux et le béton armé, un manuel de chantier, de l'étude de sol à la peinture, et un livre de vingt-quatre plans pour bien placer sa maison sur son terrain. Le lien pour les télécharger est juste ici, sur cette page."),
]

N["index"] = [
 ("h1", "Bienvenue sur Génie Civil Pro, le site de Pierre Ngalaha, professionnel du génie civil. Que tu sois étudiant, maçon, ferrailleur, technicien, chef de chantier, ou que tu fasses construire ta maison, tu es au bon endroit. Ici, on explique comment un bâtiment tient debout, et comment bien le construire : avec des schémas, des exemples chiffrés et des vidéos, sans jargon."),
 ("#cours", "Commence par les cours gratuits, en ligne : six leçons de résistance des matériaux et huit leçons de béton armé, chacune avec ses schémas et son exemple chiffré. Des outils aussi : un calculateur de ferraillage, un simulateur de descente de charges, un lexique et un formulaire à imprimer."),
 ("#livres", "Pour aller plus loin, il y a cinq livres en PDF : deux tomes de résistance des matériaux, un livre de béton armé selon l'Eurocode 2, un manuel de chantier, « Les bonnes pratiques de la construction », et le dernier, « Bien exploiter son terrain » : vingt-quatre terrains, avec leurs plans et leurs maquettes 3D, pour trouver où poser sa maison."),
 ("#explorer", "Et le reste, une page par sujet : les vidéos, l'animation du béton armé, le programme, la page À propos, les questions fréquentes et le contact. Bonne visite."),
]

N["livre-beton-arme-eurocode-2"] = [
 ("#livre", "« Calculer une structure en béton armé, enfin simple », Tome 1, de Pierre Ngalaha. C'est la deuxième édition, revue et augmentée : 237 pages en PDF, selon l'Eurocode 2. Le livre part de la descente de charges et va jusqu'au calcul des poutres, des poteaux, des dalles, des escaliers et des fondations."),
 ("#competences", "Ce que tu sauras faire : une descente de charges, le dimensionnement d'une poutre et de ses armatures, la vérification de l'effort tranchant, le calcul des dalles, des poteaux et des semelles, et celui d'un escalier. Chaque formule est écrite en détail, chaque exemple est calculé jusqu'au bout."),
 ("#contenu", "Le livre est pensé pour s'entraîner. Il contient plus de 220 exercices corrigés, sans calcul sauté. 15 fiches mémo illustrées, une page pour retenir chaque chapitre. Un projet complet de bâtiment R plus 2, calculé de A à Z. Et un questionnaire de 27 questions, avec une liste de contrôle à suivre avant de rendre un calcul."),
 ("#pour-qui", "Il s'adresse à celles et ceux qui veulent calculer, pas seulement comprendre : étudiants en génie civil et en construction, techniciens, dessinateurs, conducteurs de travaux, autodidactes. C'est une méthode pour apprendre ; elle ne remplace pas la vérification d'un projet réel par un professionnel habilité."),
 ("#essai", "Tu peux tester la méthode gratuitement : les leçons du cours de béton armé, sur ce site, montrent comment tout est expliqué, avec un exemple chiffré, corrigé étape par étape."),
 ("#livre", "Si elle te convient, le bouton de téléchargement est en haut de cette page."),
]
