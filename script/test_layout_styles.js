'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const classes = readFileSync(join(root, '_sass/classes.sass'), 'utf8');
const basic = readFileSync(join(root, '_sass/basic.sass'), 'utf8');

function declarationsFor(source, selector) {
  const lines = source.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === selector);
  assert.notEqual(start, -1, `Missing ${selector} block`);

  const declarations = {};

  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.length > 0 && !line.startsWith(' ')) break;

    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//') || !trimmed.includes(':')) continue;

    const separator = trimmed.indexOf(':');
    declarations[trimmed.slice(0, separator)] = trimmed.slice(separator + 1).trim();
  }

  return declarations;
}

const catalogTable = declarationsFor(classes, '.catalog-table');
const catalogRail = declarationsFor(classes, '.catalog-table::before');
const collectionList = declarationsFor(classes, '.collection-list');
const collectionRail = declarationsFor(classes, '.collection-list::before');
const albumList = declarationsFor(classes, '.album-list');
const albumSpecs = declarationsFor(classes, '.album-item__specs');
const albumSpec = declarationsFor(classes, '.album-item__specs div');
const albumRating = declarationsFor(classes, '.album-item__rating-spec dd');
const comicGrid = declarationsFor(classes, '.comic-grid');
const comicCard = declarationsFor(classes, '.comic-card');
const comicThumbnail = declarationsFor(classes, '.comic-card__thumbnail img');
const aboutLede = declarationsFor(classes, '.about-lede');
const aboutFarsi = declarationsFor(classes, '.about-lede__fa');
const lastfmArt = declarationsFor(classes, '.recent-played-art');
const letterboxdPersian = declarationsFor(classes, '#letterboxd-embed-tc .letterboxd-embed-tc-review[lang="fa"]');
const persianPageTitle = declarationsFor(basic, '.page-header h1[lang="fa"]');
const persianReadingRegion = declarationsFor(basic, '.reading-region[lang="fa"]');
const persianBlockquote = declarationsFor(basic, '.reading-region[lang="fa"] blockquote');
const persianFigcaption = declarationsFor(basic, '.reading-region[lang="fa"] figcaption');
const persianTable = declarationsFor(basic, '.reading-region[lang="fa"] table');
const rtlReadingRegion = declarationsFor(basic, '.reading-region[dir="rtl"]');

assert.equal(catalogTable.padding, collectionList.padding);
assert.equal(catalogRail.inset, collectionRail.inset);
assert.equal(catalogRail['z-index'], collectionRail['z-index']);
assert.equal(catalogRail.width, collectionRail.width);
assert.equal(catalogRail.background, collectionRail.background);

assert.equal(albumList['grid-template-columns'], '1fr');
assert.equal(albumSpecs['overflow-x'], undefined);
assert.equal(albumSpecs['white-space'], 'normal');
assert.equal(albumSpec['align-items'], 'center');
assert.equal(albumRating['font-size'], '1.2rem');
assert.equal(albumRating['line-height'], '1');
assert.equal(comicGrid['grid-template-columns'], '1fr');
assert.equal(comicCard['grid-template-columns'], 'minmax(7rem, 10rem) minmax(0, 1fr)');
assert.equal(comicThumbnail['aspect-ratio'], '1');
assert.equal(comicThumbnail['object-fit'], 'cover');
assert.equal(aboutLede['font-size'], '1.9rem');
assert.equal(aboutFarsi['font-family'], '"Vazirmatn", sans-serif');
assert.equal(aboutFarsi['font-size'], '.82em');
assert.equal(lastfmArt.width, '88px');
assert.equal(lastfmArt.height, '88px');
assert.equal(lastfmArt.flex, '0 0 88px');
assert.equal(letterboxdPersian['font-family'], '$font-family-fa');
assert.equal(letterboxdPersian.direction, 'rtl');
assert.equal(persianPageTitle['font-family'], '$font-family-fa');
assert.equal(persianPageTitle['line-height'], '1.35');
assert.equal(letterboxdPersian['text-align'], 'right');
assert.equal(persianReadingRegion['font-family'], '$font-family-fa');
assert.equal(persianBlockquote['font-family'], '$font-family-fa');
assert.equal(persianFigcaption['font-family'], '$font-family-fa');
assert.equal(persianTable['font-family'], '$font-family-fa');
assert.equal(rtlReadingRegion.direction, 'rtl');
assert.equal(rtlReadingRegion['text-align'], 'right');
assert.equal(basic.includes('[dir="rtl"] .post-header'), false);

const pre = declarationsFor(basic, 'pre');
const preCode = declarationsFor(basic, 'pre code');

assert.equal(pre['overflow-x'], 'hidden');
assert.equal(pre['white-space'], 'pre-wrap');
assert.equal(pre['overflow-wrap'], 'anywhere');
assert.equal(pre['word-break'], 'break-word');
assert.equal(preCode['white-space'], 'inherit');
assert.equal(preCode['overflow-wrap'], 'inherit');
assert.equal(preCode['word-break'], 'inherit');

const mermaidSource = declarationsFor(basic, '.mermaid-zoom__source');
const mermaidSourceSvg = declarationsFor(basic, '.mermaid-zoom__source .mermaid svg');

assert.equal(mermaidSource.overflow, 'visible');
assert.equal(mermaidSourceSvg.width, '100%');
assert.equal(mermaidSourceSvg['max-width'], '100%');
assert.equal(mermaidSourceSvg.height, 'auto');
assert.equal(mermaidSourceSvg['max-height'], 'none');
assert.equal(mermaidSourceSvg['object-fit'], 'contain');

console.log('Layout style checks passed.');
