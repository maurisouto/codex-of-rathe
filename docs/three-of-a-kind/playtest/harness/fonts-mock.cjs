// Offline stand-in for Google Fonts during agent playtests: every family maps to a local Lato file.
const file = '/usr/share/fonts/truetype/lato/Lato-Regular.ttf';
module.exports = new Proxy({}, {
  get(_, url) {
    if (typeof url !== 'string' || !url.startsWith('http')) return undefined;
    const families = [...new URL(url).searchParams.getAll('family')].map((f) => f.split(':')[0].replace(/\+/g, ' '));
    return families.map((family) => `/* latin */\n@font-face {\n  font-family: '${family}';\n  font-style: normal;\n  font-weight: 400;\n  font-display: swap;\n  src: url(${file}) format('truetype');\n  unicode-range: U+0000-00FF;\n}\n`).join('\n');
  },
});
