#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const index = JSON.parse(fs.readFileSync(path.join(root, "data/devices.json"), "utf8"));
const all = [];
for (const partName of index.parts) {
  const partPath = path.join(root, "data", partName);
  const part = JSON.parse(fs.readFileSync(partPath, "utf8"));
  if (!Array.isArray(part.devices)) throw new Error(partName + ": devices must be an array");
  all.push(...part.devices);
}
const errors = [];
const ids = new Set();
const names = new Set();
for (const device of all) {
  const label = device.brand + " " + device.model;
  if (!device.id || ids.has(device.id)) errors.push(label + ": duplicate or missing id");
  ids.add(device.id);
  if (!device.brand || !device.model) errors.push(label + ": missing brand/model");
  if (names.has(label)) errors.push(label + ": duplicate model");
  names.add(label);
  const configs = device.memory_configurations;
  if (!Array.isArray(configs) || configs.length === 0) {
    errors.push(label + ": no memory configurations");
    continue;
  }
  const seen = new Set();
  for (const config of configs) {
    if (!Number.isInteger(config.storage_gb) || config.storage_gb <= 0) errors.push(label + ": invalid storage_gb");
    if (seen.has(config.storage_gb)) errors.push(label + ": duplicate memory configuration " + config.storage_gb);
    seen.add(config.storage_gb);
    if (!Number.isFinite(config.market_price_rub) || config.market_price_rub <= 0) errors.push(label + ": missing/invalid price for " + config.storage_gb + " GB");
  }
  const maximum = Math.max(...configs.map(c => c.storage_gb));
  if (device.max_memory_gb !== maximum) errors.push(label + ": max_memory_gb must equal " + maximum);
}
if (index.device_count !== all.length) errors.push("devices.json count mismatch: expected " + index.device_count + ", found " + all.length);
if (errors.length) {
  console.error("Data validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exitCode = 1;
} else {
  console.log("Data validation passed: " + all.length + " devices, unique models and configurations, prices and max memory are valid.");
}
