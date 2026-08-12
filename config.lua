Config = {}

-- Commande pour ouvrir le menu. Fonctionne à la fois :
--  - dans la console F8 en tapant simplement "skin"
--  - dans le chat en tapant "/skin"
Config.Command = 'skin'

-- Touche par défaut pour ouvrir le menu (en plus de la commande).
-- Le joueur peut la remapper dans FiveM > Paramètres > Touches > character_menu.
Config.MenuKey = 'F6'

-- Nom de la permission ACE requise pour OUVRIR le menu.
-- Mettre `false` pour désactiver la vérification et autoriser tout le monde (par défaut).
-- Exemple pour restreindre aux admins, dans server.cfg :
--   add_ace group.admin skinmenu.use allow
--   add_principal identifier.license:XXXX group.admin
-- puis mettre ici : Config.AcePermission = 'skinmenu.use'
Config.AcePermission = false

-- Ped réappliqué par le bouton "Réinitialiser" du menu.
-- player_one = Franklin (skin de base).
Config.DefaultModel = 'player_one'
