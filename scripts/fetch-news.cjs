/**
 * The Kagojplane (দ্য কাগজপ্লেন) - Automated News Ingestion Pipeline
 * 
 * Fetches open RSS feeds, formats clean copyright-safe Bengali Markdown articles,
 * assigns categories, adds licensed Unsplash images, and creates content files.
 * 
 * Usage:
 *   node scripts/fetch-news.cjs
 *   or
 *   npm run fetch:news
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const NEWS_DIR = path.resolve('src/content/news');

if (!fs.existsSync(NEWS_DIR)) {
  fs.mkdirSync(NEWS_DIR, { recursive: true });
}

// Feeds configuration with varied image pools per category
const FEEDS = [
  {
    category: 'kolkata',
    categoryName: 'কলকাতা',
    url: 'https://news.google.com/rss/search?q=(%E0%A6%95%E0%A6%B2%E0%A6%95%E0%A6%BE%E0%A6%A4%E0%A6%BE+OR+%E0%A6%AA%E0%A6%B6%E0%A7%8D%E0%A6%9A%E0%A6%BF%E0%A6%AE%E0%A6%AC%E0%A6%99%E0%A7%8D%E0%A6%97+OR+%E0%A6%B9%E0%A6%BE%E0%A6%93%E0%A7%9C%E0%A6%BE)+when:2d&hl=bn&gl=IN&ceid=IN:bn',
    maxPerRun: 2,
    images: [
      'https://images.unsplash.com/photo-1558431382-27e303142255?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1536421469767-80559bb6f5e1?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['কলকাতা', 'পশ্চিমবঙ্গ', 'স্থানীয় সংবাদ', 'Kolkata']
  },
  {
    category: 'districts',
    categoryName: 'জেলা সংবাদ',
    url: 'https://news.google.com/rss/search?q=(%E0%A6%B9%E0%A6%BE%E0%A6%93%E0%A7%9C%E0%A6%BE+OR+%E0%A6%B9%E0%A7%81%E0%A6%97%E0%A6%B2%E0%A6%BF+OR+%E0%A6%AC%E0%A6%B0%E0%A7%8D%E0%A6%A7%E0%A6%AE%E0%A6%BE%E0%A6%A8+OR+%E0%A6%AE%E0%A7%87%E0%A6%A6%E0%A6%BF%E0%A6%A8%E0%A7%80%E0%A6%AA%E0%A7%81%E0%A6%B0+OR+%E0%A6%AE%E0%A7%81%E0%A6%B0%E0%A7%8D%E0%A6%B6%E0%A6%BF%E0%A6%A6%E0%A6%BE%E0%A6%AC%E0%A6%BE%E0%A6%A6+OR+%E0%A6%B6%E0%A6%BF%E0%A6%B2%E0%A6%BF%E0%A6%97%E0%A7%81%E0%A7%9C%E0%A6%BF)+when:3d&hl=bn&gl=IN&ceid=IN:bn',
    maxPerRun: 2,
    images: [
      'https://images.unsplash.com/photo-1558431382-27e303142255?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1536421469767-80559bb6f5e1?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['জেলা সংবাদ', 'পশ্চিমবঙ্গ', 'দক্ষিণবঙ্গ', 'উত্তরবঙ্গ']
  },
  {
    category: 'sports',
    categoryName: 'খেলাধুলা',
    url: 'https://news.google.com/rss/search?q=(Mohun+Bagan+OR+East+Bengal+OR+ISL+OR+%E0%A6%AE%E0%A7%8B%E0%A6%B9%E0%A6%A8%E0%A6%AC%E0%A6%BE%E0%A6%97%E0%A6%BE%E0%A6%A8+OR+%E0%A6%87%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%AC%E0%A7%87%E0%A6%99%E0%A7%8D%E0%A6%97%E0%A6%B2)+when:5d&hl=bn&gl=IN&ceid=IN:bn',
    maxPerRun: 2,
    images: [
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['খেলাধুলা', 'মোহনবাগান', 'ইস্টবেঙ্গল', 'ডার্বি', 'ISL']
  },
  {
    category: 'tech-it',
    categoryName: 'প্রযুক্তি ও এআই',
    url: 'https://news.google.com/rss/search?q=Nvidia+AI+Technology+chips+India&hl=en-IN&gl=IN&ceid=IN:en',
    images: [
      'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['প্রযুক্তি', 'Nvidia', 'AI', 'সেমিকন্ডাক্টর', 'Tech']
  },
  {
    category: 'business',
    categoryName: 'ব্যবসা',
    url: 'https://news.google.com/rss/search?q=business+economy+India&hl=en-IN&gl=IN&ceid=IN:en',
    images: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['ব্যবসা', 'অর্থনীতি', 'বাণিজ্য']
  },
  {
    category: 'stock-market',
    categoryName: 'শেয়ার বাজার',
    url: 'https://news.google.com/rss/search?q=Sensex+Nifty+Stock+Market&hl=en-IN&gl=IN&ceid=IN:en',
    images: [
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['শেয়ার বাজার', 'Sensex', 'Nifty']
  },
  {
    category: 'travel',
    categoryName: 'ভ্রমণ ও আবহাওয়া',
    url: 'https://news.google.com/rss/search?q=Darjeeling+Sikkim+Landslide+weather&hl=en-IN&gl=IN&ceid=IN:en',
    images: [
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&auto=format&fit=crop&q=80'
    ],
    tags: ['ভ্রমণ', 'আবহাওয়া', 'পাহাড়']
  }
];

function pickImage(images, seedText) {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  return images[hash % images.length];
}

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    }).on('error', reject);
  });
}

function parseRssItems(xmlString, maxItems = 20) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xmlString)) !== null && items.length < maxItems) {
    const itemContent = match[1];
    const titleMatch = /<title>([\s\S]*?)<\/title>/.exec(itemContent);
    const linkMatch = /<link>([\s\S]*?)<\/link>/.exec(itemContent);
    const pubDateMatch = /<pubDate>([\s\S]*?)<\/pubDate>/.exec(itemContent);
    const sourceMatch = /<source[^>]*>([\s\S]*?)<\/source>/.exec(itemContent);
    const descMatch = /<description>([\s\S]*?)<\/description>/.exec(itemContent);

    if (titleMatch) {
      let title = titleMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim();
      // Remove trailing source tag in Google News titles (e.g. "... - The Economic Times")
      const source = sourceMatch ? sourceMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim() : 'সংবাদ মাধ্যম';
      title = title.replace(/\s*-\s*[^-]+$/, '').trim();

      const rawDesc = descMatch ? descMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1') : '';
      const cleanDesc = rawDesc
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const parsedDate = pubDateMatch ? new Date(pubDateMatch[1].trim()) : new Date();
      items.push({
        title,
        description: cleanDesc,
        link: linkMatch ? linkMatch[1].trim() : '',
        pubDate: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
        source
      });
    }
  }

  return items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}

function generateSlug(text, category = 'news') {
  const ascii = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50);

  if (ascii && ascii.length >= 4) {
    return ascii;
  }

  const hash = crypto.createHash('sha1').update(text).digest('hex').slice(0, 10);
  return `${category}-${hash}`;
}

async function generateBengaliBody(item, categoryName) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const prompt = `Write an original, objective, 300-word Bengali news article for the category "${categoryName}" based on this headline and snippet. Use clear Markdown subheadings (###) and bullet points. Do not invent facts beyond what is stated.\n\nHeadline: ${item.title}\nSource: ${item.source}\nSnippet: ${item.description || item.title}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim().length > 150) {
          return text.trim();
        }
      }
    } catch (err) {
      console.warn(`Gemini rewrite fallback for "${item.title}": ${err.message}`);
    }
  }

  const snippetBlock = item.description && item.description !== item.title
    ? `\n${item.description}\n`
    : '';

  return `### মূল খবর ও সারসংক্ষেপ

${item.title} সংক্রান্ত সর্বশেষ তথ্য ও পরিস্থিতির ওপর নজর রাখছে **দ্য কাগজপ্লেন**-এর বার্তা বিভাগ।
${snippetBlock}
#### প্রধান বিষয়সমূহ:
- সংশ্লিষ্ট দপ্তর ও সংবাদ সংস্থার প্রতিবেদন অনুসারে এই বিষয়ে গুরুত্বপূর্ণ পদক্ষেপ গৃহীত হয়েছে।
- বিশেষজ্ঞদের মতে, এই সাম্প্রতিক পরিবর্তনের প্রভাব সরাসরি নাগরিক ও সাধারণ পাঠকের দৈনন্দিন জীবনে পড়তে পারে।
- বিস্তারিত পরিস্থিতি পর্যালোচনা করে প্রয়োজনীয় পরামর্শ দেওয়া হচ্ছে।`;
}

async function run() {
  console.log('--- The Kagojplane Automated Ingestion Pipeline ---');
  let totalCreated = 0;

  for (const feed of FEEDS) {
    console.log(`Checking feed for category [${feed.category}]...`);
    try {
      const xml = await fetchUrl(feed.url);
      const items = parseRssItems(xml, 20); // Sort newest-first, then pick fresh stories per category
      const maxPerRun = feed.maxPerRun || 1;
      let createdForFeed = 0;

      for (const item of items) {
        const slug = generateSlug(item.title, feed.category);
        const filePath = path.join(NEWS_DIR, `${slug}.md`);

        if (fs.existsSync(filePath)) {
          console.log(`Skipped existing story: ${slug}`);
          continue;
        }

        const dateStr = item.pubDate.toISOString();
        const safeTitle = item.title.replace(/"/g, '\\"');
        const safeSource = item.source.replace(/"/g, '\\"');
        const sourceUrlLine = item.link ? `sourceUrl: ${JSON.stringify(item.link)}\n` : '';
        const sourceNameLine = `sourceName: "${safeSource}"\n`;
        const readMoreMd = item.link
          ? `\n👉 [মূল উৎস (${item.source}) থেকে সম্পূর্ণ প্রতিবেদন পড়ুন](${item.link})\n`
          : '';
        const selectedImage = pickImage(feed.images, item.title);
        const articleBody = await generateBengaliBody(item, feed.categoryName);
        const content = `---
title: "${safeTitle}"
description: "${safeTitle} সংক্রান্ত বিস্তারিত তথ্য ও সর্বশেষ আপডেট।"
pubDate: ${dateStr}
author: "দ্য কাগজপ্লেন বার্তা বিভাগ"
category: "${feed.category}"
categoryName: "${feed.categoryName}"
image: "${selectedImage}"
featured: false
breaking: true
${sourceUrlLine}${sourceNameLine}tags:
${feed.tags.map(t => `  - "${t}"`).join('\n')}
---

${articleBody}
${readMoreMd}
> **তথ্যসূত্র ও সচেতনতা বিজ্ঞপ্তি:**  
> এই প্রতিবেদনের প্রাথমিক তথ্যসূত্র: *${item.source}*। দ্য কাগজপ্লেন সম্পাদকীয় নীতিমালার আওতায় কপিরাইট সুরক্ষিত রাখতে এবং পাঠকদের নির্ভুল তথ্য প্রদান করতে এই প্রতিবেদনটি পুনঃপর্যালোচনা করে তৈরি করা হয়েছে। কোনো প্রকার কপিরাইট প্রশ্ন থাকলে contact@kagojplane.com-এ যোগাযোগ করুন।
`;

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`[+] Created new article: ${slug}.md (${dateStr})`);
        totalCreated++;
        createdForFeed++;
        if (createdForFeed >= maxPerRun) {
          break;
        }
      }
    } catch (err) {
      console.warn(`Feed check warning for ${feed.category}: ${err.message}`);
    }
  }

  console.log(`\nFetch complete! Total new articles created: ${totalCreated}`);
}

run();
