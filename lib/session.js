const fs = require("fs");
const path = require("path");
const pino = require("pino");
const { Boom } = require("@hapi/boom");
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  Browsers,
} = require("@whiskeysockets/baileys");

const config = require("../config");
const site = require("./site");
const { handleMessage } = require("./handler");
const { cacheMessage, onRevoke } = require("./antidelete");

const SESSIONS_DIR = path.join(__dirname, "..", "sessions");
fs.mkdirSync(SESSIONS_DIR, { recursive: true });

const logger = pino({ level: "silent" });
const sockets = new Map(); // number -> sock
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanNumber(input) {
  let n = String(input || "").replace(/\D/g, "");
  if (n.startsWith("0")) n = config.DEFAULT_COUNTRY_CODE + n.slice(1);
  return n;
}

function validNumber(n) {
  return /^\d{9,15}$/.test(n);
}

function sessionDir(number) {
  return path.join(SESSIONS_DIR, number);
}

function removeSession(number) {
  sockets.delete(number);
  fs.rmSync(sessionDir(number), { recursive: true, force: true });
}

/**
 * Start (or resume) a session for a number.
 * If `wantCode` is true and the number is not yet registered, returns a pairing code.
 */
async function startSession(number, wantCode = false) {
  const dir = sessionDir(number);
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    browser: Browsers.ubuntu("Chrome"),
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    markOnlineOnConnect: false,
    syncFullHistory: false,
  });

  sockets.set(number, sock);
  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log(`✅ [${number}] connected`);
      try {
        const S = site.get();
        await sock.sendMessage(sock.user.id.split(":")[0] + "@s.whatsapp.net", {
          text:
            `${S.logoEmoji} *${S.botName}* connected successfully!\n\n` +
            `${S.prefix}menu ගහලා commands බලන්න.\n\n` +
            `👤 Owner : ${S.ownerName}\n📞 wa.me/${S.ownerNumber}\n\n${S.footer}`,
        });
      } catch (_) {}
    }

    if (connection === "close") {
      if (sockets.get(number) !== sock) return; // replaced / removed on purpose
      const code = new Boom(lastDisconnect?.error)?.output?.statusCode;
      if (code === DisconnectReason.loggedOut || code === 401) {
        console.log(`🚪 [${number}] logged out - session removed`);
        removeSession(number);
      } else if (!state.creds.registered && !wantCode) {
        // never completed pairing, drop it
        removeSession(number);
      } else {
        console.log(`♻️ [${number}] reconnecting (code ${code})`);
        await sleep(3000);
        startSession(number).catch((e) => console.error(e.message));
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    for (const msg of messages) {
      cacheMessage(sock, msg);
      const wasDelete = await onRevoke(sock, msg).catch((e) => {
        console.error("[antidelete]", e.message);
        return false;
      });
      if (wasDelete || type !== "notify") continue;
      handleMessage(sock, msg).catch(() => {});
    }
  });

  if (wantCode && !state.creds.registered) {
    await sleep(2500);
    const code = await sock.requestPairingCode(number);
    return code?.match(/.{1,4}/g)?.join("-") || code;
  }
  return null;
}

/** Create pairing code for a new user */
async function createPairing(rawNumber) {
  const number = cleanNumber(rawNumber);
  if (!validNumber(number)) throw new Error("වැරදි number එකක්. උදා: 94771234567");

  if (sockets.has(number) && fs.existsSync(path.join(sessionDir(number), "creds.json"))) {
    const creds = JSON.parse(fs.readFileSync(path.join(sessionDir(number), "creds.json")));
    if (creds.registered) throw new Error("මෙම number එක දැනටමත් pair වෙලා තියෙනවා.");
  }
  if (sockets.size >= config.MAX_SESSIONS && !sockets.has(number)) {
    throw new Error("Server එක පිරිලා. Owner ව contact කරන්න.");
  }

  // clean any half-finished attempt
  const old = sockets.get(number);
  if (old) {
    try { old.end(undefined); } catch (_) {}
    sockets.delete(number);
  }
  fs.rmSync(sessionDir(number), { recursive: true, force: true });

  const code = await startSession(number, true);
  return { number, code };
}

/** Restore all saved sessions on boot */
async function restoreAll() {
  const dirs = fs.readdirSync(SESSIONS_DIR).filter((d) => /^\d+$/.test(d));
  for (const number of dirs) {
    try {
      await startSession(number);
      await sleep(1500);
    } catch (e) {
      console.error(`restore ${number} failed:`, e.message);
    }
  }
  console.log(`🔁 Restored ${dirs.length} session(s)`);
}

function listSessions() {
  return [...sockets.entries()].map(([number, sock]) => ({
    number,
    registered: !!sock.authState?.creds?.registered,
    connected: !!sock.user,
  }));
}

/** Admin: log a number out and delete its session */
async function removeBySession(number) {
  const sock = sockets.get(number);
  sockets.delete(number);
  if (sock) {
    try { await sock.logout(); } catch (_) {}
    try { sock.end(undefined); } catch (_) {}
  }
  fs.rmSync(sessionDir(number), { recursive: true, force: true });
  return !!sock;
}

module.exports = { createPairing, restoreAll, listSessions, removeBySession, sockets };
