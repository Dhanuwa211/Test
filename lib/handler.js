const site = require("./site");
const { registry } = require("./commands");

function getText(msg) {
  const m = msg.message || {};
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.ephemeralMessage?.message?.extendedTextMessage?.text ||
    m.ephemeralMessage?.message?.conversation ||
    ""
  );
}

async function handleMessage(sock, msg) {
  if (!msg.message || msg.key.remoteJid === "status@broadcast") return;

  const S = site.get();
  const text = getText(msg).trim();
  if (!text.startsWith(S.prefix)) return;

  const [raw, ...args] = text.slice(S.prefix.length).trim().split(/\s+/);
  const name = (raw || "").toLowerCase();
  const cmd = registry.get(name);
  if (!cmd) return;

  const jid = msg.key.remoteJid;
  const isGroup = jid.endsWith("@g.us");
  const sender = msg.key.participant || jid;
  const reply = (t) => sock.sendMessage(jid, { text: t }, { quoted: msg });

  const ctx = {
    sock, msg, jid, isGroup, sender, reply, args,
    arg: args.join(" "),
    command: name,
    site: S,
    prefix: S.prefix,
    pushName: msg.pushName,
    fromMe: !!msg.key.fromMe,
    groupMeta: () => sock.groupMetadata(jid),
    isGroupAdmin: async () => {
      if (!isGroup) return false;
      if (msg.key.fromMe) return true;
      const meta = await sock.groupMetadata(jid);
      return meta.participants.some((p) => p.id === sender && p.admin);
    },
  };

  try {
    if (cmd.ownerOnly && !ctx.fromMe) return reply("❌ Bot owner ට පමණක් (ඔයාගේම number එකෙන් ගහන්න).");
    if (cmd.groupOnly && !isGroup) return reply("❌ මෙය ගෘප් එකක පමණක් වැඩ කරයි.");
    if (cmd.adminOnly && !(await ctx.isGroupAdmin())) return reply("❌ Admin ලාට පමණක්.");
    await cmd.run(ctx);
  } catch (e) {
    console.error(`[cmd:${name}]`, e.message);
  }
}

module.exports = { handleMessage };
