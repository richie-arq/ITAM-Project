// Asset Types
export var AssetType;
(function (AssetType) {
    AssetType["LAPTOP"] = "laptop";
    AssetType["DESKTOP"] = "desktop";
    AssetType["SERVIDOR"] = "servidor";
    AssetType["MONITOR"] = "monitor";
    AssetType["PRINTER"] = "printer";
    AssetType["TELEFONO"] = "telefono";
    AssetType["TABLET"] = "tablet";
    AssetType["ROUTER"] = "router";
    AssetType["SWITCH"] = "switch";
    AssetType["OTRO"] = "otro";
})(AssetType || (AssetType = {}));
export var AssetStatus;
(function (AssetStatus) {
    AssetStatus["ACTIVO"] = "activo";
    AssetStatus["EN_REPARACION"] = "en_reparacion";
    AssetStatus["EN_INVENTARIO"] = "en_inventario";
    AssetStatus["BAJA"] = "baja";
})(AssetStatus || (AssetStatus = {}));
