const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("appInfo", {
    name: "Smart Light Control",
    version: "1.0.0"
});