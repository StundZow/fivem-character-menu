local function HasPermission(src)
    if not Config.AcePermission then
        return true
    end
    return IsPlayerAceAllowed(src, Config.AcePermission)
end

local function Notify(src, message)
    TriggerClientEvent('chat:addMessage', src, {
        color = { 255, 122, 0 },
        args = { '[Skin]', message }
    })
end

RegisterNetEvent('charactermenu:requestOpen', function()
    local src = source

    if HasPermission(src) then
        TriggerClientEvent('charactermenu:openResult', src, true)
    else
        TriggerClientEvent('charactermenu:openResult', src, false)
        Notify(src, "Vous n'êtes pas autorisé à utiliser cette commande.")
    end
end)
