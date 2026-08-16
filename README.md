<div align="center">

# 🧍 Character Menu

Une galerie visuelle pour changer de personnage sur ton serveur **FiveM** — une grande image par ped, classée par catégorie, sans jamais avoir à retenir un seul nom technique.

[**⬇ Télécharger le plugin**](https://github.com/StundZow/fivem-character-menu/releases/latest/download/character_menu.zip) · [Releases](https://github.com/StundZow/fivem-character-menu/releases)

<img src="screenshots/01_main.png" width="720" alt="Galerie principale du menu">

</div>

## Nouveautés (v1.1.1)

- 🐟 Correction : un ped animal aquatique (dauphin, requin, raie...) choisi hors de l'eau mourait en boucle ; il est maintenant automatiquement remis en Franklin avant même de mourir
- 🚫 Retrait du ped `a_m_m_acult_01` de la galerie (nudité)

### v1.1.0

- ⬇️ Sauvegarde de tenue (ped ou personnage MP entièrement personnalisé) avec un nom au choix
- 🎨 Icône personnalisable (35 emojis) pour chaque tenue sauvegardée
- 🗂️ Catégorie **Tout** par défaut à l'ouverture du menu
- 🐛 Correction de la couleur des cheveux/yeux/maquillage sur les tenues MP sauvegardées
- ⚡ Le menu se referme automatiquement après avoir cliqué sur un personnage

## Ce que ça fait

La touche **F6** (ou la commande `/skin` dans le chat, `skin` en console F8) ouvre une galerie de **860 personnages** du jeu, chacun affiché en grande image, classés par catégorie sur la droite (Hommes, Femmes, Animaux, Police, Militaires, Gangs, Métiers, Histoire...). Un clic sur une image applique le personnage instantanément et referme le menu.

## Pourquoi pas juste taper le nom du ped à la main ?

Parce que personne ne connaît `a_m_y_vinewood_02` par cœur, et qu'il faut aujourd'hui aller chercher sur un site externe, copier le nom, revenir en jeu, taper une commande — en espérant ne pas avoir fait de faute de frappe. Ici c'est une image sur laquelle on clique : ce qu'on voit est ce qu'on obtient.

## Fonctionnalités

- 🖼️ **Une grande image par personnage** — les noms techniques restent affichés en petit et en gris, juste pour s'y retrouver
- 🗂️ **15 catégories** classées sur la droite (Hommes, Femmes, Animaux, Police, Militaires, Multijoueur, Gangs, Métiers, Histoire, Cinématiques...), plus une catégorie **Tout** par défaut
- ⭐ **Favoris** — une étoile sur chaque personnage pour le retrouver instantanément, sans re-fouiller les catégories
- ⬇️ **Sauvegarder sa tenue actuelle** — ped de la galerie ou tenue MP entièrement personnalisée (vêtements, accessoires, couleur de cheveux/yeux...), avec un nom au choix ; elle atterrit dans les favoris, reconnaissable à sa petite icône de sauvegarde, avec un sous-filtre **Sauvegardes** pour ne voir qu'elles. Un clic sur l'icône à côté du nom ouvre une galerie de 35 emojis pour personnaliser sa vignette (pas d'image réelle du personnage, pour ne pas saturer le stockage local)
- 🔍 **Recherche** par nom technique, dans la catégorie ou les favoris affichés
- ↺ **Réinitialisation en un clic** vers Franklin (`player_one`), le skin de base
- ⌨️ Touche rapide **F6** pour ouvrir le menu (en plus de `/skin` dans le chat et `skin` en console F8), remappable en jeu

<div align="center">
<img src="screenshots/02_police.png" width="420" alt="Catégorie Police">
&nbsp;&nbsp;
<img src="screenshots/03_favoris.png" width="420" alt="Vue Favoris">
</div>

## Installation

1. Copier le dossier `character_menu` dans le dossier `resources` de ton serveur.
2. Ajouter dans `server.cfg` :
   ```
   ensure character_menu
   ```
3. *(Optionnel)* Restreindre l'ouverture du menu aux admins via une permission ACE — voir [Configuration](#configuration-configlua) ci-dessous.

## Utilisation

- En jeu, ouvrir la console (F8) et taper `skin`, taper `/skin` dans le chat, **ou** appuyer sur `F6`.
- Cliquer sur une image applique immédiatement ce personnage et referme le menu.
- La liste à droite filtre la galerie par catégorie ; l'étoile en haut à gauche de la recherche affiche uniquement tes favoris.
- Le bouton **Sauvegarder ma tenue** (en bas à droite) capture ton apparence actuelle — ped de la galerie ou tenue MP personnalisée — et te demande un nom avant de l'ajouter à tes favoris. Dans les favoris, ces tenues portent une petite icône de sauvegarde en haut à gauche de leur vignette (une croix ✕ en haut à droite permet de les supprimer), et le filtre **Sauvegardes** permet de n'afficher qu'elles.
- Le bouton **Réinitialiser (Franklin)** (en bas à gauche) remet le personnage de base.
- `ESC` ferme la fenêtre active (la modale de sauvegarde si elle est ouverte, sinon le menu) ; le bouton ✕ ferme toujours le menu.

## Configuration (`config.lua`)

| Option | Description |
|---|---|
| `Config.Command` | Nom de la commande console/chat (`skin` par défaut) |
| `Config.MenuKey` | Touche par défaut pour ouvrir le menu (`F6`, remappable en jeu) |
| `Config.AcePermission` | Permission ACE requise pour ouvrir le menu (`false` = tout le monde autorisé) |
| `Config.DefaultModel` | Ped réappliqué par le bouton "Réinitialiser" (`player_one` = Franklin) |
| `Config.AquaticModels` | Liste des peds d'animaux aquatiques à ramener automatiquement sur `Config.DefaultModel` s'ils se retrouvent hors de l'eau (sinon ils meurent en boucle) |

Exemple pour restreindre le menu aux admins :

```lua
Config.AcePermission = 'skinmenu.use'
```
```
# server.cfg
add_ace group.admin skinmenu.use allow
add_principal identifier.license:VOTRE_LICENSE group.admin
```

## Comment ça marche

- La liste des personnages (`html/peds.js`) reprend tous les peds officiels du jeu listés sur la [documentation FiveM](https://docs.fivem.net/docs/game-references/ped-models/), classés par catégorie, plus deux catégories **Police** et **Militaires** compilées à partir des tenues correspondantes.
- Les images de la galerie sont chargées depuis le CDN officiel de la documentation FiveM (`docs-backend.fivem.net`) : le poste du joueur doit donc avoir accès à Internet pour que les images s'affichent (le nom du personnage reste visible même si l'image ne charge pas).
- Le changement de personnage se fait côté client (`RequestModel` + `SetPlayerModel` + `SetPedDefaultComponentVariation`), sans sauvegarde serveur : le personnage revient à son défaut habituel après reconnexion.
- **Sauvegarder ma tenue** capture un instantané complet de l'apparence : modèle, les 12 composants de vêtements, les props (chapeaux/lunettes/montres...), et pour un personnage multijoueur (`mp_m_freemode_01`/`mp_f_freemode_01`) en plus la couleur des cheveux, des yeux et les 12 overlays de tête (barbe, sourcils, maquillage, teint...). Une coiffure MP a aussi besoin d'une "décoration" associée pour s'afficher avec la bonne couleur au lieu de ressortir verdâtre/grisée — c'est géré automatiquement (`client/hair_decorations.lua`). Ça fonctionne donc aussi bien pour un ped de la galerie que pour une tenue MP entièrement personnalisée par un autre script (boutique de vêtements, création de personnage...).
- Les favoris et les tenues sauvegardées sont stockés dans le `localStorage` du navigateur NUI : **propre à chaque joueur, sur sa propre machine**. Rien n'est envoyé ni conservé côté serveur — si le joueur change de PC ou vide son cache FiveM, il les perd.

## Licence

Ressource libre d'utilisation et de modification pour ton serveur FiveM. Les images de personnages proviennent du CDN officiel de la documentation FiveM et restent la propriété de Rockstar Games / Cfx.re.
