const fs = require("fs");
const path = require("path");

const SESSIONS_DIR = path.join(__dirname, "..", "sessions");

const DEFAULTS = {
  antidelete: true, // on/off
  antidelete_mode: "inbox", // "inbox" = ඔයාගේම chat එකට, "chat" = delete කරපු chat එකේම
};

const file = (n) => path.join(SESSIONS_DIR, n, "settings.json");

function get(number) {
  try {
    return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(file(number), "utf8")) };
  } catch (_) {
    return { ...DEFAULTS };
  }
}

function set(number, patch) {
  const next = { ...get(number), ...patch };
  fs.mkdirSync(path.join(SESSIONS_DIR, number), { recursive: true });
  fs.writeFileSync(file(number), JSON.stringify(next, null, 2));
  return next;
}

module.exports = { get, set, DEFAULTS };
