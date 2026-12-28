import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function renderJournal(dir, post) {
  const origin = 'https://mydifl.com';
  const url = origin + '/blog/' + post.id + '/';
  const image = origin + '/assets/journal01-coast.webp';
  const org = { '@type': 'Organization', name: 'DIFL — Dante Institute of Foreign Languages', url: origin };
  for (const lang of ['en', 'ja']) {
    const ja = lang === 'ja';
    const out = ja ? join(dir, 'ja') : dir;
    const canonical = ja ? url + 'ja/' : url;
    const headline = ja ? '「紅茶を一つ」の先にある日本語｜ジャイプールの日本語教室' : post.title;
    const description = ja
      ? '喫茶店で紅茶を注文し、店員の質問に答える練習から始めましょう。ジャイプールの日本語教室とオンライン授業の選び方、受講料の比べ方、JLPT N5で測れる力を紹介します。'
      : post.desc;
    const schema = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline,
      description, image, inLanguage: lang, datePublished: post.dateModified,
      mainEntityOfPage: canonical, author: org, publisher: org };
    const body = await readFile(new URL('../content/journal01/' + lang + '.html', import.meta.url), 'utf8');
    await mkdir(out, { recursive: true });
    await writeFile(join(out, 'index.html'), `<!doctype html>
<html lang="${lang}" data-initial-post="${post.id}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${headline}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${url}">
<link rel="alternate" hreflang="ja" href="${url}ja/">
<link rel="alternate" hreflang="x-default" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${headline}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/difl-logo-clean.png">
<link rel="stylesheet" href="/assets/journal01.css">
<link rel="stylesheet" href="/assets/privacy-consent-v1.css">
<script src="/assets/google-consent-v1.js?v=20260930-light"></script>
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head><body id="top">
${body}
<script src="/assets/tawk-safe-v4.js?compact=1" defer></script>
</body></html>`);
  }
}
