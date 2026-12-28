import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const editions = {
  '01': { locale: 'ja', title: '「紅茶を一つ」の先にある日本語｜ジャイプールの日本語教室',
    description: '喫茶店で紅茶を注文し、店員の質問に答える練習から始めましょう。ジャイプールの日本語教室とオンライン授業の選び方、受講料の比べ方、JLPT N5で測れる力を紹介します。' },
  '02': { locale: 'fr', title: 'Cours de français à Jaipur : échanger un billet de train',
    description: 'Au guichet à Paris, demandez un échange et vérifiez votre heure d’arrivée. Comparez les cours à Jaipur et en ligne pour préparer le DELF A1.' },
  '03': { locale: 'zh', title: '斋浦尔中文课：在苏州买丝绸，听清十四和四十',
    description: '在苏州的丝绸店里练习听辨“十四”和“四十”，用中文问价、核对数量。试试双人听力练习，学会区分声母和声调，再看看如何选择斋浦尔的线下课和在线中文课。' },
  '04': { locale: 'it', title: 'Corsi di italiano a Jaipur: la prima o la seconda a sinistra?',
    description: 'Chiedi indicazioni a Firenze, prova un gioco a coppie con una mappa e scopri come partire dall’hindi per imparare l’italiano a Jaipur o online.' },
  '05': { locale: 'hi', title: 'जयपुर में स्पोकन इंग्लिश: इंटरव्यू में शब्द याद न आए तो?',
    description: 'हिन्दी की मदद से अंग्रेज़ी में इंटरव्यू का अभ्यास करें। ग्राहक को जवाब देने के चार तरीके आज़माएँ और जानें कि जयपुर या ऑनलाइन कक्षा कैसे चुनें।' },
};

export async function renderJournal(dir, post) {
  const origin = 'https://mydifl.com';
  const url = origin + '/blog/' + post.id + '/';
  const image = origin + post.cover;
  const edition = editions[post.journal];
  const alternate = url + edition.locale + '/';
  const org = { '@type': 'Organization', name: 'DIFL — Dante Institute of Foreign Languages', url: origin };
  for (const lang of ['en', edition.locale]) {
    const translated = lang === edition.locale;
    const out = translated ? join(dir, lang) : dir;
    const canonical = translated ? alternate : url;
    const headline = translated ? edition.title : post.title;
    const description = translated ? edition.description : post.desc;
    const schema = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline,
      description, image, inLanguage: lang, datePublished: post.dateModified,
      mainEntityOfPage: canonical, author: org, publisher: org };
    const body = await readFile(new URL(`../content/journal${post.journal}/${lang}.html`, import.meta.url), 'utf8');
    await mkdir(out, { recursive: true });
    await writeFile(join(out, 'index.html'), `<!doctype html>
<html lang="${lang}" data-initial-post="${post.id}" data-issue="${post.journal}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${headline}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${url}">
<link rel="alternate" hreflang="${edition.locale}" href="${alternate}">
<link rel="alternate" hreflang="x-default" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${headline}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/difl-logo-clean.png">
<link rel="stylesheet" href="/assets/journal01.css">
${post.journal === '01' ? '' : '<link rel="stylesheet" href="/assets/journal-editions.css">'}
<link rel="stylesheet" href="/assets/privacy-consent-v1.css">
<script src="/assets/google-consent-v1.js?v=20260930-light"></script>
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head><body id="top">
${body}
<script src="/assets/tawk-safe-v4.js?compact=1" defer></script>
</body></html>`);
  }
}
