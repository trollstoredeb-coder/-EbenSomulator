// Утилиты сохранения для будущего разделения игрового состояния.
export function readSave(key = "reseller-save") { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } }
export function writeSave(value, key = "reseller-save") { localStorage.setItem(key, JSON.stringify(value)); }
