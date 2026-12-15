import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { journeyProgress } from '../src/journey-motion.js';

const file = name => readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8');

test('scroll positions map to a shared, clamped journey progress', () => {
    assert.equal(journeyProgress(2000, 1000), 0);
    assert.equal(journeyProgress(950, 1000), 0);
    assert.equal(journeyProgress(690, 1000), .5);
    assert.equal(journeyProgress(430, 1000), 1);
    assert.equal(journeyProgress(-500, 1000), 1);
    assert.equal(journeyProgress(0, 0), 1);
});

test('search metadata and crawl files agree on the portfolio homepage', () => {
    const html = file('index.html');
    const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
    assert.ok(canonical);
    assert.equal(html.match(/<h1\b/g).length, 1);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(schema['@type'], 'ProfilePage');
    assert.equal(schema.mainEntity['@type'], 'Person');
    assert.equal(schema.url, canonical);
    assert.equal(schema.mainEntity.url, canonical);
    assert.ok(html.includes(`property="og:url" content="${canonical}"`));
    assert.ok(file('sitemap.xml').includes(`<loc>${canonical}</loc>`));
    assert.ok(file('robots.txt').includes(`Sitemap: ${canonical}sitemap.xml`));
});

test('all three journey cards use local, described screenshots', () => {
    const html = file('index.html');
    const slides = [...html.matchAll(/class="journey-media" href="(media\/[^"]+\.webp)"[\s\S]*?<img src="(media\/[^"]+\.webp)" alt="([^"]+)"/g)];
    assert.equal(slides.length, 3);
    for (const [, link, image, alt] of slides) {
        assert.equal(link, image);
        assert.ok(alt.length > 10);
        assert.equal(readFileSync(new URL(`../src/${image}`, import.meta.url)).toString('ascii', 8, 12), 'WEBP');
    }
});
