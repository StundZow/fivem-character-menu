local menuOpen = false
local applying = false

local function ApplyModel(modelName)
    local modelHash = GetHashKey(modelName)

    if not IsModelInCdimage(modelHash) or not IsModelValid(modelHash) then
        return false
    end

    RequestModel(modelHash)
    local timeout = 0
    while not HasModelLoaded(modelHash) and timeout < 500 do
        Wait(10)
        timeout = timeout + 1
    end

    if not HasModelLoaded(modelHash) then
        return false
    end

    local ped = PlayerPedId()
    local coords = GetEntityCoords(ped)

    SetPlayerModel(PlayerId(), modelHash)
    RequestCollisionAtCoord(coords.x, coords.y, coords.z)
    SetPedDefaultComponentVariation(PlayerPedId())
    SetModelAsNoLongerNeeded(modelHash)

    return true
end

local function OpenMenu()
    if menuOpen then return end
    menuOpen = true
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'open' })
end

local function CloseMenu()
    if not menuOpen then return end
    menuOpen = false
    SetNuiFocus(false, false)
    SendNUIMessage({ action = 'close' })
end

RegisterCommand(Config.Command, function()
    TriggerServerEvent('charactermenu:requestOpen')
end, false)

RegisterKeyMapping(Config.Command, 'Ouvrir le menu de selection de personnage', 'keyboard', Config.MenuKey)

RegisterNetEvent('charactermenu:openResult', function(allowed)
    if allowed then
        OpenMenu()
    end
end)

RegisterNUICallback('close', function(_, cb)
    CloseMenu()
    cb('ok')
end)

RegisterNUICallback('selectPed', function(data, cb)
    if applying then
        cb({ ok = false })
        return
    end

    applying = true
    local ok = ApplyModel(data.model)
    applying = false

    cb({ ok = ok })
end)

RegisterNUICallback('reset', function(_, cb)
    if applying then
        cb({ ok = false })
        return
    end

    applying = true
    local ok = ApplyModel(Config.DefaultModel)
    applying = false

    cb({ ok = ok })
end)

CreateThread(function()
    TriggerEvent('chat:addSuggestion', '/' .. Config.Command, 'Ouvrir le menu de selection de personnage')
end)
