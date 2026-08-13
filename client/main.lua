local menuOpen = false
local applying = false

local FREEMODE_MALE_HASH = GetHashKey('mp_m_freemode_01')
local FREEMODE_FEMALE_HASH = GetHashKey('mp_f_freemode_01')

local COMPONENT_IDS = { 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 }
local PROP_IDS = { 0, 1, 2, 6, 7 }
local HAIR_COMPONENT_ID = 2

-- Index de l'overlay -> type de palette a utiliser pour sa couleur
-- (1 = palette cheveux/pilosite, 2 = palette maquillage). Meme convention
-- que la ressource fivem-appearance.
local OVERLAY_COLOR_TYPES = {
    [0] = 1, -- blemishes
    [1] = 1, -- barbe
    [2] = 1, -- sourcils
    [3] = 1, -- vieillissement
    [4] = 2, -- maquillage
    [5] = 2, -- blush
    [6] = 1, -- teint
    [7] = 1, -- dommages du soleil
    [8] = 2, -- rouge a levres
    [9] = 1, -- grains de beaute/taches de rousseur
    [10] = 1, -- poils torse
    [11] = 1  -- marques corporelles
}

local function IsFreemodeModel(modelHash)
    return modelHash == FREEMODE_MALE_HASH or modelHash == FREEMODE_FEMALE_HASH
end

-- Initialisation obligatoire du blend de tete des peds multijoueur : sans cet
-- appel, la tete peut s'afficher noire/corrompue apres un changement de modele.
local function InitFreemodeHead(ped)
    SetPedHeadBlendData(ped, 0, 0, 0, 0, 0, 0, 0.0, 0.0, 0.0, false)
end

local function GetHairDecoration(modelHash, hairStyle)
    local set
    if modelHash == FREEMODE_MALE_HASH then
        set = HairDecorations.male
    elseif modelHash == FREEMODE_FEMALE_HASH then
        set = HairDecorations.female
    else
        return nil
    end
    return set[hairStyle]
end

local function CaptureAppearance()
    local ped = PlayerPedId()
    local modelHash = GetEntityModel(ped)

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

    local overlays = {}
    if IsFreemodeModel(modelHash) then
        for i = 0, 11 do
            local _, value, _, firstColor, _, opacity = GetPedHeadOverlayData(ped, i)
            overlays[#overlays + 1] = {
                id = i,
                value = value or 255,
                color = firstColor or 0,
                opacity = opacity or 1.0
            }
        end
    end

    return {
        model = modelHash,
        components = components,
        props = props,
        overlays = overlays,
        hairColor = GetPedHairColor(ped),
        hairHighlight = GetPedHairHighlightColor(ped),
        eyeColor = GetPedEyeColor(ped)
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
    local isFreemode = IsFreemodeModel(modelHash)

    if isFreemode then
        InitFreemodeHead(ped)
    end

    local hairDrawable = nil

    for _, c in ipairs(snapshot.components or {}) do
        SetPedComponentVariation(ped, c.id, c.drawable, c.texture, c.palette or 0)
        if c.id == HAIR_COMPONENT_ID then
            hairDrawable = c.drawable
        end
    end

    for _, p in ipairs(snapshot.props or {}) do
        if p.index ~= nil and p.index >= 0 then
            SetPedPropIndex(ped, p.id, p.index, p.texture or 0, true)
        else
            ClearPedProp(ped, p.id)
        end
    end

    if isFreemode then
        for _, o in ipairs(snapshot.overlays or {}) do
            if o.value ~= nil and o.value ~= 255 then
                SetPedHeadOverlay(ped, o.id, o.value, o.opacity or 1.0)
                SetPedHeadOverlayColor(ped, o.id, OVERLAY_COLOR_TYPES[o.id] or 1, o.color or 0, o.color or 0)
            else
                SetPedHeadOverlay(ped, o.id, 255, 0.0)
            end
        end

        if snapshot.hairColor ~= nil then
            SetPedHairColor(ped, snapshot.hairColor, snapshot.hairHighlight or snapshot.hairColor)
        end

        if snapshot.eyeColor ~= nil then
            SetPedEyeColor(ped, snapshot.eyeColor)
        end

        ClearPedDecorations(ped)

        if hairDrawable then
            local decoration = GetHairDecoration(modelHash, hairDrawable)
            if decoration then
                AddPedDecorationFromHashes(ped, GetHashKey(decoration[1]), GetHashKey(decoration[2]))
            end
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

    ped = PlayerPedId()

    if IsFreemodeModel(modelHash) then
        InitFreemodeHead(ped)
    end

    SetPedDefaultComponentVariation(ped)
    SetModelAsNoLongerNeeded(modelHash)

    return true
end

local AQUATIC_MODEL_HASHES = {}
for _, name in ipairs(Config.AquaticModels) do
    AQUATIC_MODEL_HASHES[GetHashKey(name)] = true
end

-- Remet le joueur en Franklin en le protegeant le temps du changement :
-- gele + invincible pendant le swap pour eviter de reprendre des degats
-- (mort en boucle) ou de flotter/tomber avant que la collision soit chargee.
local function RescueFromAquaticModel()
    local ped = PlayerPedId()
    local coords = GetEntityCoords(ped)
    local heading = GetEntityHeading(ped)

    FreezeEntityPosition(ped, true)
    SetEntityInvincible(ped, true)

    if IsEntityDead(ped) then
        NetworkResurrectLocalPlayer(coords.x, coords.y, coords.z, heading, true, false)
        ped = PlayerPedId()
        FreezeEntityPosition(ped, true)
        SetEntityInvincible(ped, true)
    end

    local modelHash = GetHashKey(Config.DefaultModel)
    RequestModel(modelHash)
    local timeout = 0
    while not HasModelLoaded(modelHash) and timeout < 500 do
        Wait(10)
        timeout = timeout + 1
    end

    if HasModelLoaded(modelHash) then
        SetPlayerModel(PlayerId(), modelHash)
        SetModelAsNoLongerNeeded(modelHash)
    end

    local newPed = PlayerPedId()
    FreezeEntityPosition(newPed, true)
    SetEntityInvincible(newPed, true)
    RequestCollisionAtCoord(coords.x, coords.y, coords.z)

    local collisionTimeout = 0
    while not HasCollisionLoadedAroundEntity(newPed) and collisionTimeout < 100 do
        Wait(10)
        collisionTimeout = collisionTimeout + 1
    end

    SetPedDefaultComponentVariation(newPed)
    SetEntityHealth(newPed, GetEntityMaxHealth(newPed))
    PlaceEntityOnGroundProperly(newPed)

    FreezeEntityPosition(newPed, false)
    SetEntityInvincible(newPed, false)

    TriggerEvent('chat:addMessage', {
        color = { 255, 122, 0 },
        args = { '[Skin]', "Cette forme ne survit pas hors de l'eau : remis en Franklin." }
    })
end

-- Les peds d'animaux aquatiques meurent en continu des qu'ils ne sont plus
-- dans l'eau. On les rattrape AVANT la mort (des qu'ils sont hors de l'eau),
-- avec un filet de securite s'ils meurent quand meme trop vite.
CreateThread(function()
    while true do
        Wait(300)

        local ped = PlayerPedId()

        if AQUATIC_MODEL_HASHES[GetEntityModel(ped)] and (IsEntityDead(ped) or not IsEntityInWater(ped)) then
            RescueFromAquaticModel()
        end
    end
end)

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
