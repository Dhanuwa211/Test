const pick = (a) => a[Math.floor(Math.random() * a.length)];

const jokes = [
  "ඩොක්ටර්: ඔයාට නිදිමත ද? රෝගියා: නෑ සර්, මම ඉතින් ඔෆිස් එකේ වැඩ කරන්නේ 😴",
  "Teacher: 1+1 කීයද? Student: ඔයාගේ phone එකේ calculator බලන්න සර් 😂",
  "WiFi password අහපුවම හැමෝම පවුල් ගැන අහනවා වගේ 😅",
  "Exam එකට කලින් රෑ: 'හෙට පටන් ගන්නවා' - ඒ රෑම 12 යි 🤣",
];
const facts = [
  "මීයෙකුට ඇඟිලි 4ක් ඉදිරිපස පාදවල ඇති, පසුපස පාදවල 5ක් ඇත 🐭",
  "මී පැණි කවදාවත් නරක් වෙන්නේ නැහැ 🍯",
  "සාගර පතුලේ තවමත් අනාවරණය නොකළ ප්‍රදේශ බොහොමයක් තියෙනවා 🌊",
  "ඔක්ටෝපස් කෙනෙකුට හදවත් 3ක් තියෙනවා 🐙",
];

module.exports = [
  { name: "joke", category: "fun", desc: "විහිළුවක්", run: ({ reply }) => reply(`😂 ${pick(jokes)}`) },
  { name: "fact", category: "fun", desc: "රසවත් කරුණක්", run: ({ reply }) => reply(`💡 ${pick(facts)}`) },
  {
    name: "dice",
    category: "fun",
    desc: "දාදු කැටය",
    run: ({ reply }) => reply(`🎲 ඔයාට ලැබුනේ: *${1 + Math.floor(Math.random() * 6)}*`),
  },
  {
    name: "flip",
    category: "fun",
    desc: "කාසියක් උඩ දාන්න",
    run: ({ reply }) => reply(`🪙 ${Math.random() < 0.5 ? "Heads (සිරස)" : "Tails (අගය)"}`),
  },
  {
    name: "say",
    category: "fun",
    usage: "<text>",
    desc: "ටෙක්ස්ට් repeat",
    run: ({ reply, arg, prefix }) => (arg ? reply(arg) : reply(`උදාහරණය: ${prefix}say Hello`)),
  },
];
