fx_version 'cerulean'
game 'gta5'
lua54 'yes'

author 'Custom'
description 'Menu de selection de personnage (galerie de peds) avec reinitialisation vers Franklin'
version '1.0.0'

shared_scripts {
    'config.lua'
}

client_scripts {
    'client/hair_decorations.lua',
    'client/main.lua'
}

server_scripts {
    'server/main.lua'
}

ui_page 'html/index.html'

files {
    'html/index.html',
    'html/style.css',
    'html/script.js',
    'html/peds.js'
}
