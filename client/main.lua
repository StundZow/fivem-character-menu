local menuOpen = false
local applying = false

local COMPONENT_IDS = { 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 }
local PROP_IDS = { 0, 1, 2, 6, 7 }

local function CaptureAppearance()
    local ped = PlayerPedId()

    local components = {}
    for _, id in ipairs(COMPONENT_IDS) do
        components[#components + 1] = {
            id = id,
            drawable = GetPedDrawableVariation(ped, id),
            texture = GetPedTextureVariation(ped, id),
            palette = GetPedPaletteVariation(ped, id)
        }
    end

    local props = {}
    for _, id in ipairs(PROP_IDS) do
        props[#props + 1] = {
            id = id,
            index = GetPedPropIndex(ped, id),
            texture = GetPedPropTextureIndex(ped, id)
        }
    end

    return {
        model = GetEntityModel(ped),
        components = components,
        props = props
    }
end

local function ApplySnapshot(snapshot)
    local modelHash = tonumber(snapshot and snapshot.model)

    if not modelHash or not IsModelInCdimage(modelHash) or not IsModelValid(modelHash) then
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

    local coords = GetEntityCoords(PlayerPedId())

    SetPlayerModel(PlayerId(), modelHash)
    RequestCollisionAtCoord(coords.x, coords.y, coords.z)

    local ped = PlayerPedId()

    for _, c in ipairs(snapshot.components or {}) do
        SetPedComponentVariation(ped, c.id, c.drawable, c.texture, c.palette or 0)
    end

    for _, p in ipairs(snapshot.props or {}) do
        if p.index ~= nil and p.index >= 0 then
            SetPedPropIndex(ped, p.id, p.index, p.texture or 0, true)
        else
            ClearPedProp(ped, p.id)
        end
    end

    SetModelAsNoLongerNeeded(modelHash)

    return true
end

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

RegisterNUICallback('captureOutfit', function(_, cb)
    cb(CaptureAppearance())
end)

RegisterNUICallback('applySaved', function(data, cb)
    if applying then
        cb({ ok = false })
        return
    end

    applying = true
    local ok = ApplySnapshot(data.snapshot)
    applying = false

    cb({ ok = ok })
end)

CreateThread(function()
    TriggerEvent('chat:addSuggestion', '/' .. Config.Command, 'Ouvrir le menu de selection de personnage')
end)
