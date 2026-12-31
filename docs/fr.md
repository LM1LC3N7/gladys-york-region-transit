# York Region Transit

Les **prochains passages YRT et Viva** en temps réel et l’**état des lignes
Viva** près de chez vous, dans Gladys.

Intégration non officielle : elle n’est ni affiliée à York Region Transit
(YRT) ni à la municipalité régionale de York, ni approuvée par elles. Elle
n’affiche aucun logo YRT ni Viva : la licence de données ouvertes YRT ne les
couvre pas.

Elle a été essayée sur les vrais flux YRT, pas encore dans une vraie maison :
dites-nous sur le forum Gladys comment elle se comporte chez vous.

## Démarrer en 3 étapes

Aucune connaissance technique ni aucun compte : il n’y a **rien à créer,
aucune clé**.

1. **Vérifiez l’adresse de votre maison dans Gladys** : _Paramètres →
   Maisons_. La maison doit avoir une position sur la carte. L’intégration
   s’en sert pour trouver les arrêts proches. La position reste dans votre
   Gladys.
2. **Installez l’intégration** depuis le catalogue, et acceptez l’accès à la
   position de la maison. Ouvrez sa page de configuration et cliquez sur
   **Enregistrer**, sans rien remplir.
3. Ouvrez l’onglet **Découverte** de l’intégration. Les 3 arrêts les plus
   proches de chez vous y sont proposés, avec leur nom et la direction de
   leurs lignes, ex. « YRT – Richmond Hill Centre Platform 8 (99 → Bernard
   Terminal - NB) », ainsi que l’appareil **YRT – Viva**. Cliquez sur
   **Ajouter** sur ceux que vous voulez.

C’est tout. Vous avez maintenant les **prochains passages** à chaque arrêt et
l’état des lignes Viva.

Le message en haut de la page de configuration vous dit quoi faire ensuite.
Par exemple : « Prêt : 3 arrêts et les lignes à ajouter. Ouvrez l’onglet
Découverte… ».

Les noms des appareils commencent par **YRT –** : faciles à retrouver dans la
liste des appareils de Gladys. Vous pouvez les renommer librement dans Gladys.

### Afficher les passages sur le tableau de bord

1. Ouvrez le tableau de bord, puis cliquez sur **Modifier**.
2. Ajoutez un widget et choisissez **Passages YRT**.
3. Choisissez l’arrêt, puis enregistrez.

Le widget **État des lignes Viva** s’ajoute de la même façon.

Les passages suivis en temps réel sont en vert. Les horaires prévus portent
un **~** et sont en gris : « ~12 min » veut dire « prévu dans 12 minutes ».

## D’où viennent les passages

- **Autobus et Viva** : les prédictions en temps réel de YRT (GTFS-Realtime,
  ouvertes, sans clé), lues une fois par minute pour tous vos arrêts à la
  fois.
- **Directions et descriptions des arrêts** : Transitous, un service
  communautaire gratuit, interrogé environ une fois par jour et par arrêt
  (un redémarrage de l’intégration l’interroge à nouveau).
- **État des lignes Viva** : les alertes de service YRT, lues toutes les 2
  minutes.

Quand un serveur YRT répond par une erreur, est surchargé (HTTP 429, 5xx) ou ne
répond pas, l’intégration le laisse tranquille une minute, puis 2, 4… jusqu’à 6
heures, ou plus longtemps si le serveur le demande (`Retry-After`, plafonné à 6
heures). Cette pause survit à un redémarrage de l’intégration. Une lecture
manquée ne change rien sur les appareils ; après environ 3 minutes d’échecs (au
moins 3 lectures manquées de suite), ils affichent 999 et une ligne vide
(arrêts), `Inconnu` (lignes Viva) et « Pas de données pour l’instant » dans le
résumé, et la ligne d’état de l’intégration indique le prochain essai, jusqu’à
la prochaine bonne lecture. Les widgets et les actions de scène le disent aussi.

## Surveiller d’autres arrêts (travail, école…)

Pour un arrêt loin de chez vous :

1. En bas de la page de configuration, cliquez sur **Chercher un arrêt**.
   Tapez une rue, un terminus ou le numéro de l’arrêt, ex. « Richmond Hill
   Centre » ou « Yonge Elgin Mills ».
2. La réponse liste les arrêts avec leur numéro et la direction de leurs
   lignes, ex. `4461 — Richmond Hill Centre Platform 8 (99 → Bernard
Terminal - NB)`.
3. Copiez le numéro (`4461`) dans **Arrêts**, enregistrez, puis ajoutez
   l’arrêt dans l’onglet **Découverte**.

Le numéro est celui inscrit sur le panneau de l’arrêt YRT. Un terminus a son
propre numéro pour tous ses quais (Richmond Hill Centre : `10`), et chaque
quai a le sien (le quai 8 : `4461`).

