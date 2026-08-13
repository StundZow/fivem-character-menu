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

-- Peds d'animaux aquatiques : ils meurent en boucle hors de l'eau (surface,
-- quai, etc.). Si le joueur meurt alors qu'il a un de ces peds, il est
-- automatiquement relevé et remis sur Config.DefaultModel pour casser la
-- boucle de mort.
Config.AquaticModels = {
    'a_c_dolphin',
    'a_c_fish',
    'a_c_humpback',
    'a_c_killerwhale',
    'a_c_sharkhammer',
    'a_c_sharktiger',
    'a_c_stingray'
}
