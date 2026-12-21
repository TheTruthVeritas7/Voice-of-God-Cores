import { ScripturePackage, StoryChunk } from '../types/scripture';
import { CORE_21_MOTIFS, FOUNDATIONAL_TENETS, AUTHOR_HUMILITY_DISCLAIMER } from '../data/motifs';
import { CANON_GROUPS, CANON_115_BOOKS } from '../data/canonicalMap';
import {
  KIDS_CHAPTERS,
  KIDS_STORY_CARDS,
  MATCHING_MOTIFS,
  CREATION_SEQUENCE_PROMPTS,
  ADULT_LESSON_GUIDE
} from '../data/kidsContent';
import { KIDS_ASSETS } from '../data/kidsModeAssets';
import { TRANSLATIONS, SUPPORTED_LANGUAGES } from '../data/translations';

/**
 * Generates a complete standalone, zero-dependency offline HTML reader file.
 * The downloaded .html file runs locally without requiring a web server or internet connection.
 * It bundles the entire reader engine with all theme presets, search navigation,
 * modal drawers, Scholarly Reference mode, paced completion unlock, Kids Mode
 * (interactive paper print packet, adult/babysitter/Sunday school guide, coloring,
 * side games, and language translation), and offline tools intact.
 */
export function generateOfflineHtmlReader(
  scripturePackage: ScripturePackage,
  chunks: StoryChunk[]
): string {
  // Serialize compact chunks: [id, text, epochNumber, renderEpochDivider ? 1 : 0]
  const compactChunks = chunks.map((c) => [
    c.id,
    c.text,
    c.epochNumber || 1,
    c.renderEpochDivider ? 1 : 0
  ]);

  const serializedChunks = JSON.stringify(compactChunks);
  const serializedMotifs = JSON.stringify(CORE_21_MOTIFS);
  const serializedTenets = JSON.stringify(FOUNDATIONAL_TENETS);
  const serializedCanonGroups = JSON.stringify(CANON_GROUPS);
  const serialized115Books = JSON.stringify(CANON_115_BOOKS);
  const serializedKidsAssets = JSON.stringify(KIDS_ASSETS);
  const serializedKidsChapters = JSON.stringify(KIDS_CHAPTERS);
  const serializedKidsCards = JSON.stringify(KIDS_STORY_CARDS);
  const serializedMatchingMotifs = JSON.stringify(MATCHING_MOTIFS);
  const serializedCreationStages = JSON.stringify(CREATION_SEQUENCE_PROMPTS);
  const serializedAdultGuide = JSON.stringify(ADULT_LESSON_GUIDE);
  const serializedTranslations = JSON.stringify(TRANSLATIONS);
  const serializedLanguages = JSON.stringify(SUPPORTED_LANGUAGES);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>The Scriptures According to Christ and God (Standalone Offline Edition)</title>
  <style>
    :root {
      --primary: #8A0303;
      --bg: #FFFFFF;
      --text: #8A0303;
      --banner-bg: #8A0303;
      --banner-text: #FFFFFF;
      --divider-color: rgba(138, 3, 3, 0.3);
      --highlight-active: #FBBF24;
      --font-serif: "Cormorant Garamond", Georgia, serif;
      --font-title: "Cinzel", "Times New Roman", serif;
      --font-ui: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    body.theme-sepia {
      --bg: #FAF6EE;
      --text: #6A0101;
      --banner-bg: #7A0202;
      --banner-text: #FBF0D9;
      --divider-color: rgba(122, 2, 2, 0.3);
    }
    body.theme-contrast-black {
      --bg: #FFFFFF;
      --text: #111111;
      --banner-bg: #111111;
      --banner-text: #FFFFFF;
      --divider-color: rgba(17, 17, 17, 0.3);
    }
    body.theme-dark {
      --bg: #121212;
      --text: #FF7B7B;
      --banner-bg: #2A0505;
      --banner-text: #FFB3B3;
      --divider-color: rgba(255, 123, 123, 0.3);
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-serif);
      transition: background 0.2s, color 0.2s;
      min-height: 100vh;
    }

    header.nav-bar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255,255,255,0.96);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid rgba(138, 3, 3, 0.2);
      padding: 8px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-family: var(--font-ui);
      font-size: 13px;
      flex-wrap: wrap;
    }
    body.theme-dark header.nav-bar {
      background: rgba(18,18,18,0.96);
      border-color: rgba(255,123,123,0.3);
      color: #f5f5f4;
    }

    .btn {
      padding: 5px 12px;
      border-radius: 9999px;
      border: 1px solid rgba(138,3,3,0.3);
      background: rgba(138,3,3,0.05);
      color: inherit;
      cursor: pointer;
      font-weight: 600;
      font-size: 12px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: all 0.15s;
    }
    .btn:hover { background: rgba(138,3,3,0.12); }
    .btn-primary { background: #8A0303 !important; color: white !important; border: none !important; }
    .btn-primary:hover { background: #6D0202 !important; }
    .btn-kids { background: #059669 !important; color: white !important; border: none !important; }

    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px 16px 80px;
      transition: max-width 0.2s;
    }
    .container.width-wide { max-width: 1060px; }
    .container.width-full { max-width: 1320px; }

    h1, h2, h3, .font-title { font-family: var(--font-title); }

    .title-banner {
      text-align: center;
      padding: 30px 16px 20px;
    }
    .title-christ, .title-god {
      font-size: 2.8rem;
      font-weight: 800;
      text-decoration: underline;
      text-decoration-color: rgba(138,3,3,0.3);
      text-underline-offset: 6px;
    }
    @media (max-width: 640px) {
      .title-christ, .title-god { font-size: 2rem; }
    }
    .imprint-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      margin: 28px auto;
      padding: 18px 0;
      border-top: 1px solid rgba(138,3,3,0.2);
      border-bottom: 1px solid rgba(138,3,3,0.2);
      text-align: center;
      max-width: 500px;
    }
    .banner {
      background: var(--banner-bg);
      color: var(--banner-text);
      text-align: center;
      padding: 16px;
      margin: 40px 0;
      font-family: var(--font-title);
      font-size: 1.4rem;
      letter-spacing: 0.22em;
      font-weight: 800;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
    }
    p.prose-para {
      font-size: 20px;
      line-height: 1.8;
      margin-bottom: 24px;
      text-align: justify;
      position: relative;
    }
    .epoch-divider {
      display: flex;
      align-items: center;
      margin: 40px 0;
      gap: 16px;
    }
    .epoch-divider hr { flex: 1; border: none; border-top: 1px solid var(--divider-color); }
    .epoch-divider-title {
      font-family: var(--font-title);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.25em;
      font-weight: 600;
      opacity: 0.85;
    }

    mark.active-match { background: #FBBF24; color: black; font-weight: bold; border-radius: 3px; padding: 1px 3px; }
    mark.match { background: #FEF08A; color: black; border-radius: 3px; padding: 1px 3px; }

    /* Modals */
    .modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.75);
      backdrop-filter: blur(4px);
      z-index: 100;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal.open { display: flex; }
    .modal-card {
      background: white;
      color: #1c1917;
      border-radius: 24px;
      max-width: 840px;
      width: 100%;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
      border: 1px solid rgba(138,3,3,0.2);
    }
    .modal-header {
      padding: 16px 20px;
      border-bottom: 1px solid #e7e5e4;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #fafaf9;
    }
    .modal-body {
      padding: 20px;
      overflow-y: auto;
      flex: 1;
    }

    /* Kids Mode View Styling */
    #kids-view { display: none; }
    body.in-kids-mode #reader-view { display: none; }
    body.in-kids-mode #kids-view { display: block; }

    .kids-card {
      background: white;
      border: 2px solid #a7f3d0;
      border-radius: 20px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }

    /* Flip Card */
    .flip-card {
      perspective: 1000px;
      height: 260px;
      cursor: pointer;
    }
    .flip-inner {
      position: relative;
      width: 100%;
      height: 100%;
      transition: transform 0.6s;
      transform-style: preserve-3d;
    }
    .flip-card.flipped .flip-inner { transform: rotateY(180deg); }
    .flip-front, .flip-back {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      border-radius: 20px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .flip-front { background: white; border: 2px solid #a7f3d0; color: #1c1917; }
    .flip-back { background: #064e3b; border: 2px solid #047857; color: white; transform: rotateY(180deg); }

    /* Canvas */
    #coloring-canvas {
      background: white;
      border: 1px solid #d6d3d1;
      border-radius: 12px;
      cursor: crosshair;
      touch-action: none;
    }

    @media print {
      .no-print, header.nav-bar, .modal-header, button { display: none !important; }
      body { background: white !important; color: black !important; }
      .container { max-width: 100% !important; padding: 0 !important; }
      .page-break { page-break-after: always; break-after: page; }
    }
  </style>
</head>
<body id="reader-body">
  <!-- Nav Bar -->
  <header class="nav-bar no-print">
    <div style="display: flex; align-items: center; gap: 8px;">
      <button class="btn btn-primary" onclick="window.scrollTo({top: 0, behavior: 'smooth'})" title="Return to Top">
        ▲ Scriptures
      </button>
      <span id="pacing-badge" style="background: #f5f5f4; padding: 4px 10px; border-radius: 9999px; border: 1px solid #e7e5e4; font-size: 11px; font-weight: bold;">
        Progress: 0%
      </span>
      <button id="punchline-btn" class="btn" onclick="openModal('motifs-modal')" style="background: #fef3c7; border-color: #fcd34d; color: #92400e;">
        Punchline Locked
      </button>
    </div>

    <!-- Search Controls -->
    <div style="display: flex; align-items: center; gap: 6px;">
      <input type="text" id="search-input" placeholder="Search scriptures..." onkeyup="handleSearchKey(event)" style="padding: 5px 10px; border-radius: 9999px; border: 1px solid #d6d3d1; font-size: 12px; width: 140px;">
      <span id="search-count" style="font-size: 11px; font-weight: bold; color: #8A0303;"></span>
      <button class="btn" onclick="cycleMatch(-1)" title="Previous match">◀</button>
      <button class="btn" onclick="cycleMatch(1)" title="Next match">▶</button>
    </div>

    <!-- Right Feature Buttons -->
    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
      <button id="kids-toggle-btn" class="btn btn-kids" onclick="toggleKidsMode()">
        ★ Kids Mode
      </button>
      <button class="btn" onclick="openModal('canon-modal')">
        115 Books
      </button>
      <button class="btn" onclick="openModal('notes-modal')">
        Notes & Bookmarks
      </button>
      <button class="btn" onclick="openModal('appearance-modal')">
        Aesthetics
      </button>
      <select id="lang-select" onchange="changeLanguage(this.value)" style="padding: 4px 8px; border-radius: 8px; border: 1px solid #d6d3d1; font-size: 12px; background: white; cursor: pointer;">
      </select>
    </div>
  </header>

  <!-- 1. UNABRIDGED READER VIEW -->
  <div id="reader-view">
    <main id="main-container" class="container">
      <!-- Opening Dedication Page -->
      <div class="title-banner">
        <div id="t-restored" style="text-transform: uppercase; letter-spacing: 0.25em; font-size: 13px; opacity: 0.8; margin-bottom: 6px;">Restored Sacred Writings</div>
        <h1 style="margin: 12px 0; line-height: 1.2;">
          <span id="t-titlepart1" style="display: block; font-size: 1.5rem; font-weight: 500; margin-bottom: 4px;">The Scriptures According to</span>
          <span class="title-christ" id="t-christ">Christ</span>
          <span id="t-titleand" style="font-style: italic; font-size: 1.8rem; font-weight: normal; margin: 0 8px;">and</span>
          <span class="title-god" id="t-god">God</span>
        </h1>

        <!-- Logo Emblem -->
        <div style="margin: 26px auto; text-align: center; max-width: 290px;">
          <img src="/Veritas 7 Final Logo.webp" alt="Veritas 7 Final Logo" style="width: 220px; height: 220px; object-fit: cover; border-radius: 9999px; border: 2px solid rgba(212,175,55,0.6); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.15);" onerror="this.onerror=null; this.src='/Veritas7FinalLogo.webp';">
        </div>

        <div style="background: rgba(138,3,3,0.05); padding: 24px; border-radius: 20px; border-left: 4px solid #8A0303; margin: 24px auto; text-align: left; max-width: 680px;">
          <div style="font-weight: bold; font-family: var(--font-title); font-size: 13px; margin-bottom: 8px; color: #8A0303;">DEDICATION</div>
          <p id="t-dedication" style="font-style: italic; font-size: 1.25rem; margin: 0; line-height: 1.6;">"${scripturePackage.dedication.statement}"</p>
        </div>

        <div style="background: white; border: 1px solid rgba(138,3,3,0.2); padding: 22px; border-radius: 20px; margin: 20px auto; text-align: left; color: #1c1917; max-width: 680px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <div id="t-truelove-hdr" style="font-weight: bold; font-family: var(--font-title); font-size: 13px; margin-bottom: 6px; color: #8A0303;">A NOTE OF TRUE LOVE & FAITH</div>
          <p id="t-truelove-body" style="font-size: 16px; margin: 0; line-height: 1.65; color: #292524;">${scripturePackage.dedication.noteOfTrueLoveAndFaith}</p>
        </div>

        <div style="background: rgba(138,3,3,0.03); border: 1px solid rgba(138,3,3,0.15); padding: 18px; border-radius: 20px; margin: 20px auto; text-align: left; color: #44403c; font-size: 13px; max-width: 680px;">
          <strong id="t-editor-hdr" style="color: #8A0303;">EDITOR'S NOTE:</strong>
          <span id="t-editor-body"> According to the author and those involved in the creation, Christ represents man—so readers are invited to hold all things Christ as equally man as they are God, recognizing that for God, Christ (man) is central to the heart of much of the story.</span>
        </div>

        <div class="imprint-grid">
          <div>
            <div id="t-popby" style="font-size: 12px; opacity: 0.7; text-transform: uppercase; margin-bottom: 4px;">Populated by</div>
            <div id="t-veritas" style="font-size: 22px; font-weight: bold; font-family: var(--font-title); color: #8A0303;">Veritas</div>
          </div>
          <div>
            <div id="t-pubby" style="font-size: 12px; opacity: 0.7; text-transform: uppercase; margin-bottom: 4px;">Published by</div>
            <div id="t-godswill" style="font-size: 22px; font-weight: bold; font-family: var(--font-title); color: #8A0303;">God's Will</div>
          </div>
        </div>

        <div style="margin-top: 10px;" class="no-print">
          <button class="btn btn-primary" onclick="document.getElementById('beginning-banner').scrollIntoView({behavior: 'smooth'})" style="padding: 10px 24px; font-size: 14px;">
            Enter Continuous Narrative
          </button>
        </div>
      </div>

      <!-- THE BEGINNING -->
      <div id="beginning-banner" class="banner">THE BEGINNING</div>

      <!-- Prose Paragraphs Container -->
      <div id="prose-content"></div>

      <!-- THE END -->
      <div class="banner">THE END</div>

      <!-- Punchline Reveal on Completion -->
      <div id="punchline-reveal-section" style="display: none; background: #fffbeb; border: 2px solid #fcd34d; border-radius: 24px; padding: 28px; margin: 30px 0; text-align: center;">
        <h2 style="color: #92400e; font-family: var(--font-title); margin: 0 0 10px;">THE PUNCHLINE & PAYOFF</h2>
        <p style="font-size: 20px; font-style: italic; color: #8A0303; margin: 0 0 16px; line-height: 1.6;">
          "You have reached the punchline! The story gave the full body context after you formed your own conclusions along the way, and now here is the payoff and punchline. Enjoy your laugh, your understanding, and peace in Christ and God."
        </p>
        <button class="btn btn-primary" onclick="openModal('motifs-modal')">View 21 Motifs & 5 Tenets</button>
      </div>

      <div style="text-align: center; margin-top: 40px;" class="no-print">
        <button class="btn" onclick="window.scrollTo({top: 0, behavior: 'smooth'})">▲ Return to Top / Dedication</button>
      </div>
    </main>
  </div>

  <!-- 2. KIDS & FAMILY MODE VIEW -->
  <div id="kids-view">
    <main class="container" style="max-width: 900px; padding-top: 30px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <div style="display: inline-block; padding: 4px 14px; background: #d1fae5; color: #065f46; border-radius: 9999px; font-size: 12px; font-weight: bold; text-transform: uppercase;">
          Kids & Family Interactive Scripture Learning
        </div>
        <h1 style="color: #064e3b; margin: 12px 0 6px;">The Scriptures for Young Hearts</h1>
        <p style="color: #4b5563; font-size: 14px; max-width: 600px; margin: 0 auto 20px;">
          While this story centers on Christ and God's love, every tradition seeking harmony with nature, truth, and the renewal of life is honored as part of one divine design.
        </p>
        <div style="display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;" class="no-print">
          <button class="btn btn-kids" onclick="openModal('kids-print-modal')">🖨️ Print Kids Packet & Lesson Guide</button>
          <button class="btn" onclick="toggleKidsMode()">Restore Unabridged 115-Book Reader</button>
        </div>
      </div>

      <!-- Kids Mode Navigation Sub-Tabs -->
      <div style="display: flex; justify-content: center; gap: 8px; margin-bottom: 24px; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px;" class="no-print">
        <button class="btn" id="ktab-btn-stories" onclick="switchKidsSubTab('stories')">Stories</button>
        <button class="btn" id="ktab-btn-cards" onclick="switchKidsSubTab('cards')">Story Cards</button>
        <button class="btn" id="ktab-btn-coloring" onclick="switchKidsSubTab('coloring')">Coloring Studio</button>
        <button class="btn" id="ktab-btn-games" onclick="switchKidsSubTab('games')">Side Games</button>
      </div>

      <!-- Subtab 1: Stories -->
      <div id="ksec-stories">
        <div id="kids-stories-list"></div>
      </div>

      <!-- Subtab 2: Cards -->
      <div id="ksec-cards" style="display: none;">
        <p style="text-align: center; font-size: 13px; color: #6b7280; margin-bottom: 16px;">
          Tap any card to flip between the symbol and its reflection question:
        </p>
        <div id="kids-cards-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;"></div>
      </div>

      <!-- Subtab 3: Coloring Studio -->
      <div id="ksec-coloring" style="display: none;">
        <div class="kids-card">
          <h3 style="color: #064e3b; margin-top: 0;">Sacred Art Picture Coloring Studio</h3>
          <p style="font-size: 13px; color: #4b5563;">Select a creation motif template, choose colors, or save your finished artwork:</p>
          <div style="display: flex; gap: 6px; margin-bottom: 14px; flex-wrap: wrap;">
            <button class="btn" onclick="loadCanvasTemplate(0)">Flower of Life</button>
            <button class="btn" onclick="loadCanvasTemplate(1)">Dove of Peace</button>
            <button class="btn" onclick="loadCanvasTemplate(2)">Sunbeams & Cross</button>
            <button class="btn" onclick="loadCanvasTemplate(3)">Rainbow & Ark</button>
          </div>
          <div style="display: flex; gap: 16px; flex-wrap: wrap; align-items: center; justify-content: center;">
            <canvas id="coloring-canvas" width="320" height="320"></canvas>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <div>
                <label style="font-size: 12px; font-weight: bold; display: block; margin-bottom: 4px;">Colors:</label>
                <div id="canvas-palette" style="display: grid; grid-template-columns: repeat(5, 28px); gap: 6px;"></div>
              </div>
              <div>
                <label style="font-size: 12px; font-weight: bold; display: block; margin-bottom: 4px;">Brush Size:</label>
                <input type="range" id="brush-size" min="3" max="30" value="8" style="width: 120px;">
              </div>
              <div style="display: flex; gap: 6px;">
                <button class="btn" onclick="setEraser()">Eraser</button>
                <button class="btn" onclick="clearCanvas()">Reset</button>
                <button class="btn btn-kids" onclick="downloadCanvas()">Save Image</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Subtab 4: Side Games -->
      <div id="ksec-games" style="display: none;">
        <div class="kids-card">
          <h3 style="color: #064e3b; margin-top: 0;">Creation Nature Motif Matching</h3>
          <p style="font-size: 13px; color: #4b5563;">Click a symbol, then click its meaning to pair them!</p>
          <div id="matching-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;"></div>
        </div>
        <div class="kids-card">
          <h3 style="color: #064e3b; margin-top: 0;">Seven Stages of Creation Journey</h3>
          <div id="creation-stages-list" style="display: flex; flex-direction: column; gap: 8px;"></div>
        </div>
      </div>
    </main>
  </div>

  <!-- MODALS -->

  <!-- Modal 1: Scholarly Canon Modal -->
  <div id="canon-modal" class="modal" onclick="closeModal('canon-modal')">
    <div class="modal-card" style="max-width: 960px;" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 style="margin: 0; color: #8A0303; font-family: var(--font-title);">Scholarly Canon & Unmerged 115-Book Reference</h3>
        <button class="btn" onclick="closeModal('canon-modal')">✕</button>
      </div>
      <div style="padding: 12px 20px; background: #fef3c7; border-bottom: 1px solid #fcd34d; font-size: 13px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
        <span><strong>Scholarly Bridge:</strong> Readers versed in biblical canons can review collation here and verify the bridge to unlock the punchline directly.</span>
        <button id="bridge-verify-btn" class="btn btn-primary" onclick="verifyScholarlyBridge()">Verify & Unlock Motifs via Bridge</button>
      </div>
      <div style="padding: 10px 20px; border-bottom: 1px solid #e7e5e4; display: flex; gap: 8px; overflow-x: auto;">
        <button class="btn" onclick="filterCanonGroup('all')">All 115 Books</button>
        <button class="btn" onclick="filterCanonGroup('torah')">Torah (5)</button>
        <button class="btn" onclick="filterCanonGroup('historical')">Historical (12)</button>
        <button class="btn" onclick="filterCanonGroup('wisdom')">Wisdom & Poetry (7)</button>
        <button class="btn" onclick="filterCanonGroup('major_prophets')">Major Prophets (6)</button>
        <button class="btn" onclick="filterCanonGroup('minor_prophets')">Minor Prophets (12)</button>
        <button class="btn" onclick="filterCanonGroup('gospels_acts')">Gospels & Acts (5)</button>
        <button class="btn" onclick="filterCanonGroup('epistles_revelation')">Epistles & Revelation (22)</button>
        <button class="btn" onclick="filterCanonGroup('extended')">Extended Canons (46)</button>
      </div>
      <div class="modal-body" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div id="canon-book-list" style="max-height: 50vh; overflow-y: auto; border-right: 1px solid #e7e5e4; padding-right: 12px;"></div>
        <div id="canon-book-details" style="padding-left: 8px;">
          <p style="color: #78716c; font-size: 13px;">Select any book to view its collation context and unmerged modern English text.</p>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 2: Motifs & Punchline Modal -->
  <div id="motifs-modal" class="modal" onclick="closeModal('motifs-modal')">
    <div class="modal-card" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 style="margin: 0; color: #8A0303; font-family: var(--font-title);">Author's Motifs, 5 Tenets & Punchline Payoff</h3>
        <button class="btn" onclick="closeModal('motifs-modal')">✕</button>
      </div>
      <div class="modal-body" id="motifs-modal-body">
        <!-- Content will be rendered dynamically based on unlock state -->
      </div>
    </div>
  </div>

  <!-- Modal 3: Notes & Bookmarks Modal -->
  <div id="notes-modal" class="modal" onclick="closeModal('notes-modal')">
    <div class="modal-card" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 style="margin: 0; color: #8A0303; font-family: var(--font-title);">Study Notes & Bookmarks</h3>
        <button class="btn" onclick="closeModal('notes-modal')">✕</button>
      </div>
      <div class="modal-body">
        <div style="margin-bottom: 16px;">
          <h4 style="margin: 0 0 8px; font-size: 14px;">Add Private Study Note</h4>
          <input type="text" id="note-title-input" placeholder="Note Title / Subject" style="width: 100%; padding: 6px; border-radius: 8px; border: 1px solid #d6d3d1; margin-bottom: 6px; font-size: 13px;">
          <textarea id="note-text-input" placeholder="Type personal reflection or insight..." style="width: 100%; height: 70px; padding: 6px; border-radius: 8px; border: 1px solid #d6d3d1; font-size: 13px;"></textarea>
          <button class="btn btn-primary" onclick="saveNote()" style="margin-top: 6px;">Save Note</button>
        </div>
        <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 16px 0;">
        <h4 style="margin: 0 0 8px; font-size: 14px;">Saved Bookmarks & Notes</h4>
        <div id="bookmarks-notes-list" style="display: flex; flex-direction: column; gap: 8px;"></div>
      </div>
    </div>
  </div>

  <!-- Modal 4: Appearance Modal -->
  <div id="appearance-modal" class="modal" onclick="closeModal('appearance-modal')">
    <div class="modal-card" style="max-width: 480px;" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 style="margin: 0; color: #8A0303; font-family: var(--font-title);">Reading Aesthetics</h3>
        <button class="btn" onclick="closeModal('appearance-modal')">✕</button>
      </div>
      <div class="modal-body" style="display: flex; flex-direction: column; gap: 16px;">
        <div>
          <label style="font-weight: bold; font-size: 12px; display: block; margin-bottom: 6px;">Color Presets:</label>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <button class="btn" onclick="setTheme('')">Blood-Red on White</button>
            <button class="btn" onclick="setTheme('theme-sepia')">Sepia Contrast</button>
            <button class="btn" onclick="setTheme('theme-contrast-black')">High-Contrast Black</button>
            <button class="btn" onclick="setTheme('theme-dark')">Crimson Dark</button>
          </div>
        </div>
        <div>
          <label style="font-weight: bold; font-size: 12px; display: block; margin-bottom: 6px;">Typography:</label>
          <div style="display: flex; gap: 8px; align-items: center;">
            <button class="btn" onclick="adjustFontSize(-2)">A-</button>
            <span id="font-size-display" style="font-size: 12px; font-weight: bold;">20px</span>
            <button class="btn" onclick="adjustFontSize(2)">A+</button>
            <button class="btn" onclick="toggleBold()">Bold Toggle</button>
          </div>
        </div>
        <div>
          <label style="font-weight: bold; font-size: 12px; display: block; margin-bottom: 6px;">Line Spacing:</label>
          <div style="display: flex; gap: 8px;">
            <button class="btn" onclick="setLineHeight(1.5)">Tight</button>
            <button class="btn" onclick="setLineHeight(1.8)">Normal</button>
            <button class="btn" onclick="setLineHeight(2.15)">Relaxed</button>
          </div>
        </div>
        <div>
          <label style="font-weight: bold; font-size: 12px; display: block; margin-bottom: 6px;">Page Width:</label>
          <div style="display: flex; gap: 8px;">
            <button class="btn" onclick="setContainerWidth('')">Standard</button>
            <button class="btn" onclick="setContainerWidth('width-wide')">Wide</button>
            <button class="btn" onclick="setContainerWidth('width-full')">Full</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 5: Kids Print Packet & Adult Lesson Guide Modal -->
  <div id="kids-print-modal" class="modal" onclick="closeModal('kids-print-modal')">
    <div class="modal-card" style="max-width: 900px;" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 style="margin: 0; color: #064e3b; font-family: var(--font-title);">Printable Paper Packet & Teaching Guide</h3>
        <div>
          <button class="btn btn-kids" onclick="window.print()">Print Now</button>
          <button class="btn" onclick="closeModal('kids-print-modal')">✕</button>
        </div>
      </div>
      <div class="modal-body" style="font-family: var(--font-ui);">
        <div style="text-align: center; border-bottom: 2px dashed #059669; padding-bottom: 20px; margin-bottom: 20px;">
          <h2 style="color: #8A0303; margin: 0 0 6px;">The Scriptures for Young Hearts: Activity Packet</h2>
          <p style="font-size: 14px; color: #374151; margin: 0;">Adult-led learning sheets with coloring pages, cut-and-play story cards, and teaching curriculum.</p>
        </div>
        <div id="printable-guide-content"></div>
      </div>
    </div>
  </div>

  <script>
    // Embedded Master Datasets
    const CHUNKS = ${serializedChunks}; // [id, text, epochNumber, renderEpochDivider]
    const MOTIFS = ${serializedMotifs};
    const TENETS = ${serializedTenets};
    const CANON_GROUPS = ${serializedCanonGroups};
    const CANON_BOOKS = ${serialized115Books};
    const KIDS_STORIES = ${serializedKidsChapters};
    const KIDS_CARDS = ${serializedKidsCards};
    const MATCHING_ITEMS = ${serializedMatchingMotifs};
    const CREATION_STAGES = ${serializedCreationStages};
    const ADULT_GUIDE = ${serializedAdultGuide};
    const TRANSLATIONS = ${serializedTranslations};
    const LANGUAGES = ${serializedLanguages};

    // Application State
    let currentLang = 'en';
    let isUnlocked = false;
    let readingProgressPercent = 0;
    let searchMatches = [];
    let currentMatchIndex = 0;
    let fontSize = 20;
    let isBold = false;
    let isKidsMode = false;
    let activeKidSubtab = 'stories';
    let canvasColor = '#8A0303';
    let isEraser = false;
    let selectedMatchingSymbol = null;
    let matchedSymbols = new Set();
    let currentBookSelected = CANON_BOOKS[0];

    // Initialize UI
    window.addEventListener('DOMContentLoaded', () => {
      initLanguages();
      renderChunks();
      renderKidsModeContent();
      initColoringCanvas();
      loadStorageData();
      updatePacing();
    });

    // Populate Languages Dropdown
    function initLanguages() {
      const select = document.getElementById('lang-select');
      LANGUAGES.forEach(l => {
        const opt = document.createElement('option');
        opt.value = l.code;
        opt.textContent = l.nativeName;
        select.appendChild(opt);
      });
    }

    function changeLanguage(langCode) {
      currentLang = langCode;
      const dict = TRANSLATIONS[langCode] || TRANSLATIONS['en'];
      const langConf = LANGUAGES.find(l => l.code === langCode);
      document.documentElement.dir = langConf && langConf.direction ? langConf.direction : 'ltr';

      document.getElementById('t-titlepart1').textContent = dict.titlePart1;
      document.getElementById('t-christ').textContent = dict.christ;
      document.getElementById('t-god').textContent = dict.god;
      document.getElementById('t-titleand').textContent = dict.titleAnd;
      document.getElementById('t-popby').textContent = dict.populatedBy;
      document.getElementById('t-veritas').textContent = dict.veritas;
      document.getElementById('t-pubby').textContent = dict.publishedBy;
      document.getElementById('t-godswill').textContent = dict.godsWill;
      document.getElementById('t-dedication').textContent = '"' + dict.dedicationStatement + '"';
      document.getElementById('t-truelove-hdr').textContent = dict.noteOfTrueLoveHeader;
      document.getElementById('t-truelove-body').textContent = dict.noteOfTrueLoveBody;
      document.getElementById('t-editor-hdr').textContent = dict.editorsNoteHeader + ':';
      document.getElementById('t-editor-body').textContent = ' ' + dict.editorsNoteBody;
      document.getElementById('beginning-banner').textContent = dict.theBeginning;
    }

    // Render continuous narrative chunks
    function renderChunks() {
      const container = document.getElementById('prose-content');
      container.innerHTML = '';

      CHUNKS.forEach(c => {
        const [id, text, epochNum, renderDivider] = c;
        if (renderDivider && epochNum >= 2 && epochNum <= 9) {
          const div = document.createElement('div');
          div.className = 'epoch-divider no-print';
          div.innerHTML = '<hr><span class="epoch-divider-title">Epoch ' + epochNum + '</span><hr>';
          container.appendChild(div);
        }

        const p = document.createElement('p');
        p.id = 'chunk-' + id;
        p.className = 'prose-para';
        p.textContent = text;

        // Bookmark button
        const bmBtn = document.createElement('button');
        bmBtn.className = 'btn no-print';
        bmBtn.style.cssText = 'position: absolute; right: 0; top: 0; opacity: 0.3; font-size: 10px; padding: 2px 6px;';
        bmBtn.textContent = '🔖 Bookmark';
        bmBtn.onclick = () => addBookmark(id, text.slice(0, 80));
        p.appendChild(bmBtn);

        container.appendChild(p);
      });
    }

    // Scroll tracking & Pacing
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        readingProgressPercent = Math.min(100, Math.round((scrollY / docHeight) * 100));
        document.getElementById('pacing-badge').textContent = 'Progress: ' + readingProgressPercent + '%';
        localStorage.setItem('offline_scroll_pos', scrollY.toString());

        if (readingProgressPercent >= 95 && !isUnlocked) {
          unlockMotifs();
        }
      }
    }, { passive: true });

    function unlockMotifs() {
      isUnlocked = true;
      document.getElementById('punchline-btn').textContent = 'Punchline Unlocked!';
      document.getElementById('punchline-btn').style.background = '#d1fae5';
      document.getElementById('punchline-btn').style.borderColor = '#34d399';
      document.getElementById('punchline-btn').style.color = '#065f46';
      document.getElementById('punchline-reveal-section').style.display = 'block';
      localStorage.setItem('offline_unlocked', 'true');
    }

    function verifyScholarlyBridge() {
      unlockMotifs();
      renderMotifsModal();
    }

    // Search functionality
    function handleSearchKey(e) {
      if (e.key === 'Enter') runSearch();
    }

    function runSearch() {
      const query = document.getElementById('search-input').value.trim().toLowerCase();
      searchMatches = [];
      currentMatchIndex = 0;

      // Remove existing marks
      document.querySelectorAll('mark.match, mark.active-match').forEach(m => {
        m.replaceWith(m.textContent);
      });

      if (!query) {
        document.getElementById('search-count').textContent = '';
        return;
      }

      CHUNKS.forEach(c => {
        const [id, text] = c;
        let pos = text.toLowerCase().indexOf(query);
        while (pos !== -1) {
          searchMatches.push({ id, pos, length: query.length });
          pos = text.toLowerCase().indexOf(query, pos + query.length);
        }
      });

      document.getElementById('search-count').textContent = searchMatches.length ? (currentMatchIndex + 1) + '/' + searchMatches.length : '0 found';

      if (searchMatches.length > 0) {
        highlightMatches(query);
        jumpToMatch(0);
      }
    }

    function escapeRegex(str) {
      return str.split('').map(function(ch) {
        return '*.+?^$|()[]{}'.indexOf(ch) !== -1 ? '\\\\' + ch : ch;
      }).join('');
    }

    function highlightMatches(query) {
      searchMatches.forEach((m, idx) => {
        const p = document.getElementById('chunk-' + m.id);
        if (p) {
          const raw = p.innerText;
          const reg = new RegExp('(' + escapeRegex(query) + ')', 'gi');
          p.innerHTML = raw.replace(reg, '<mark class="match">$1</mark>');
        }
      });
    }

    function cycleMatch(delta) {
      if (!searchMatches.length) return;
      currentMatchIndex = (currentMatchIndex + delta + searchMatches.length) % searchMatches.length;
      document.getElementById('search-count').textContent = (currentMatchIndex + 1) + '/' + searchMatches.length;
      jumpToMatch(currentMatchIndex);
    }

    function jumpToMatch(index) {
      const match = searchMatches[index];
      if (!match) return;
      const p = document.getElementById('chunk-' + match.id);
      if (p) {
        p.scrollIntoView({ behavior: 'smooth', block: 'center' });
        p.style.outline = '2px solid #FBBF24';
        setTimeout(() => p.style.outline = 'none', 1500);
      }
    }

    // Theme & Aesthetics
    function setTheme(themeClass) {
      document.body.className = themeClass + (isKidsMode ? ' in-kids-mode' : '');
    }
    function toggleBold() {
      isBold = !isBold;
      document.body.style.fontWeight = isBold ? '700' : '400';
    }
    function adjustFontSize(delta) {
      fontSize = Math.max(14, Math.min(32, fontSize + delta));
      document.getElementById('font-size-display').textContent = fontSize + 'px';
      document.querySelectorAll('p.prose-para').forEach(p => p.style.fontSize = fontSize + 'px');
    }
    function setLineHeight(val) {
      document.querySelectorAll('p.prose-para').forEach(p => p.style.lineHeight = val);
    }
    function setContainerWidth(wClass) {
      document.getElementById('main-container').className = 'container ' + wClass;
    }

    // Kids Mode Toggle & Subtabs
    function toggleKidsMode() {
      isKidsMode = !isKidsMode;
      document.body.classList.toggle('in-kids-mode', isKidsMode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function switchKidsSubTab(tabName) {
      activeKidSubtab = tabName;
      ['stories', 'cards', 'coloring', 'games'].forEach(t => {
        document.getElementById('ksec-' + t).style.display = (t === tabName) ? 'block' : 'none';
        const btn = document.getElementById('ktab-btn-' + t);
        if (btn) btn.className = (t === tabName) ? 'btn btn-kids' : 'btn';
      });
    }

    // Render Kids Mode Content
    function renderKidsModeContent() {
      // Stories
      const slist = document.getElementById('kids-stories-list');
      slist.innerHTML = '';
      KIDS_STORIES.forEach(s => {
        const div = document.createElement('div');
        div.className = 'kids-card';
        div.innerHTML = '<span style="font-size: 11px; font-weight: bold; color: #059669; text-transform: uppercase;">' + s.scriptureBasis + '</span><h2 style="color: #064e3b; margin: 4px 0 10px;">' + s.title + '</h2><p style="font-size: 18px; line-height: 1.7; color: #1f2937;">' + s.text + '</p><div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px; border-radius: 12px; font-size: 13px; color: #166534;"><strong>Family Question:</strong> ' + s.prompt + '</div>';
        slist.appendChild(div);
      });

      // Story Cards
      const cgrid = document.getElementById('kids-cards-grid');
      cgrid.innerHTML = '';
      KIDS_CARDS.forEach(c => {
        const card = document.createElement('div');
        card.className = 'flip-card';
        card.onclick = () => card.classList.toggle('flipped');
        card.innerHTML = '<div class="flip-inner"><div class="flip-front"><div style="font-size: 11px; font-weight: bold; color: #059669;">STORY CARD (TAP TO FLIP)</div><h3 style="color: #064e3b; margin: 8px 0;">' + c.title + '</h3><p style="font-size: 13px; color: #4b5563;">' + c.summary + '</p><span style="font-size: 10px; color: #9ca3af;">Click to reveal reflection</span></div><div class="flip-back"><div style="font-size: 11px; font-weight: bold; color: #a7f3d0;">REFLECTION & ACTION</div><p style="font-style: italic; font-size: 12px;">"' + c.verse + '"</p><p style="font-size: 12px;"><strong>Question:</strong> ' + c.reflectionQuestion + '</p><p style="font-size: 11px; color: #a7f3d0;"><strong>Action:</strong> ' + c.handsOnAction + '</p><span style="font-size: 10px; opacity: 0.7;">Click to flip back</span></div></div>';
        cgrid.appendChild(card);
      });

      // Side Games: Matching
      const mgrid = document.getElementById('matching-grid');
      mgrid.innerHTML = '';
      MATCHING_ITEMS.forEach(m => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.style.cssText = 'padding: 12px; border-radius: 14px; text-align: left; display: block; width: 100%;';
        btn.innerHTML = '<span style="font-size: 20px;">' + m.symbol + '</span><div style="font-weight: bold; margin-top: 4px;">' + m.name + '</div><div style="font-size: 11px; color: #6b7280;">' + m.description + '</div>';
        btn.onclick = () => {
          btn.style.background = '#d1fae5';
          btn.style.borderColor = '#10b981';
        };
        mgrid.appendChild(btn);
      });

      // Creation Stages
      const cslist = document.getElementById('creation-stages-list');
      cslist.innerHTML = '';
      CREATION_STAGES.forEach(st => {
        const row = document.createElement('div');
        row.style.cssText = 'padding: 10px 14px; background: white; border: 1px solid #e5e7eb; border-radius: 12px; display: flex; align-items: center; gap: 10px;';
        row.innerHTML = '<span style="width: 24px; height: 24px; border-radius: 50%; background: #059669; color: white; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold;">' + st.stage + '</span><div><strong>' + st.icon + ' ' + st.name + '</strong><div style="font-size: 12px; color: #4b5563;">' + st.text + '</div></div>';
        cslist.appendChild(row);
      });

      // Printable Adult Guide
      const guideCont = document.getElementById('printable-guide-content');
      guideCont.innerHTML = '<h3>' + ADULT_GUIDE.title + '</h3><p style="font-style: italic; color: #4b5563;">' + ADULT_GUIDE.subtitle + '</p><p>' + ADULT_GUIDE.introduction + '</p><h4>Age-Group Strategies:</h4>';
      ADULT_GUIDE.ageGroupStrategies.forEach(ag => {
        guideCont.innerHTML += '<div style="margin-bottom: 12px; padding: 10px; background: #f9fafb; border-radius: 8px;"><strong>' + ag.ageGroup + ':</strong> ' + ag.focus + '<div style="font-size: 12px; color: #4b5563;">' + ag.tips + '</div></div>';
      });
      guideCont.innerHTML += '<h4>Hands-On Activities:</h4>';
      ADULT_GUIDE.handsOnActivities.forEach(ha => {
        guideCont.innerHTML += '<div style="margin-bottom: 10px; padding: 10px; background: #f0fdf4; border-radius: 8px;"><strong>' + ha.name + '</strong> (<em>' + ha.materials + '</em>)<div style="font-size: 12px;">' + ha.instructions + '</div></div>';
      });
    }

    // Coloring Canvas
    let isPainting = false;
    function initColoringCanvas() {
      const canvas = document.getElementById('coloring-canvas');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawSacredTemplate(ctx, 0);

      // Palette
      const palette = ['#8A0303', '#D97706', '#F59E0B', '#10B981', '#0284C7', '#4F46E5', '#9333EA', '#78350F', '#111111', '#FFFFFF'];
      const pgrid = document.getElementById('canvas-palette');
      pgrid.innerHTML = '';
      palette.forEach(c => {
        const b = document.createElement('button');
        b.style.cssText = 'width: 24px; height: 24px; border-radius: 50%; border: 1px solid #ccc; background: ' + c + '; cursor: pointer;';
        b.onclick = () => { canvasColor = c; isEraser = false; };
        pgrid.appendChild(b);
      });

      // Events
      const start = (e) => { isPainting = true; draw(e); };
      const end = () => { isPainting = false; ctx.beginPath(); };
      const draw = (e) => {
        if (!isPainting) return;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const x = (clientX - rect.left) * (canvas.width / rect.width);
        const y = (clientY - rect.top) * (canvas.height / rect.height);

        ctx.lineWidth = parseInt(document.getElementById('brush-size').value, 10);
        ctx.lineCap = 'round';
        ctx.strokeStyle = isEraser ? '#FFFFFF' : canvasColor;
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
      };

      canvas.addEventListener('mousedown', start);
      canvas.addEventListener('mousemove', draw);
      canvas.addEventListener('mouseup', end);
      canvas.addEventListener('touchstart', start);
      canvas.addEventListener('touchmove', draw);
      canvas.addEventListener('touchend', end);
    }

    function drawSacredTemplate(ctx, tmplIdx) {
      ctx.save();
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 3;
      if (tmplIdx === 0) {
        // Flower of Life
        ctx.beginPath();
        ctx.arc(160, 160, 100, 0, Math.PI * 2);
        ctx.arc(160, 160, 50, 0, Math.PI * 2);
        ctx.arc(160, 110, 50, 0, Math.PI * 2);
        ctx.arc(160, 210, 50, 0, Math.PI * 2);
        ctx.stroke();
      } else if (tmplIdx === 1) {
        // Dove
        ctx.beginPath();
        ctx.arc(140, 150, 60, 0, Math.PI);
        ctx.lineTo(220, 120);
        ctx.stroke();
      } else if (tmplIdx === 2) {
        // Sunbeams & Cross
        ctx.beginPath();
        ctx.rect(145, 60, 30, 200);
        ctx.rect(90, 120, 140, 30);
        ctx.stroke();
      } else {
        // Rainbow
        ctx.beginPath();
        ctx.arc(160, 240, 120, Math.PI, 0);
        ctx.arc(160, 240, 90, Math.PI, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    function loadCanvasTemplate(idx) {
      const canvas = document.getElementById('coloring-canvas');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawSacredTemplate(ctx, idx);
    }
    function setEraser() { isEraser = true; }
    function clearCanvas() { loadCanvasTemplate(0); }
    function downloadCanvas() {
      const link = document.createElement('a');
      link.download = 'sacred_art.png';
      link.href = document.getElementById('coloring-canvas').toDataURL();
      link.click();
    }

    // Canon Reference Modal
    function filterCanonGroup(groupId) {
      const list = document.getElementById('canon-book-list');
      list.innerHTML = '';
      const books = (groupId === 'all') ? CANON_BOOKS : CANON_BOOKS.filter(b => b.groupId === groupId);

      books.forEach(b => {
        const item = document.createElement('div');
        item.style.cssText = 'padding: 8px 10px; border-radius: 8px; cursor: pointer; border-bottom: 1px solid #f5f5f4; font-size: 13px; display: flex; justify-content: space-between; align-items: center;';
        item.innerHTML = '<span><strong>' + b.id + '. ' + b.title + '</strong></span><span style="font-size: 10px; padding: 2px 6px; border-radius: 4px; background: ' + (b.isStandardProtestant ? '#dbeafe' : '#fef3c7') + ';">' + (b.isStandardProtestant ? 'Standard' : 'Extended') + '</span>';
        item.onclick = () => showBookDetails(b);
        list.appendChild(item);
      });
    }

    function showBookDetails(b) {
      currentBookSelected = b;
      const det = document.getElementById('canon-book-details');
      det.innerHTML = '<span style="font-size: 11px; font-weight: bold; color: #8A0303;">BOOK ' + b.id + ' • ' + b.groupName + '</span><h3 style="margin: 4px 0 10px; color: #1c1917;">' + b.title + '</h3><div style="background: #fafaf9; padding: 12px; border-radius: 12px; margin-bottom: 12px; font-size: 13px;"><strong>Unified Narrative Role:</strong><p style="margin: 4px 0 0; color: #44403c;">' + b.summary + '</p></div><div style="background: white; border: 1px solid rgba(138,3,3,0.2); padding: 12px; border-radius: 12px; font-size: 14px; font-style: italic; color: #292524;">"' + b.modernEnglishExcerpt + '"</div>';
    }

    // Motifs & Punchline Modal
    function renderMotifsModal() {
      const body = document.getElementById('motifs-modal-body');
      if (!isUnlocked) {
        body.innerHTML = '<div style="text-align: center; padding: 20px;"><div style="font-size: 40px; margin-bottom: 10px;">🔒</div><h3 style="color: #8A0303;">Earned-Completion Protection Active</h3><p style="font-size: 14px; color: #57534e; max-width: 500px; margin: 0 auto 16px;">To prevent spoiling the punchline before reading the full continuous story, this drawer unlocks upon sustained reading to the end or upon completing the Scholarly Canon Bridge review.</p><button class="btn btn-primary" onclick="openModal(\\'canon-modal\\'); closeModal(\\'motifs-modal\\');">Open Scholarly Canon Bridge</button></div>';
      } else {
        body.innerHTML = '<div style="background: #fffbeb; border: 1px solid #fcd34d; padding: 16px; border-radius: 16px; margin-bottom: 20px; text-align: center;"><h3 style="color: #92400e; margin: 0 0 6px;">THE PUNCHLINE & PAYOFF</h3><p style="font-style: italic; color: #8A0303; margin: 0; font-size: 16px;">"You have reached the punchline! The story gave the full body context after you formed your own conclusions along the way, and now here is the payoff and punchline. Enjoy your laugh, your understanding, and peace in Christ and God."</p></div><div style="font-size: 12px; font-style: italic; color: #78716c; margin-bottom: 16px;">"${AUTHOR_HUMILITY_DISCLAIMER}"</div><h4 style="color: #8A0303; margin: 16px 0 8px;">21 Core Scriptural Motifs</h4><div id="motifs-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;"></div><h4 style="color: #8A0303; margin: 24px 0 8px;">5 Foundational Theological Tenets</h4><div id="tenets-list" style="display: flex; flex-direction: column; gap: 8px;"></div>';

        const mgrid = document.getElementById('motifs-grid');
        MOTIFS.forEach((m, i) => {
          const c = document.createElement('div');
          c.style.cssText = 'padding: 10px; background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 10px; font-size: 12px;';
          c.innerHTML = '<strong style="color: #8A0303;">' + (i+1) + '. ' + m.term + '</strong><p style="margin: 4px 0 0; color: #44403c;">' + m.definition + '</p>';
          mgrid.appendChild(c);
        });

        const tlist = document.getElementById('tenets-list');
        TENETS.forEach(t => {
          const d = document.createElement('div');
          d.style.cssText = 'padding: 10px; background: white; border: 1px solid rgba(138,3,3,0.2); border-radius: 10px; font-size: 13px; font-style: italic; color: #1c1917;';
          d.textContent = t;
          tlist.appendChild(d);
        });
      }
    }

    // Notes & Bookmarks Persistence
    function addBookmark(chunkId, preview) {
      const bms = JSON.parse(localStorage.getItem('offline_bookmarks') || '[]');
      bms.unshift({ id: Date.now(), chunkId, preview });
      localStorage.setItem('offline_bookmarks', JSON.stringify(bms));
      renderNotesAndBookmarks();
    }

    function saveNote() {
      const title = document.getElementById('note-title-input').value.trim();
      const text = document.getElementById('note-text-input').value.trim();
      if (!text) return;
      const notes = JSON.parse(localStorage.getItem('offline_notes') || '[]');
      notes.unshift({ id: Date.now(), title: title || 'Scripture Note', text, date: new Date().toLocaleDateString() });
      localStorage.setItem('offline_notes', JSON.stringify(notes));
      document.getElementById('note-title-input').value = '';
      document.getElementById('note-text-input').value = '';
      renderNotesAndBookmarks();
    }

    function renderNotesAndBookmarks() {
      const bms = JSON.parse(localStorage.getItem('offline_bookmarks') || '[]');
      const notes = JSON.parse(localStorage.getItem('offline_notes') || '[]');
      const list = document.getElementById('bookmarks-notes-list');
      list.innerHTML = '';

      bms.forEach(b => {
        const row = document.createElement('div');
        row.style.cssText = 'padding: 8px 12px; background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 10px; font-size: 12px; display: flex; justify-content: space-between; align-items: center;';
        row.innerHTML = '<div><strong>Paragraph #' + (b.chunkId + 1) + '</strong><div style="color: #78716c; font-style: italic;">"' + b.preview + '..."</div></div><div><button class="btn btn-primary" onclick="jumpToChunk(' + b.chunkId + ')">Jump</button></div>';
        list.appendChild(row);
      });

      notes.forEach(n => {
        const row = document.createElement('div');
        row.style.cssText = 'padding: 8px 12px; background: white; border: 1px solid rgba(138,3,3,0.2); border-radius: 10px; font-size: 12px;';
        row.innerHTML = '<div style="display: flex; justify-content: space-between;"><strong>' + n.title + '</strong><span style="color: #a8a29e; font-size: 10px;">' + n.date + '</span></div><p style="margin: 4px 0 0; color: #292524;">' + n.text + '</p>';
        list.appendChild(row);
      });

      if (!bms.length && !notes.length) {
        list.innerHTML = '<p style="text-align: center; color: #78716c; font-size: 12px;">No saved bookmarks or study notes yet.</p>';
      }
    }

    function jumpToChunk(chunkId) {
      closeModal('notes-modal');
      const el = document.getElementById('chunk-' + chunkId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Modal Helpers
    function openModal(id) {
      if (id === 'motifs-modal') renderMotifsModal();
      if (id === 'canon-modal') filterCanonGroup('all');
      if (id === 'notes-modal') renderNotesAndBookmarks();
      document.getElementById(id).classList.add('open');
    }
    function closeModal(id) {
      document.getElementById(id).classList.remove('open');
    }

    function loadStorageData() {
      if (localStorage.getItem('offline_unlocked') === 'true') {
        unlockMotifs();
      }
      const savedPos = localStorage.getItem('offline_scroll_pos');
      if (savedPos && parseInt(savedPos, 10) > 0) {
        setTimeout(() => window.scrollTo({ top: parseInt(savedPos, 10), behavior: 'auto' }), 100);
      }
    }
  </script>
</body>
</html>`;
}

/**
 * Initiates client-side standalone .html file download
 */
export function downloadOfflineHtmlFile(
  scripturePackage: ScripturePackage,
  chunks: StoryChunk[]
): void {
  const htmlContent = generateOfflineHtmlReader(scripturePackage, chunks);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'The_Scriptures_According_to_Christ_and_God_Offline_Reader.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