### Pour aller plus loin

Le champ **Arrêts** accepte plusieurs numéros séparés par des virgules, un
filtre de lignes après `@` et un nom après `:`.

| Saisie                   | Signification                                |
| ------------------------ | -------------------------------------------- |
| `4461`                   | toutes les lignes qui passent à l’arrêt 4461 |
| `4461@99`                | la ligne 99 seulement                        |
| `4461@99\|86`            | les lignes 99 et 86                          |
| `4461@99:Bus du travail` | la ligne 99, affichée « Bus du travail »     |
| `9723@Viva Blue`         | Viva Blue à Richmond Hill Centre (pas la B)  |
| `4461@98-99`             | la ligne de nuit de Yonge (98/99)            |

Les lignes Viva portent leur nom affiché : `Viva Blue`, `Viva Blue B`,
`Viva Purple`, `Viva Purple A`, `Viva Orange`, `Viva Yellow`.

## Ce que contient chaque appareil

**Arrêt :**

- **Prochain passage**, **Passage 2**… : les minutes d’attente. 999 veut dire
  qu’aucun passage n’arrive.
- **Ligne du prochain passage**… : la ligne (« 99 », « Viva Blue »).
- **Prochains passages** : un résumé, ex. `99 3 min · Viva Blue 11 min`.

**Viva :** pour chaque ligne (Bleue, Violette, Orange, Jaune), un **état**
(`Normal`, `Perturbé`, `Avis` ou `Inconnu`) et le **message** de l’alerte
YRT. Un service interrompu ou réduit, ou de gros retards, sont une
perturbation ; un détour ou une autre annonce, un avis. Les alertes qui ne
visent qu’un arrêt ne changent pas l’état d’une ligne. `Inconnu` : le flux
d’alertes YRT date de plus de 10 minutes, ou n’a pas pu être lu depuis un
moment.

## Scènes

**Déclencheurs :**

- **Passage imminent** : un passage passe sous 1, 2, 3, 5, 10 ou 15 minutes.
  Exemple : « quand le 99 est à 5 minutes, allumer l’entrée ».
- **État d’une ligne modifié** : une ligne est perturbée, revient à la
  normale ou reçoit un avis. Exemple : « si Viva Bleue est perturbée,
  m’envoyer un message ».

**Actions :**

- **Lire les prochains passages** : ex. un message chaque matin « Votre 99
  passe dans {{minutes}} minutes ».
- **Lire l’état d’une ligne** : renvoie l’état, le message YRT et `normal`
  (vrai ou faux).

## Dépannage

| Message ou symptôme                                              | Que faire                                                                                                   |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| « renseignez l’adresse de votre maison »                         | _Paramètres → Maisons_ : placez la maison sur la carte, puis enregistrez de nouveau la configuration.       |
| « Gladys n’a pas partagé la position de votre maison »           | Réinstallez l’intégration en acceptant l’accès à la position, ou tapez des numéros d’arrêt.                 |
| Rien dans l’onglet Découverte                                    | Lisez le message de la page de configuration : il dit ce qui manque.                                        |
| « L’arrêt … n’est pas dans la liste des arrêts YRT »             | Vérifiez le numéro sur le panneau. Un arrêt tout neuf arrive avec la version suivante de l’intégration.     |
| « YRT a mal répondu ces derniers temps : prochain essai dans … » | Rien à faire : l’intégration réessaie d’elle-même à ce moment-là ; les appareils affichent 999 / `Inconnu`. |
| Un arrêt reste à 999                                             | Aucun passage à venir (la nuit), ou un filtre de lignes qui ne correspond à aucune ligne de l’arrêt.        |

## Vie privée, données et licences

- La position de la maison ne sert qu’à chercher les arrêts proches, dans la
  liste fournie avec l’intégration : elle n’est envoyée nulle part.
- Contains public transit Information made available under YRT's Open Data
  Licence (contient des informations de transport public mises à disposition
  sous la [licence de données ouvertes YRT](https://www.yrt.ca/en/about-us/open-data-licence-agreement.aspx)) :
  la liste des arrêts (tirée du GTFS statique YRT, par la copie que garde la
  [Mobility Database](https://mobilitydatabase.org/feeds/gtfs/mdb-728), mise
  à jour à chaque version), le temps réel et les alertes. Les données sont
  fournies « en l’état », sans garantie de YRT.
- YRT et Viva sont des noms de la municipalité régionale de York ; cette
  intégration est non officielle, ni affiliée à elle, ni approuvée par elle.
- Directions et descriptions des arrêts : [Transitous](https://transitous.org/sources/),
  service communautaire gratuit, à partir des données YRT.
- Code de l’intégration : licence Apache 2.0.
