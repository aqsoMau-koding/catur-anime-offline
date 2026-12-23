import './style.css'
import { Chess } from 'chess.js'

const app = document.querySelector('#app')
function openingBookIconMarkup(className, id = '', hidden = false) {
  return `<svg class="${className}"${id ? ` id="${id}"` : ''} viewBox="0 0 24 24" aria-hidden="true"${hidden ? ' hidden' : ''}>
    <path d="M12 7v14M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23V5.5Zm18 0A2.5 2.5 0 0 0 18.5 3H12v18h6.5A2.5 2.5 0 0 1 21 23V5.5Z"></path>
  </svg>`
}

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="#" aria-label="Papan Catur, beranda">
      <span class="brand-mark" aria-hidden="true">♞</span>
      <span>PAPAN<span class="brand-accent">.CATUR</span></span>
    </a>
    <div class="topbar-note"><span class="online-dot"></span> Bermain lokal · tanpa akun</div>
  </header>

  <main class="workspace">
    <section class="game-column" aria-label="Permainan catur">
      <div class="page-heading">
        <div>
          <p class="eyebrow">RUANG LATIHAN</p>
          <h1>Permainan baru</h1>
        </div>
        <div class="heading-actions">
          <button class="icon-button" id="flip-board" type="button" title="Putar papan" aria-label="Putar papan">↻</button>
          <button class="icon-button" id="fullscreen-toggle" type="button" title="Layar penuh" aria-label="Layar penuh">
            <svg class="fullscreen-enter-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"></path>
            </svg>
            <svg class="fullscreen-exit-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5"></path>
            </svg>
          </button>
        </div>
      </div>

      <div class="player-card opponent-card">
        <div class="avatar avatar-engine" aria-hidden="true">♟</div>
        <div class="player-info"><strong>Stockfish</strong><span id="engine-status">Memuat engine…</span><div class="capture-summary" id="engine-captures"></div></div>
        <span class="player-rating" id="engine-side">ENGINE</span>
      </div>

      <div class="board-frame">
        <div class="rank-labels" id="rank-labels" aria-hidden="true"></div>
        <div class="board-surface">
          <div class="chessboard" id="board" role="grid" aria-label="Papan catur"></div>
          <svg class="board-arrows" id="board-arrows" viewBox="0 0 8 8" aria-hidden="true"></svg>
        </div>
        <div class="file-labels" id="file-labels" aria-hidden="true"></div>
      </div>
      <nav class="position-navigation" id="position-navigation" aria-label="Navigasi langkah" hidden>
        <button class="position-nav-button" id="previous-position" type="button" aria-label="Langkah sebelumnya" title="Langkah sebelumnya">←</button>
        <span id="position-step">Posisi awal</span>
        <button class="position-nav-button" id="next-position" type="button" aria-label="Langkah berikutnya" title="Langkah berikutnya">→</button>
      </nav>

      <div class="player-card self-card">
        <div class="avatar avatar-you" aria-hidden="true">Y</div>
        <div class="player-info"><strong>Kamu <span class="you-tag">PUTIH</span></strong><span id="turn-status">Giliran putih</span><div class="capture-summary" id="player-captures"></div></div>
        <span class="evaluation" id="evaluation" aria-label="Evaluasi posisi">—</span>
      </div>

      <div class="board-actions">
        <button class="button button-secondary" id="undo-move" type="button">↶ <span>Urungkan</span></button>
        <button class="button button-secondary" id="new-game" type="button">＋ <span>Permainan baru</span></button>
        <button class="button button-secondary" id="flip-board-bottom" type="button">⇅ <span>Putar papan</span></button>
      </div>
      <div class="annotation-help">
        <span>Seret bidak atau klik-pilih · klik kanan sorot merah · seret klik kanan panah</span>
        <button id="clear-markups" type="button">Hapus anotasi</button>
      </div>
    </section>

    <aside class="side-column" aria-label="Analisis dan pengaturan">
      <section class="panel analysis-panel">
        <div class="panel-heading">
          <div class="engine-title">
            <span class="engine-icon" aria-hidden="true">✦</span>
            <div><h2 id="engine-panel-title">Analisis engine</h2><p id="engine-panel-description">Didukung Stockfish · berjalan di perangkatmu</p></div>
          </div>
          <label class="switch" id="engine-toggle-label" aria-label="Aktifkan analisis Stockfish">
            <input id="engine-toggle" type="checkbox" checked>
            <span class="switch-track"></span>
          </label>
        </div>

        <div class="eval-card">
          <div class="eval-topline"><span>EVALUASI POSISI</span><span id="depth-label">KEDALAMAN 10</span></div>
          <div class="eval-main"><strong id="eval-score">Memuat…</strong><span id="eval-perspective">untuk putih</span></div>
          <div class="eval-meter" aria-label="Keunggulan posisi untuk putih"><span id="eval-meter-fill"></span></div>
          <div class="hint-row">
            <p class="best-line" id="best-line">Menyiapkan Stockfish…</p>
            <button class="hint-button" id="show-hint" type="button" disabled>Tampilkan panah</button>
          </div>
          <button class="hint-button review-position-button" id="review-position" type="button" hidden>Tinjau penilaian partai</button>
        </div>

        <div class="settings">
          <div class="setting-row analysis-only-setting">
            <label for="depth-setting">Kedalaman analisis</label>
            <select id="depth-setting">
              <option value="1">1 · sangat mudah</option>
              <option value="2">2 · sangat mudah</option>
              <option value="3">3 · mudah</option>
              <option value="4">4 · mudah</option>
              <option value="5">5 · santai</option>
              <option value="6">6 · santai</option>
              <option value="7">7 · santai</option>
              <option value="8">8 · cepat</option>
              <option value="10" selected>10 · seimbang</option>
              <option value="12">12 · lebih teliti</option>
              <option value="15">15 · mendalam</option>
            </select>
          </div>
          <div class="setting-row skill-setting analysis-only-setting">
            <div class="skill-label"><label for="skill-setting">Kekuatan analisis</label><span id="skill-value">Level 10</span></div>
            <input id="skill-setting" type="range" min="0" max="20" value="10">
            <div class="range-ends"><span>Lebih santai</span><span>Maksimal</span></div>
          </div>
          <div class="advanced-grade-setting analysis-only-setting">
            <div class="advanced-grade-copy">
              <strong>Label Great &amp; Brilliant</strong>
              <small>Estimasi tambahan · nonaktif secara default</small>
            </div>
            <label class="switch" aria-label="Aktifkan label Great dan Brilliant">
              <input id="advanced-grade-toggle" type="checkbox">
              <span class="switch-track"></span>
            </label>
          </div>
          <div class="setting-row">
            <label for="board-color-setting">Warna papan</label>
            <select id="board-color-setting">
              <option value="classic">Klasik</option>
              <option value="red">Merah</option>
              <option value="yellow">Kuning</option>
              <option value="turquoise">Biru toska</option>
              <option value="green">Hijau</option>
              <option value="kayu">Papan kayu</option>
            </select>
          </div>
          <div class="setting-row">
            <label for="piece-style-setting">Gaya bidak</label>
            <select id="piece-style-setting">
              <option value="set1" selected>Set 1</option>
              <option value="set2">Set 2</option>
              <option value="set3">Set 3</option>
            </select>
          </div>
          <div class="keybindings">
            <strong>Shortcut keyboard</strong>
            <div class="keybinding-row">
              <label for="previous-shortcut-setting">Langkah sebelumnya</label>
              <button class="keybinding-button" id="previous-shortcut-setting" type="button" aria-label="Ubah shortcut langkah sebelumnya"></button>
            </div>
            <div class="keybinding-row">
              <label for="next-shortcut-setting">Langkah berikutnya</label>
              <button class="keybinding-button" id="next-shortcut-setting" type="button" aria-label="Ubah shortcut langkah berikutnya"></button>
            </div>
            <div class="keybinding-row">
              <label for="undo-shortcut-setting">Urungkan langkah</label>
              <button class="keybinding-button" id="undo-shortcut-setting" type="button" aria-label="Ubah shortcut urungkan langkah"></button>
            </div>
            <div class="keybinding-row">
              <label for="clear-shortcut-setting">Hapus anotasi</label>
              <button class="keybinding-button" id="clear-shortcut-setting" type="button" aria-label="Ubah shortcut hapus anotasi"></button>
            </div>
            <small id="keybinding-status" role="status">Klik shortcut untuk mengubahnya. Ctrl + H bisa membuka riwayat browser.</small>
          </div>
          <div class="mode-setting">
            <label class="mode-setting-label" for="game-mode">
              <strong>Mode bermain</strong>
              <small>Pilih warna kamu saat melawan Stockfish</small>
            </label>
            <select id="game-mode">
              <option value="analysis">Analisis bebas</option>
              <option value="white">Lawan Stockfish · kamu putih</option>
              <option value="black">Lawan Stockfish · kamu hitam</option>
              <option value="random">Lawan Stockfish · acak</option>
            </select>
            <p class="mode-hint" id="mode-hint">Mode analisis bebas · kamu bisa mencoba langkah kedua sisi.</p>
            <div class="setting-row opponent-level-setting">
              <label for="opponent-level-setting">Level Stockfish</label>
              <select id="opponent-level-setting">
                <option value="0">0 · sangat mudah</option>
                <option value="1">1 · sangat mudah</option>
                <option value="2">2 · sangat mudah</option>
                <option value="3">3 · mudah</option>
                <option value="4" selected>4 · mudah</option>
                <option value="5">5 · santai</option>
                <option value="6">6 · santai</option>
                <option value="7">7 · santai</option>
                <option value="8">8 · santai</option>
                <option value="9">9 · seimbang</option>
                <option value="10">10 · seimbang</option>
                <option value="11">11 · seimbang</option>
                <option value="12">12 · kuat</option>
                <option value="13">13 · kuat</option>
                <option value="14">14 · kuat</option>
                <option value="15">15 · kuat</option>
                <option value="16">16 · sangat kuat</option>
                <option value="17">17 · sangat kuat</option>
                <option value="18">18 · sangat kuat</option>
                <option value="19">19 · sangat kuat</option>
                <option value="20">20 · maksimal</option>
              </select>
            </div>
          </div>
          <label class="sound-toggle" for="sound-toggle">
            <span><strong>Suara langkah</strong><small>Efek audio dibuat lokal</small></span>
            <input id="sound-toggle" type="checkbox" checked>
          </label>
        </div>
      </section>

      <section class="panel moves-panel">
        <div class="moves-heading">
          <div>
            <h2>Langkah permainan</h2>
            <p id="move-count">Belum ada langkah</p>
            <p class="opening-name">
              ${openingBookIconMarkup('opening-book-icon', 'opening-book-icon', true)}
              <span id="opening-name">Memuat database pembukaan…</span>
            </p>
          </div>
          <div class="moves-heading-actions">
            <button class="move-live-button" id="open-game-history" type="button">Riwayat</button>
            <button class="move-live-button" id="return-to-live" type="button" hidden>Kembali ke posisi terkini</button>
            <span class="moves-icon" aria-hidden="true">☷</span>
          </div>
        </div>
        <div class="move-list" id="move-list" aria-live="polite">
          <div class="empty-moves"><span>♙</span><p>Langkah permainan akan muncul di sini.<br>Pilih bidak untuk mulai bermain.</p></div>
        </div>
      </section>
    </aside>
  </main>

  <footer class="footer">
    <span>♟ Papan Catur <span class="footer-muted">· latihan catur offline</span></span>
    <a href="/engine/Copying.txt" target="_blank" rel="noreferrer">Lisensi Stockfish (GPL-3.0)</a>
    <a href="https://github.com/lichess-org/chess-openings" target="_blank" rel="noreferrer">Data pembukaan Lichess (CC0)</a>
  </footer>

  <dialog class="promotion-dialog" id="promotion-dialog" aria-labelledby="promotion-title">
    <form method="dialog">
      <h2 id="promotion-title">Promosikan pion</h2>
      <p>Pilih bidak pengganti.</p>
      <div class="promotion-choices">
        <button type="button" data-promotion="q" aria-label="Menteri">♕</button>
        <button type="button" data-promotion="r" aria-label="Benteng">♖</button>
        <button type="button" data-promotion="b" aria-label="Gajah">♗</button>
        <button type="button" data-promotion="n" aria-label="Kuda">♘</button>
      </div>
    </form>
  </dialog>

  <dialog class="result-dialog" id="result-dialog" aria-labelledby="result-title" aria-describedby="result-message">
    <div class="result-card">
      <span class="result-emblem" aria-hidden="true">
        <span class="result-emblem-piece" id="result-king-image"></span>
        <span class="result-draw-mark" id="result-draw-mark" hidden>½</span>
      </span>
      <p class="result-kicker">PERMAINAN BERAKHIR</p>
      <h2 id="result-title">Skakmat!</h2>
      <p class="result-message" id="result-message"></p>
      <div class="result-actions">
        <button class="button result-review" id="result-review" type="button">Tinjau penilaian</button>
        <div class="result-secondary-actions">
          <button class="button result-new-game" id="result-new-game" type="button">Main lagi</button>
          <button class="button result-board" id="result-board" type="button">Lihat posisi</button>
        </div>
      </div>
    </div>
  </dialog>

  <dialog class="game-review-dialog" id="game-review-dialog" aria-labelledby="game-review-title" aria-describedby="game-review-progress">
    <div class="game-review-card">
      <header class="game-review-heading">
        <div>
          <p class="review-kicker">REVIEW PARTAI</p>
          <h2 id="game-review-title">Tinjauan permainan</h2>
          <p class="review-result" id="game-review-result"></p>
        </div>
        <button class="review-close" id="close-game-review" type="button" aria-label="Tutup tinjauan">×</button>
      </header>
      <p class="review-meta" id="game-review-meta"></p>
      <p class="review-progress" id="game-review-progress" role="status"></p>
      <section class="review-summary" id="game-review-summary" aria-label="Ringkasan penilaian"></section>
      <section class="review-moves-section" aria-labelledby="review-moves-title">
        <div class="review-moves-heading">
          <h3 id="review-moves-title">Penilaian tiap langkah</h3>
          <span>Putih · Hitam</span>
        </div>
        <div class="review-moves" id="game-review-moves"></div>
      </section>
      <div class="game-review-actions">
        <button class="button result-board" id="review-board" type="button">Lihat posisi</button>
        <button class="button result-new-game" id="review-new-game" type="button">Main lagi</button>
      </div>
    </div>
  </dialog>

  <dialog class="history-choice-dialog" id="history-choice-dialog" aria-labelledby="history-choice-title">
    <div class="history-choice-card">
      <h2 id="history-choice-title">Simpan partai ini?</h2>
      <p>Penilaian langkah tetap berjalan seperti biasa. Pilihan ini hanya menentukan apakah partai dan hasilnya disimpan di riwayat.</p>
      <div class="history-choice-actions">
        <button class="button result-new-game" id="save-game-history" type="button">Simpan partai</button>
        <button class="button result-board" id="skip-game-history" type="button">Jangan simpan</button>
        <button class="button result-board" id="cancel-review" type="button">Nanti</button>
      </div>
      <p class="history-status" id="history-choice-status" role="status"></p>
    </div>
  </dialog>

  <dialog class="game-history-dialog" id="game-history-dialog" aria-labelledby="game-history-title">
    <div class="game-history-card">
      <header class="game-review-heading">
        <div>
          <p class="review-kicker">TERSIMPAN DI PERANGKAT INI</p>
          <h2 id="game-history-title">Riwayat partai</h2>
        </div>
        <button class="review-close" id="close-game-history" type="button" aria-label="Tutup riwayat">×</button>
      </header>
      <div class="history-toolbar">
        <p class="history-status" id="game-history-status" role="status"></p>
        <button class="button result-board" id="clear-game-history" type="button">Hapus semua</button>
      </div>
      <div class="game-history-list" id="game-history-list"></div>
    </div>
  </dialog>
`

const chess = new Chess()
const board = document.querySelector('#board')
const moveList = document.querySelector('#move-list')
const openingName = document.querySelector('#opening-name')
const openingBookIcon = document.querySelector('#opening-book-icon')
const engineStatus = document.querySelector('#engine-status')
const resultDialog = document.querySelector('#result-dialog')
const gameReviewDialog = document.querySelector('#game-review-dialog')
const historyChoiceDialog = document.querySelector('#history-choice-dialog')
const gameHistoryDialog = document.querySelector('#game-history-dialog')
const resultTitle = document.querySelector('#result-title')
const resultMessage = document.querySelector('#result-message')
const resultKingImage = document.querySelector('#result-king-image')
const resultDrawMark = document.querySelector('#result-draw-mark')
const gameRecords = []
const gameHistoryStorageKey = 'catur-offline-game-history'
const openingDatabase = new Map()
let openingDatabaseReady = false
let gameReviewStatus = ''
let gameReviewRequested = false
let gameSaveChoiceMade = false
let currentGameHistoryId = null
const pieceImageDirectories = {
  classic: '/assets/pieces/board',
  set1: '/assets/pieces/set-1/board',
  set2: '/assets/pieces/set-2/board',
  set3: '/assets/pieces/set-3/board',
}
let pieceStyle = 'set1'
const labels = {
  best: { text: 'Terbaik', icon: '★', className: 'grade-best', explanation: 'Ini sejalan dengan pilihan terbaik engine.' },
  brilliant: {
    text: 'Brilliant',
    icon: '‼',
    className: 'grade-brilliant',
    explanation: 'Langkah terbaik mengorbankan bidak bernilai minimal 3 poin yang dapat dimakan di petak tujuan tanpa kehilangan evaluasi berarti.',
    optional: true,
  },
  great: {
    text: 'Great',
    icon: '!',
    className: 'grade-great',
    explanation: 'Langkah terbaik engine menjawab skak sekaligus memberi skak balik.',
    optional: true,
  },
  excellent: { text: 'Sangat baik', icon: '👍', className: 'grade-excellent', explanation: 'Hampir sama kuat dengan pilihan terbaik engine.' },
  good: { text: 'Baik', icon: '✓', className: 'grade-good', explanation: 'Langkah sehat dengan sedikit penurunan evaluasi.' },
  inaccuracy: { text: 'Kurang tepat', icon: '?!', className: 'grade-inaccuracy', explanation: 'Ada pilihan yang lebih kuat; lawan mendapat peluang.' },
  mistake: { text: 'Kesalahan', icon: 'X', className: 'grade-mistake', explanation: 'Posisi memburuk cukup banyak.' },
  blunder: { text: 'Blunder', icon: '!?', className: 'grade-blunder', explanation: 'Kesalahan besar yang mengubah evaluasi posisi.' },
}

const defaultKeybindings = {
  previous: { key: 'ArrowLeft', ctrl: true, alt: false, shift: false, meta: false },
  next: { key: 'ArrowRight', ctrl: true, alt: false, shift: false, meta: false },
  undo: { key: 'z', ctrl: true, alt: true, shift: false, meta: false },
  clear: { key: 'x', ctrl: false, alt: true, shift: true, meta: false },
}
const keybindingStorageKey = 'catur-offline-keybindings'
let keybindings = loadKeybindings()
let recordingKeybinding = null

let selectedSquare = null
let legalTargets = []
let viewedPly = null
let moveViewVersion = 0
let boardFlipped = false
let selectedGameMode = 'analysis'
let activeGameMode = 'analysis'
let humanColor = 'w'
let engineEnabled = true
let engineWorker = null
let engineReady = false
let advancedGradesEnabled = false
let activeJob = null
let searchQueue = []
let gameVersion = 0
let pendingPromotion = null
let pendingPremove = null
let latestBestMove = null
let latestBestMoveFen = null
let annotationStart = null
let pieceDrag = null
let dragGhost = null
let suppressClickAfterDrag = false
let arrows = []
const highlightedSquares = new Set()
let soundEnabled = true
let audioContext = null

const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const captureOrder = ['q', 'r', 'b', 'n', 'p']

function createPieceElement(color, type, extraClass = '') {
  const piece = document.createElement('img')
  piece.className = `piece ${color === 'w' ? 'piece-white' : 'piece-black'}${extraClass ? ` ${extraClass}` : ''}`
  piece.src = `${pieceImageDirectories[pieceStyle]}/${color}${type}.webp`
  piece.alt = ''
  piece.draggable = false
  return piece
}

function getPieceMarkup(color, type) {
  return createPieceElement(color, type).outerHTML
}

function renderBoard() {
  const position = getDisplayedPosition()
  const lastMove = viewedPly === null
    ? gameRecords.at(-1)
    : viewedPly === 0 ? null : gameRecords[viewedPly - 1]
  const reviewedGrade = viewedPly !== null && viewedPly > 0
    ? gameRecords[viewedPly - 1].grade
    : null
  const reviewedRecommendation = viewedPly !== null && viewedPly > 0
    ? getMoveRecommendation(gameRecords[viewedPly - 1])
    : null
  const squares = []
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const row = boardFlipped ? 7 - rank : rank
      const col = boardFlipped ? 7 - file : file
      const square = `${'abcdefgh'[col]}${8 - row}`
      const piece = position.get(square)
      const isLight = (row + col) % 2 === 0
      const isLegal = viewedPly === null && legalTargets.some((move) => move.to === square)
      const classes = [
        'square',
        isLight ? 'square-light' : 'square-dark',
        selectedSquare === square ? 'square-selected' : '',
        isLegal ? (piece ? 'square-capture' : 'square-target') : '',
        lastMove && (lastMove.from === square || lastMove.to === square) ? 'square-last-move' : '',
        reviewedRecommendation?.to === square ? 'square-recommended' : '',
        highlightedSquares.has(square) ? 'square-marked' : '',
        viewedPly === null && pendingPremove && (pendingPremove.from === square || pendingPremove.to === square) ? 'square-premove' : '',
        pieceDrag && pieceDrag.moved && pieceDrag.from === square ? 'square-piece-lifted' : '',
        piece && piece.type === 'k' && piece.color === position.turn() && position.isCheck() ? 'square-check' : '',
      ].filter(Boolean).join(' ')
      const pieceMarkup = piece
        ? getPieceMarkup(piece.color, piece.type)
        : ''
      const gradeMarker = reviewedGrade && lastMove && lastMove.to === square
        ? `<span class="square-grade-marker ${reviewedGrade.className}" role="img" aria-label="Penilaian langkah: ${reviewedGrade.text}" title="${reviewedGrade.text}">${reviewedGrade.icon}</span>`
        : ''
      squares.push(`
        <button class="${classes}" type="button" role="gridcell" data-square="${square}"
          aria-label="${square}${piece ? `, ${piece.color === 'w' ? 'putih' : 'hitam'} ${piece.type}` : ''}">
          ${pieceMarkup}${gradeMarker}
        </button>
      `)
    }
  }
  board.innerHTML = squares.join('')
  renderArrows()
  document.querySelector('#rank-labels').innerHTML = (boardFlipped ? '12345678' : '87654321').split('').map((rank) => `<span>${rank}</span>`).join('')
  document.querySelector('#file-labels').innerHTML = (boardFlipped ? 'hgfedcba' : 'abcdefgh').split('').map((file) => `<span>${file}</span>`).join('')
  document.querySelector('#turn-status').textContent = getTurnDescription()
}

function getTurnDescription() {
  if (viewedPly !== null) {
    const position = getDisplayedPosition()
    if (viewedPly === 0) return 'Pratinjau posisi awal · giliran putih'
    if (position.isCheckmate()) return `Skakmat · ${position.turn() === 'w' ? 'hitam' : 'putih'} menang`
    if (position.isDraw()) return 'Permainan berakhir remis'
    const record = gameRecords[viewedPly - 1]
    const moveNumber = Math.ceil(viewedPly / 2)
    const moveNotation = record.color === 'w'
      ? `${moveNumber}.${record.san}`
      : `${moveNumber}...${record.san}`
    return `Pratinjau setelah ${moveNotation} · giliran ${position.turn() === 'w' ? 'putih' : 'hitam'}`
  }
  if (chess.isCheckmate()) return `Skakmat · ${chess.turn() === 'w' ? 'hitam' : 'putih'} menang`
  if (chess.isDraw()) return 'Permainan berakhir remis'
  if (chess.isCheck()) return `Skak · giliran ${chess.turn() === 'w' ? 'putih' : 'hitam'}`
  if (pendingPremove && isEngineTurn()) return `Premove disiapkan · ${pendingPremove.from} → ${pendingPremove.to}`
  if (isEngineTurn()) return engineEnabled ? 'Stockfish sedang berpikir…' : 'Giliran Stockfish · engine nonaktif'
  if (activeGameMode !== 'analysis') return `Giliran kamu · ${humanColor === 'w' ? 'putih' : 'hitam'}`
  return `Giliran ${chess.turn() === 'w' ? 'putih' : 'hitam'}`
}

function renderMoves(scrollToEnd = true) {
  const previousScrollTop = moveList.scrollTop
  const moveCount = gameRecords.length
    ? `${gameRecords.length} langkah dimainkan`
    : 'Belum ada langkah'
  document.querySelector('#move-count').textContent = gameReviewStatus
    ? `${moveCount} · ${gameReviewStatus}`
    : moveCount
  updateOpeningName()
  updateReviewButtonVisibility()

  if (!gameRecords.length) {
    moveList.innerHTML = '<div class="empty-moves"><span>♙</span><p>Langkah permainan akan muncul di sini.<br>Pilih bidak untuk mulai bermain.</p></div>'
    return
  }

  const rows = []
  for (let index = 0; index < gameRecords.length; index += 2) {
    const white = gameRecords[index]
    const black = gameRecords[index + 1]
    rows.push(`
      <div class="move-row">
        <span class="move-number">${Math.floor(index / 2) + 1}.</span>
        ${renderMoveCell(white, index + 1)}
        ${black ? renderMoveCell(black, index + 2) : '<span class="move-cell move-empty">—</span>'}
      </div>
    `)
  }
  moveList.innerHTML = rows.join('')
  moveList.scrollTop = scrollToEnd ? moveList.scrollHeight : previousScrollTop
}

function renderCaptures() {
  const topColor = boardFlipped ? 'w' : 'b'
  renderCaptureSummary('#engine-captures', topColor)
  renderCaptureSummary('#player-captures', topColor === 'w' ? 'b' : 'w')
}

function renderCaptureSummary(selector, capturingColor) {
  const captures = gameRecords
    .filter((record) => record.color === capturingColor && record.capture)
    .map((record) => record.capture)
  const points = captures.reduce((total, capture) => total + pieceValues[capture.type], 0)
  const summary = document.querySelector(selector)
  const pieces = captureOrder.flatMap((type) => captures
    .filter((capture) => capture.type === type)
    .map((capture) => getPieceMarkup(capture.color, type)))
  const captureLabel = capturingColor === 'w' ? 'Putih' : 'Hitam'

  summary.setAttribute('aria-label', `${captureLabel} menangkap ${captures.length} bidak, senilai ${points} poin`)
  summary.title = `${captureLabel} menangkap bidak senilai ${points} poin`
  summary.innerHTML = captures.length
    ? `${pieces.join('')}<span class="capture-points">+${points}</span>`
    : '<span class="capture-empty">Belum menangkap bidak</span>'
}

function renderMoveCell(record, ply) {
  const openingBadge = renderOpeningBadge(record.opening)
  const tag = record.grade
    ? `<span class="move-grade ${record.grade.className}" role="img" aria-label="${record.grade.text}" title="${record.grade.text}: ${record.grade.explanation} · kehilangan ${record.loss.toFixed(2)} pion">${record.grade.icon}</span>`
    : `<span class="move-grade grade-pending">${record.analysis || 'Menunggu analisis'}</span>`
  const moveNumber = Math.ceil(ply / 2)
  const side = record.color === 'w' ? 'putih' : 'hitam'
  return `<button class="move-cell move-history-button${viewedPly === ply ? ' is-viewed' : ''}" type="button" data-ply="${ply}" aria-pressed="${viewedPly === ply}" aria-label="Tinjau posisi setelah langkah ${moveNumber}, ${side}: ${record.san}"><span class="move-notation"><strong>${record.san}</strong>${openingBadge}</span>${tag}</button>`
}

function renderOpeningBadge(opening) {
  if (!opening) return ''
  const label = escapeHtml(`${opening.name} · ${opening.eco}`)
  return `<span class="opening-move-badge" title="${label}" aria-label="Pembukaan ${label}">
    ${openingBookIconMarkup('opening-move-book-icon')}
    <span>${label}</span>
  </span>`
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function getDisplayedPosition() {
  if (viewedPly === null) return chess
  return viewedPly === 0 ? new Chess() : new Chess(gameRecords[viewedPly - 1].afterFen)
}

function showMovePosition(ply) {
  if (!Number.isInteger(ply) || ply < 0 || ply > gameRecords.length) return
  viewedPly = ply
  moveViewVersion += 1
  clearSelection()
  latestBestMove = null
  latestBestMoveFen = null
  document.querySelector('#show-hint').disabled = true
  document.querySelector('#return-to-live').hidden = false
  arrows = arrows.filter((arrow) => arrow.kind !== 'hint' && arrow.kind !== 'review')
  const reviewedRecord = ply > 0 ? gameRecords[ply - 1] : null
  const recommendation = getMoveRecommendation(reviewedRecord)
  if (recommendation) arrows.push({ from: recommendation.from, to: recommendation.to, kind: 'review' })
  renderBoard()
  renderMoves(false)
  updateGameControls()
  updatePositionNavigation()

  const fen = ply === 0 ? new Chess().fen() : gameRecords[ply - 1].afterFen
  const position = new Chess(fen)
  if (activeGameMode !== 'analysis' && !chess.isGameOver()) {
    document.querySelector('#best-line').textContent = 'Analisis tersedia setelah permainan selesai.'
    document.querySelector('#eval-score').textContent = '—'
    document.querySelector('#evaluation').textContent = '—'
    return
  }
  document.querySelector('#best-line').textContent = recommendation
    ? `Saran sebelum langkah ini: ${recommendation.san}`
    : ply === 0
      ? 'Menganalisis posisi awal…'
      : 'Menganalisis posisi yang dipilih…'
  document.querySelector('#eval-score').textContent = '…'
  document.querySelector('#evaluation').textContent = '…'
  const viewVersion = moveViewVersion
  const gameVersionAtRequest = gameVersion
  if (!engineEnabled || !engineReady) {
    document.querySelector('#eval-score').textContent = '—'
    document.querySelector('#evaluation').textContent = '—'
    document.querySelector('#best-line').textContent = 'Aktifkan engine untuk mengevaluasi posisi ini.'
    return
  }

  requestSearch(fen, Number(document.querySelector('#depth-setting').value), gameVersionAtRequest).then((result) => {
    if (!result || viewVersion !== moveViewVersion || viewedPly !== ply || gameVersionAtRequest !== gameVersion) return
    renderEvaluation(result, position)
    const bestMove = toSan(fen, result.bestMove)
    const currentRecommendation = getMoveRecommendation(reviewedRecord)
    document.querySelector('#best-line').textContent = currentRecommendation
      ? `Saran sebelum langkah ini: ${currentRecommendation.san}`
      : bestMove
        ? `Pilihan engine: ${bestMove}`
        : 'Belum ada rekomendasi langkah.'
    latestBestMove = result.bestMove
    latestBestMoveFen = fen
    document.querySelector('#show-hint').disabled = !latestBestMove || latestBestMove === '(none)' || latestBestMove === '0000'
  }).catch((error) => {
    if (viewVersion !== moveViewVersion || viewedPly !== ply) return
    document.querySelector('#best-line').textContent = 'Analisis gagal. Coba muat ulang halaman.'
    console.error('Gagal menganalisis posisi yang dipilih:', error)
  })
}

function returnToLivePosition() {
  if (viewedPly === null) return
  viewedPly = null
  moveViewVersion += 1
  latestBestMove = null
  latestBestMoveFen = null
  document.querySelector('#show-hint').disabled = true
  document.querySelector('#return-to-live').hidden = true
  clearSelection()
  renderAll()
  if (!engineEnabled || !engineReady) return
  if (!chess.isGameOver()) {
    analyzeCurrentPosition()
    return
  }

  const fen = chess.fen()
  const version = gameVersion
  document.querySelector('#best-line').textContent = 'Menganalisis posisi akhir…'
  requestSearch(fen, Number(document.querySelector('#depth-setting').value), version).then((result) => {
    if (!result || version !== gameVersion || fen !== chess.fen() || viewedPly !== null) return
    renderEvaluation(result, chess)
    document.querySelector('#best-line').textContent = 'Partai selesai.'
  }).catch((error) => {
    document.querySelector('#best-line').textContent = 'Analisis gagal. Coba muat ulang halaman.'
    console.error('Gagal menganalisis posisi akhir:', error)
  })
}

function openingPositionKey(position) {
  const [board, turn, castling, enPassant] = position.fen().split(' ')
  const hasLegalEnPassant = enPassant !== '-' &&
    position.moves({ verbose: true }).some((move) => move.flags.includes('e'))
  return `${board} ${turn} ${castling} ${hasLegalEnPassant ? enPassant : '-'}`
}

function getOpeningForFen(fen) {
  return openingDatabase.get(openingPositionKey(new Chess(fen))) || null
}

function updateOpeningName() {
  if (!openingDatabaseReady) {
    setOpeningName('Memuat database pembukaan…')
    return
  }
  if (viewedPly === 0) {
    setOpeningName('Posisi awal')
    return
  }

  let opening = null
  const lastPly = viewedPly === null ? gameRecords.length : viewedPly
  for (let index = lastPly - 1; index >= 0; index -= 1) {
    opening = getOpeningForFen(gameRecords[index].afterFen)
    if (opening) break
  }

  setOpeningName(
    opening
      ? `${opening.name} · ${opening.eco}`
      : gameRecords.length ? 'Pembukaan belum teridentifikasi' : 'Mulai langkah untuk mengenali pembukaan',
    Boolean(opening),
  )
}

function setOpeningName(name, identified = false) {
  openingName.textContent = name
  openingBookIcon.hidden = !identified
}

async function loadOpeningDatabase() {
  try {
    const volumes = await Promise.all(['a', 'b', 'c', 'd', 'e'].map(async (volume) => {
      const response = await fetch(`/openings/${volume}.tsv`)
      if (!response.ok) throw new Error(`Gagal memuat volume ECO ${volume.toUpperCase()}: HTTP ${response.status}`)
      return response.text()
    }))
    const database = new Map()

    for (const volume of volumes) {
      for (const line of volume.split(/\r?\n/).slice(1)) {
        if (!line) continue
        const [eco, name, pgn] = line.split('\t')
        if (!eco || !name || !pgn) throw new Error('Format data pembukaan ECO tidak valid.')

        const position = new Chess()
        position.loadPgn(pgn)
        const key = openingPositionKey(position)
        const plies = position.history().length
        const existing = database.get(key)
        if (!existing || plies > existing.plies) database.set(key, { eco, name, plies })
      }
    }

    for (const [key, opening] of database) openingDatabase.set(key, opening)
    openingDatabaseReady = true
    gameRecords.forEach((record) => {
      record.opening = getOpeningForFen(record.afterFen)
    })
    updateOpeningName()
    renderMoves(false)
    renderGameReview()
  } catch (error) {
    setOpeningName('Database pembukaan gagal dimuat')
    console.error('Gagal memuat database pembukaan Lichess:', error)
  }
}

function updateGameControls() {
  document.querySelector('#undo-move').disabled = gameRecords.length === 0 || viewedPly !== null
}

function updatePositionNavigation() {
  const navigation = document.querySelector('#position-navigation')
  navigation.hidden = viewedPly === null
  updateReviewButtonVisibility()
  if (viewedPly === null) return

  document.querySelector('#position-step').textContent = viewedPly === 0
    ? `Posisi awal · 0/${gameRecords.length}`
    : `Langkah ${viewedPly}/${gameRecords.length}`
  document.querySelector('#previous-position').disabled = viewedPly === 0
  document.querySelector('#next-position').disabled = viewedPly === gameRecords.length
}

function updateReviewButtonVisibility() {
  const hasReview = gameReviewStatus || gameRecords.some((record) => record.grade)
  document.querySelector('#review-position').hidden = viewedPly === null || !hasReview
}

function renderAll() {
  renderBoard()
  renderCaptures()
  renderMoves()
  updateGameControls()
  updatePositionNavigation()
}

function isValidKeybinding(binding) {
  return binding
    && typeof binding.key === 'string'
    && binding.key.length > 0
    && ['ctrl', 'alt', 'shift', 'meta'].every((modifier) => typeof binding[modifier] === 'boolean')
    && !['control', 'alt', 'shift', 'meta'].includes(binding.key.toLowerCase())
    && (binding.ctrl || binding.alt || binding.shift || binding.meta)
}

function loadKeybindings() {
  try {
    const saved = JSON.parse(localStorage.getItem(keybindingStorageKey) || '{}')
    return Object.fromEntries(Object.entries(defaultKeybindings).map(([action, fallback]) => {
      const candidate = saved[action]
      return [action, isValidKeybinding(candidate) ? candidate : fallback]
    }))
  } catch (error) {
    console.error('Gagal memuat shortcut keyboard:', error)
    return { ...defaultKeybindings }
  }
}

function formatKeybinding(binding) {
  const modifiers = [
    binding.ctrl && 'Ctrl',
    binding.alt && 'Alt',
    binding.shift && 'Shift',
    binding.meta && 'Meta',
  ].filter(Boolean)
  const key = {
    ArrowLeft: '←',
    ArrowRight: '→',
    ArrowUp: '↑',
    ArrowDown: '↓',
    Escape: 'Esc',
    ' ': 'Space',
  }[binding.key] || (binding.key.length === 1 ? binding.key.toUpperCase() : binding.key)
  return [...modifiers, key].join(' + ')
}

function renderKeybindings() {
  const buttons = {
    previous: '#previous-shortcut-setting',
    next: '#next-shortcut-setting',
    undo: '#undo-shortcut-setting',
    clear: '#clear-shortcut-setting',
  }
  Object.entries(buttons).forEach(([action, selector]) => {
    const button = document.querySelector(selector)
    button.textContent = recordingKeybinding === action ? 'Tekan kombinasi…' : formatKeybinding(keybindings[action])
    button.setAttribute('aria-pressed', String(recordingKeybinding === action))
  })
}

function getKeybindingFromEvent(event) {
  if (['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)) return null
  return {
    key: event.key.length === 1 ? event.key.toLowerCase() : event.key,
    ctrl: event.ctrlKey,
    alt: event.altKey,
    shift: event.shiftKey,
    meta: event.metaKey,
  }
}

function matchesKeybinding(event, binding) {
  const pressed = getKeybindingFromEvent(event)
  return pressed
    && pressed.key.toLowerCase() === binding.key.toLowerCase()
    && pressed.ctrl === binding.ctrl
    && pressed.alt === binding.alt
    && pressed.shift === binding.shift
    && pressed.meta === binding.meta
}

function startKeybindingRecording(action) {
  recordingKeybinding = action
  document.querySelector('#keybinding-status').textContent = 'Tekan kombinasi tombol. Tekan Esc untuk membatalkan.'
  renderKeybindings()
}

function handleKeybindingRecording(event) {
  if (event.key === 'Escape') {
    recordingKeybinding = null
    document.querySelector('#keybinding-status').textContent = 'Perekaman shortcut dibatalkan.'
    renderKeybindings()
    event.preventDefault()
    return
  }

  const candidate = getKeybindingFromEvent(event)
  if (!candidate || !isValidKeybinding(candidate)) return
  const duplicate = Object.entries(keybindings).some(([action, binding]) =>
    action !== recordingKeybinding
      && candidate.key.toLowerCase() === binding.key.toLowerCase()
      && candidate.ctrl === binding.ctrl
      && candidate.alt === binding.alt
      && candidate.shift === binding.shift
      && candidate.meta === binding.meta)
  event.preventDefault()
  if (duplicate) {
    document.querySelector('#keybinding-status').textContent = 'Shortcut sudah dipakai. Pilih kombinasi lain.'
    return
  }

  const action = recordingKeybinding
  const updatedKeybindings = { ...keybindings, [action]: candidate }
  try {
    localStorage.setItem(keybindingStorageKey, JSON.stringify(updatedKeybindings))
  } catch (error) {
    console.error('Gagal menyimpan shortcut keyboard:', error)
    document.querySelector('#keybinding-status').textContent = 'Shortcut gagal disimpan di browser.'
    return
  }
  keybindings = updatedKeybindings
  recordingKeybinding = null
  document.querySelector('#keybinding-status').textContent = 'Shortcut berhasil disimpan.'
  renderKeybindings()
}

function isTextEntryTarget(target) {
  return target instanceof Element
    && Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
}

function runKeybindingAction(action) {
  if (action === 'previous' && viewedPly !== null && viewedPly > 0) {
    showMovePosition(viewedPly - 1)
  } else if (action === 'next' && viewedPly !== null && viewedPly < gameRecords.length) {
    showMovePosition(viewedPly + 1)
  } else if (action === 'undo') {
    undoMove()
  } else if (action === 'clear') {
    clearAnnotations()
    renderBoard()
    document.querySelector('#keybinding-status').textContent = 'Anotasi dihapus.'
  }
}

function isEngineTurn() {
  return activeGameMode !== 'analysis' && chess.turn() !== humanColor
}

function squarePoint(square) {
  const file = square.charCodeAt(0) - 97
  const rank = 8 - Number(square[1])
  const x = boardFlipped ? 7 - file : file
  const y = boardFlipped ? 7 - rank : rank
  return { x: x + 0.5, y: y + 0.5 }
}

function renderArrows() {
  const svg = document.querySelector('#board-arrows')
  const arrowMarkup = arrows.map((arrow) => {
    const from = squarePoint(arrow.from)
    const to = squarePoint(arrow.to)
    const isUserArrow = arrow.kind === 'user'
    const marker = isUserArrow ? 'user-arrowhead' : 'hint-arrowhead'
    const className = isUserArrow ? 'user-arrow' : arrow.kind === 'review' ? 'review-arrow' : 'hint-arrow'
    const dx = Math.abs(to.x - from.x)
    const dy = Math.abs(to.y - from.y)
    const isKnightMove = (dx === 1 && dy === 2) || (dx === 2 && dy === 1)

    if (isKnightMove) {
      const corner = dx === 1 ? { x: from.x, y: to.y } : { x: to.x, y: from.y }
      return `<path class="${className}" d="M${from.x} ${from.y} L${corner.x} ${corner.y} L${to.x} ${to.y}" marker-end="url(#${marker})"></path>`
    }

    return `<line class="${className}" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" marker-end="url(#${marker})"></line>`
  }).join('')
  svg.innerHTML = `
    <defs>
      <marker id="user-arrowhead" markerWidth="0.35" markerHeight="0.35" refX="0.3" refY="0.175" orient="auto" markerUnits="userSpaceOnUse">
        <path d="M0,0 L0.35,0.175 L0,0.35 Z" fill="#f3b84d"></path>
      </marker>
      <marker id="hint-arrowhead" markerWidth="0.35" markerHeight="0.35" refX="0.3" refY="0.175" orient="auto" markerUnits="userSpaceOnUse">
        <path d="M0,0 L0.35,0.175 L0,0.35 Z" fill="#63e0c3"></path>
      </marker>
    </defs>
    ${arrowMarkup}
  `
}

function clearAnnotations() {
  arrows = []
  highlightedSquares.clear()
}

function setCurrentHint(fen, uciMove) {
  latestBestMove = uciMove
  latestBestMoveFen = fen
  document.querySelector('#show-hint').disabled = !uciMove || fen !== chess.fen()
}

function clearSelection() {
  selectedSquare = null
  legalTargets = []
}

function selectSquare(square, premove = false) {
  selectedSquare = square
  legalTargets = premove ? getPremoveMoves(square) : chess.moves({ square, verbose: true })
  renderBoard()
}

function getPremoveMoves(square) {
  const fields = chess.fen().split(' ')
  fields[1] = humanColor
  fields[3] = '-'
  try {
    return new Chess(fields.join(' ')).moves({ square, verbose: true })
  } catch (error) {
    console.error('Gagal menghitung langkah premove:', error)
    return []
  }
}

function queuePremove(from, to, promotion = null) {
  pendingPremove = { from, to, promotion }
  clearSelection()
  renderBoard()
}

function getBestMove(move) {
  return chess.moves({ verbose: true }).find((candidate) =>
    candidate.from === move.from &&
    candidate.to === move.to &&
    (!move.promotion || candidate.promotion === move.promotion)
  )
}

function ensureAudioContext() {
  if (!soundEnabled || !window.AudioContext) return null
  if (!audioContext) audioContext = new window.AudioContext()
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch((error) => console.error('Audio tidak dapat dimulai:', error))
  }
  return audioContext
}

function playMoveSound(move, inCheck) {
  const context = ensureAudioContext()
  if (!context) return
  const now = context.currentTime
  const frequency = inCheck ? 740 : move.isCapture() ? 390 : move.promotion ? 660 : 520
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(frequency, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.075, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + 0.14)
}

function tryMove(from, to) {
  const premove = isEngineTurn()
  const candidates = premove ? legalTargets : chess.moves({ square: from, verbose: true })
  const options = candidates.filter((move) => move.to === to)
  if (!options.length) return false
  const promotionMoves = options.filter((move) => move.promotion)
  if (promotionMoves.length) {
    pendingPromotion = { from, to, premove }
    const dialog = document.querySelector('#promotion-dialog')
    const movingColor = premove ? humanColor : chess.turn()
    dialog.querySelectorAll('[data-promotion]').forEach((button) => {
      button.innerHTML = getPieceMarkup(movingColor, button.dataset.promotion)
    })
    dialog.showModal()
    return true
  }
  if (premove) queuePremove(from, to)
  else makeMove(from, to)
  return true
}

function makeMove(from, to, promotion = 'q') {
  const beforeFen = chess.fen()
  let move
  try {
    move = chess.move({ from, to, promotion })
  } catch {
    return
  }
  if (!move) return

  if (viewedPly !== null) {
    viewedPly = null
    moveViewVersion += 1
    document.querySelector('#return-to-live').hidden = true
  }

  const engineJustMoved = activeGameMode !== 'analysis' && move.color !== humanColor
  const premoveWasQueued = engineJustMoved && pendingPremove
  const premoveToPlay = premoveWasQueued &&
    chess.turn() === humanColor &&
    !chess.isGameOver()
      ? pendingPremove
      : null
  const premoveFailed = Boolean(premoveWasQueued && !premoveToPlay)
  if (premoveWasQueued) pendingPremove = null
  if (premoveFailed) clearAnnotations()

  const record = {
    san: move.san,
    color: move.color,
    from: move.from,
    to: move.to,
    piece: move.piece,
    promotion: move.promotion,
    capture: move.captured
      ? { color: move.color === 'w' ? 'b' : 'w', type: move.captured }
      : null,
    beforeFen,
    afterFen: chess.fen(),
    opening: openingDatabaseReady ? getOpeningForFen(chess.fen()) : null,
    grade: null,
    baseGrade: null,
    advancedGrade: null,
    bestMove: null,
    loss: null,
    analysis: premoveToPlay
      ? 'Premove dijalankan'
      : premoveFailed
        ? 'Premove batal'
        : activeGameMode !== 'analysis'
          ? engineEnabled ? 'Menunggu review' : 'Engine nonaktif'
          : engineEnabled ? 'Menganalisis…' : 'Engine nonaktif',
  }
  playMoveSound(move, chess.isCheck())
  gameRecords.push(record)
  gameVersion += 1
  if (activeGameMode !== 'analysis') discardStaleSearches()
  const version = gameVersion
  latestBestMove = null
  latestBestMoveFen = null
  arrows = arrows.filter((arrow) => arrow.kind !== 'hint')
  document.querySelector('#show-hint').disabled = true
  clearSelection()
  renderAll()
  updateAnalysisInterface()

  if (premoveToPlay) {
    const legalPremove = getBestMove(premoveToPlay)
    if (legalPremove) {
      if (activeGameMode === 'analysis' && engineEnabled && engineReady) analyzeMove(record, version)
      makeMove(premoveToPlay.from, premoveToPlay.to, premoveToPlay.promotion || 'q')
      return
    }
    clearAnnotations()
    record.analysis = 'Premove batal · langkah tidak legal'
    renderAll()
  }

  const engineShouldMove = isEngineTurn() && !chess.isGameOver()
  if (!chess.isGameOver() && engineEnabled && engineReady) {
    if (engineShouldMove) playEngineMove(version)
    if (activeGameMode === 'analysis') analyzeMove(record, version)
  } else if (!chess.isGameOver() && engineShouldMove) {
    document.querySelector('#best-line').textContent = 'Menunggu Stockfish siap untuk membalas…'
  }

  if (chess.isGameOver()) {
    gameReviewRequested = true
    reviewCompletedGame(version)
    updateTerminalStatus()
  }
}

async function analyzeMove(record, version) {
  if (!engineEnabled || !engineReady || !gameRecords.includes(record)) return
  const depth = Number(document.querySelector('#depth-setting').value)
  try {
    const before = await requestSearch(record.beforeFen, depth, version, undefined, true)
    if (!before || !engineEnabled || !gameRecords.includes(record)) return
    const after = await requestSearch(record.afterFen, depth, version, undefined, true)
    if (!after || !engineEnabled || !gameRecords.includes(record)) return

    const loss = Math.max(0, (before.scoreCp ?? 0) + (after.scoreCp ?? 0)) / 100
    record.loss = loss
    record.bestMove = before.bestMove
    record.baseGrade = classifyLoss(loss)
    record.advancedGrade = classifyAdvancedMove(record, before, after, loss)
    updateRecordGrade(record)
    record.analysis = `${loss.toFixed(2)} pion turun`
    renderMoves()
    updateReviewedMoveRecommendation(record)
    if (version === gameVersion && viewedPly === null && chess.fen() === record.afterFen) {
      renderEvaluation(after, chess)
      setCurrentHint(record.afterFen, after.bestMove)
      const bestMove = toSan(record.afterFen, after.bestMove)
      document.querySelector('#best-line').textContent = bestMove
        ? `Pilihan engine: ${bestMove}`
        : 'Belum ada rekomendasi langkah.'
    }
  } catch (error) {
    if (gameRecords.includes(record)) {
      record.analysis = 'Analisis gagal'
      renderMoves()
    }
    console.error('Gagal menganalisis langkah:', error)
  }
}

async function reviewCompletedGame(version) {
  if (!engineEnabled || !engineReady) {
    gameReviewStatus = 'aktifkan engine untuk menilai seluruh partai'
    renderMoves()
    renderGameReview()
    return
  }

  const records = [...gameRecords]
  const depth = Number(document.querySelector('#depth-setting').value)
  gameReviewStatus = `menilai 0/${records.length}`
  renderMoves()
  renderGameReview()

  try {
    let before = await requestSearch(records[0].beforeFen, depth, version)
    if (!before) {
      if (version === gameVersion) {
        gameReviewStatus = 'review terhenti'
        renderMoves()
        renderGameReview()
      }
      return
    }

    for (let index = 0; index < records.length; index += 1) {
      if (version !== gameVersion) return
      const record = records[index]
      const after = await requestSearch(record.afterFen, depth, version)
      if (!after) {
        if (version === gameVersion) {
          gameReviewStatus = 'review terhenti'
          renderMoves()
          renderGameReview()
        }
        return
      }

      record.loss = Math.max(0, (before.scoreCp ?? 0) + (after.scoreCp ?? 0)) / 100
      record.bestMove = before.bestMove
      record.baseGrade = classifyLoss(record.loss)
      record.advancedGrade = classifyAdvancedMove(record, before, after, record.loss)
      updateRecordGrade(record)
      record.analysis = `${record.loss.toFixed(2)} pion turun`
      updateReviewedMoveRecommendation(record)
      before = after
      gameReviewStatus = `menilai ${index + 1}/${records.length}`
      renderMoves()
      renderGameReview()
    }

    if (version === gameVersion) {
      gameReviewStatus = 'review selesai'
      try {
        updateSavedGameAnalysis()
      } catch (error) {
        gameReviewStatus = 'review selesai · analisis gagal disimpan'
        console.error('Gagal menyimpan hasil evaluasi partai:', error)
      }
      renderMoves()
      renderGameReview()
    }
  } catch (error) {
    if (version === gameVersion) {
      gameReviewStatus = 'review gagal'
      renderMoves()
      renderGameReview()
    }
    console.error('Gagal menilai seluruh partai:', error)
  }
}

function renderGameReview() {
  document.querySelector('#game-review-result').textContent = `${resultTitle.textContent} · ${resultMessage.textContent}`
  document.querySelector('#game-review-meta').textContent = `${openingName.textContent} · ${gameRecords.length} langkah`
  const progress = gameReviewStatus || 'Penilaian belum dimulai.'
  document.querySelector('#game-review-progress').textContent = `${progress[0].toUpperCase()}${progress.slice(1)}`

  const gradeStats = [
    { color: 'w', name: 'Putih' },
    { color: 'b', name: 'Hitam' },
  ].map((side) => {
    const sideRecords = gameRecords.filter((record) => record.color === side.color)
    const gradedCount = sideRecords.filter((record) => record.grade).length
    const stats = Object.values(labels)
      .filter((label) => !label.optional || advancedGradesEnabled)
      .map((label) => {
        const count = sideRecords.filter((record) => record.grade === label).length
        return `<div class="review-stat ${label.className}">
          <span class="review-stat-icon" aria-hidden="true">${label.icon}</span>
          <span class="review-stat-name">${label.text}</span>
          <strong>${count}</strong>
        </div>`
      })
    return `<section class="review-side-summary" aria-label="Penilaian ${side.name}">
      <h3>${side.name}<span>${gradedCount} langkah dinilai</span></h3>
      <div class="review-side-stats">${stats.join('')}</div>
    </section>`
  })
  document.querySelector('#game-review-summary').innerHTML = gradeStats.join('')

  const moveRows = []
  for (let index = 0; index < gameRecords.length; index += 2) {
    const white = gameRecords[index]
    const black = gameRecords[index + 1]
    moveRows.push(`
      <div class="review-move-row">
        <span class="review-move-number">${Math.floor(index / 2) + 1}.</span>
        ${renderReviewMove(white)}
        ${black ? renderReviewMove(black) : '<span class="review-move-empty">—</span>'}
      </div>
    `)
  }
  document.querySelector('#game-review-moves').innerHTML = moveRows.join('')
}

function renderReviewMove(record) {
  const openingBadge = renderOpeningBadge(record.opening)
  const grade = record.grade
    ? `<span class="review-grade ${record.grade.className}" title="${record.grade.text}: ${record.grade.explanation}">
        <span aria-hidden="true">${record.grade.icon}</span><span>${record.grade.text}</span>
      </span>`
    : '<span class="review-grade review-grade-pending">Menunggu penilaian</span>'
  return `<div class="review-move-item"><span class="review-move-notation"><strong>${record.san}</strong>${openingBadge}</span>${grade}</div>`
}

function classifyLoss(loss) {
  if (loss <= 0.1) return labels.best
  if (loss <= 0.3) return labels.excellent
  if (loss <= 0.7) return labels.good
  if (loss <= 1.2) return labels.inaccuracy
  if (loss <= 2.5) return labels.mistake
  return labels.blunder
}

function classifyAdvancedMove(record, before, after, loss) {
  const playedMove = `${record.from}${record.to}${record.promotion || ''}`
  if (before.bestMove !== playedMove || loss > 0.1) return null

  const positionBefore = new Chess(record.beforeFen)
  const positionAfter = new Chess(record.afterFen)
  if (!record.capture) {
    const reply = after.bestMove
    if (reply && reply !== '(none)' && reply !== '0000') {
      try {
        const responsePosition = new Chess(record.afterFen)
        const replyMove = responsePosition.move({
          from: reply.slice(0, 2),
          to: reply.slice(2, 4),
          promotion: reply[4] || 'q',
        })
        const sacrificedPiece = positionAfter.get(record.to)
        const sacrificeRemainsSound = after.mate !== null
          ? after.mate < 0
          : (after.scoreCp ?? 0) <= 30
        if (
          replyMove?.to === record.to &&
          replyMove.captured &&
          sacrificedPiece?.color === record.color &&
          pieceValues[sacrificedPiece.type] >= 3 &&
          sacrificeRemainsSound
        ) {
          return labels.brilliant
        }
      } catch (error) {
        console.error('Gagal memeriksa kandidat pengorbanan:', error)
      }
    }
  }

  return positionBefore.isCheck() &&
    positionBefore.moves().length > 1 &&
    positionAfter.isCheck()
    ? labels.great
    : null
}

function updateRecordGrade(record) {
  record.grade = advancedGradesEnabled && record.advancedGrade
    ? record.advancedGrade
    : record.baseGrade
}

function getMoveRecommendation(record) {
  if (!record || record.loss === null || record.loss <= 0.1 || !record.bestMove) return null

  const playedMove = `${record.from}${record.to}${record.promotion || ''}`
  if (record.bestMove === playedMove) return null

  const san = toSan(record.beforeFen, record.bestMove)
  if (!san) return null
  return {
    from: record.bestMove.slice(0, 2),
    to: record.bestMove.slice(2, 4),
    san,
  }
}

function updateReviewedMoveRecommendation(record) {
  if (viewedPly === null || viewedPly === 0 || gameRecords[viewedPly - 1] !== record) return

  arrows = arrows.filter((arrow) => arrow.kind !== 'review')
  const recommendation = getMoveRecommendation(record)
  if (recommendation) {
    arrows.push({ from: recommendation.from, to: recommendation.to, kind: 'review' })
    document.querySelector('#best-line').textContent = `Saran sebelum langkah ini: ${recommendation.san}`
  }
  renderBoard()
}

function analyzeCurrentPosition(version = gameVersion) {
  if (!engineEnabled || !engineReady || chess.isGameOver() || activeGameMode !== 'analysis') return
  const fen = chess.fen()
  const depth = Number(document.querySelector('#depth-setting').value)
  document.querySelector('#best-line').textContent = 'Stockfish sedang menganalisis posisi…'
  requestSearch(fen, depth, version).then((result) => {
    if (!result || version !== gameVersion || fen !== chess.fen() || !engineEnabled || viewedPly !== null) return
    renderEvaluation(result, chess)
    setCurrentHint(fen, result.bestMove)
    const bestMove = toSan(fen, result.bestMove)
    document.querySelector('#best-line').textContent = bestMove
      ? `Pilihan engine: ${bestMove}`
      : 'Belum ada rekomendasi langkah.'
  }).catch((error) => {
    document.querySelector('#best-line').textContent = 'Analisis gagal. Coba muat ulang halaman.'
    console.error('Gagal menganalisis posisi:', error)
  })
}

function toSan(fen, uciMove) {
  if (!uciMove || uciMove === '(none)' || uciMove === '0000') return ''
  try {
    const position = new Chess(fen)
    const move = position.move({
      from: uciMove.slice(0, 2),
      to: uciMove.slice(2, 4),
      promotion: uciMove[4] || 'q',
    })
    return move ? `${move.san} (${uciMove.slice(0, 2)}–${uciMove.slice(2, 4)})` : ''
  } catch {
    return ''
  }
}

function renderEvaluation(result, position = chess) {
  const whiteToMove = position.turn() === 'w'
  let whiteScore
  let scoreLabel
  if (result.mate !== null && result.mate !== undefined) {
    const mateForWhite = whiteToMove ? result.mate : -result.mate
    scoreLabel = `${mateForWhite > 0 ? '+' : ''}M${Math.abs(mateForWhite)}`
    whiteScore = mateForWhite > 0 ? 1000 : -1000
  } else {
    whiteScore = (result.scoreCp || 0) * (whiteToMove ? 1 : -1)
    const pawns = whiteScore / 100
    scoreLabel = `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`
  }
  document.querySelector('#eval-score').textContent = scoreLabel
  document.querySelector('#evaluation').textContent = scoreLabel
  document.querySelector('#eval-perspective').textContent = 'untuk putih'
  const fill = Math.max(8, Math.min(92, 50 + whiteScore / 40))
  document.querySelector('#eval-meter-fill').style.width = `${fill}%`
}

function readGameHistory() {
  const saved = localStorage.getItem(gameHistoryStorageKey)
  if (!saved) return []

  const games = JSON.parse(saved)
  if (!Array.isArray(games) || games.some((game) =>
    !game ||
    typeof game.id !== 'string' ||
    typeof game.pgn !== 'string' ||
    !Array.isArray(game.moves)
  )) {
    throw new Error('Format riwayat partai tidak valid.')
  }
  return games
}

function writeGameHistory(games) {
  localStorage.setItem(gameHistoryStorageKey, JSON.stringify(games))
}

function getSavedGrade(key) {
  return Object.prototype.hasOwnProperty.call(labels, key) ? labels[key] : null
}

function getGradeKey(grade) {
  return Object.keys(labels).find((key) => labels[key] === grade) || null
}

function getCompletedGameResult() {
  if (chess.isCheckmate()) {
    const winnerColor = chess.turn() === 'w' ? 'b' : 'w'
    return {
      result: winnerColor === 'w' ? '1-0' : '0-1',
      reason: 'Skakmat',
    }
  }

  return {
    result: '1/2-1/2',
    reason: chess.isStalemate() ? 'Stalemate' : 'Remis',
  }
}

function serializeCurrentGame(id = currentGameHistoryId) {
  const { result, reason } = getCompletedGameResult()
  return {
    id: id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    savedAt: new Date().toISOString(),
    humanColor,
    opponentLevel: Number(document.querySelector('#opponent-level-setting').value),
    result,
    reason,
    pgn: chess.pgn(),
    opening: openingName.textContent,
    reviewDepth: Number(document.querySelector('#depth-setting').value),
    reviewSkill: Number(document.querySelector('#skill-setting').value),
    analysisComplete: gameReviewStatus === 'review selesai',
    moves: gameRecords.map((record) => ({
      san: record.san,
      baseGrade: getGradeKey(record.baseGrade),
      advancedGrade: getGradeKey(record.advancedGrade),
      bestMove: record.bestMove,
      loss: record.loss,
    })),
  }
}

function saveCurrentGameToHistory() {
  const games = readGameHistory()
  const game = serializeCurrentGame()
  const existingIndex = games.findIndex((savedGame) => savedGame.id === game.id)
  if (existingIndex >= 0) games.splice(existingIndex, 1)
  games.unshift(game)
  writeGameHistory(games)
  currentGameHistoryId = game.id
  renderGameHistory()
}

function updateSavedGameAnalysis() {
  if (!currentGameHistoryId) return
  const games = readGameHistory()
  const gameIndex = games.findIndex((savedGame) => savedGame.id === currentGameHistoryId)
  if (gameIndex < 0) return
  games[gameIndex] = {
    ...serializeCurrentGame(currentGameHistoryId),
    savedAt: games[gameIndex].savedAt,
  }
  writeGameHistory(games)
  renderGameHistory()
}

function getGameOutcomeLabel(game) {
  if (game.result === '1/2-1/2') return 'Remis'
  const humanWon = (game.result === '1-0') === (game.humanColor === 'w')
  return humanWon ? 'Kamu menang' : 'Kamu kalah'
}

function renderGameHistory() {
  const list = document.querySelector('#game-history-list')
  const status = document.querySelector('#game-history-status')
  const clearButton = document.querySelector('#clear-game-history')
  list.replaceChildren()

  try {
    const games = readGameHistory()
    clearButton.disabled = games.length === 0
    status.textContent = games.length ? `${games.length} partai tersimpan` : 'Riwayat tersimpan hanya di perangkat ini.'
    if (!games.length) {
      const empty = document.createElement('p')
      empty.className = 'history-empty'
      empty.textContent = 'Belum ada partai tersimpan.'
      list.appendChild(empty)
      return
    }

    games.forEach((game) => {
      const item = document.createElement('article')
      item.className = 'history-item'

      const details = document.createElement('div')
      details.className = 'history-item-details'
      const title = document.createElement('strong')
      title.textContent = `${getGameOutcomeLabel(game)} · Level ${game.opponentLevel}`
      const subtitle = document.createElement('span')
      const date = new Date(game.savedAt)
      subtitle.textContent = `${Number.isNaN(date.getTime()) ? 'Tanggal tidak tersedia' : date.toLocaleString('id-ID')} · ${game.reason} · ${game.moves.length} langkah`
      details.append(title, subtitle)

      const actions = document.createElement('div')
      actions.className = 'history-item-actions'
      const reviewButton = document.createElement('button')
      reviewButton.className = 'button result-board'
      reviewButton.type = 'button'
      reviewButton.dataset.historyAction = 'review'
      reviewButton.dataset.historyId = game.id
      reviewButton.textContent = 'Tinjau'
      const deleteButton = document.createElement('button')
      deleteButton.className = 'button history-delete'
      deleteButton.type = 'button'
      deleteButton.dataset.historyAction = 'delete'
      deleteButton.dataset.historyId = game.id
      deleteButton.textContent = 'Hapus'
      actions.append(reviewButton, deleteButton)

      item.append(details, actions)
      list.appendChild(item)
    })
  } catch (error) {
    clearButton.disabled = true
    status.textContent = 'Riwayat gagal dibaca dari penyimpanan lokal.'
    console.error('Gagal membaca riwayat partai:', error)
  }
}

function restoreSavedGame(game) {
  const loadedGame = new Chess()
  loadedGame.loadPgn(game.pgn)
  const savedHistory = loadedGame.history({ verbose: true })
  const replay = new Chess()
  const savedMoves = game.moves
  const restoredMoves = savedHistory.map((move, index) => {
    const beforeFen = replay.fen()
    const replayedMove = replay.move(move.san)
    const savedMove = savedMoves[index] || {}
    return {
      san: replayedMove.san,
      color: replayedMove.color,
      from: replayedMove.from,
      to: replayedMove.to,
      piece: replayedMove.piece,
      promotion: replayedMove.promotion,
      capture: replayedMove.captured
        ? { color: replayedMove.color === 'w' ? 'b' : 'w', type: replayedMove.captured }
        : null,
      beforeFen,
      afterFen: replay.fen(),
      opening: openingDatabaseReady ? getOpeningForFen(replay.fen()) : null,
      grade: null,
      baseGrade: getSavedGrade(savedMove.baseGrade),
      advancedGrade: getSavedGrade(savedMove.advancedGrade),
      bestMove: savedMove.bestMove || null,
      loss: Number.isFinite(savedMove.loss) ? savedMove.loss : null,
      analysis: Number.isFinite(savedMove.loss)
        ? `${savedMove.loss.toFixed(2)} pion turun`
        : 'Analisis belum tersimpan',
    }
  })

  restoredMoves.forEach(updateRecordGrade)
  chess.loadPgn(game.pgn)
  gameRecords.splice(0, gameRecords.length, ...restoredMoves)
  humanColor = game.humanColor === 'b' ? 'b' : 'w'
  activeGameMode = humanColor === 'w' ? 'white' : 'black'
  boardFlipped = humanColor === 'b'
  viewedPly = null
  currentGameHistoryId = game.id
  gameReviewRequested = !game.analysisComplete
  gameSaveChoiceMade = true
  gameReviewStatus = game.analysisComplete ? 'review selesai' : 'analisis belum lengkap'
  resultTitle.textContent = game.result === '1/2-1/2' ? 'Remis' : 'Partai selesai'
  resultMessage.textContent = `${getGameOutcomeLabel(game)} · ${game.reason}`
  document.querySelector('.you-tag').textContent = humanColor === 'w' ? 'PUTIH' : 'HITAM'
  document.querySelector('#engine-side').textContent = `ENGINE · ${humanColor === 'w' ? 'HITAM' : 'PUTIH'}`
  document.querySelector('#mode-hint').textContent = `Partai tersimpan · Level ${game.opponentLevel}.`
  document.querySelector('#return-to-live').hidden = true
  document.querySelector('#best-line').textContent = 'Partai tersimpan · pilih langkah untuk melihat evaluasi dan saran.'
  document.querySelector('#evaluation').textContent = '—'
  document.querySelector('#eval-score').textContent = '—'
  document.querySelector('#show-hint').disabled = true
  pendingPremove = null
  arrows = []
  highlightedSquares.clear()
  latestBestMove = null
  latestBestMoveFen = null
  gameVersion += 1
  moveViewVersion += 1
  discardStaleSearches()
  clearSelection()
  renderAll()
  updateAnalysisInterface()
  renderGameReview()
}

function beginGameReview() {
  gameReviewRequested = true
  renderGameReview()
  if (!gameReviewDialog.open) gameReviewDialog.showModal()
  const reviewRunning = gameReviewStatus.startsWith('menilai ')
  const reviewFinished = gameReviewStatus.startsWith('review selesai')
  if (!reviewRunning && !reviewFinished) reviewCompletedGame(gameVersion)
}

function updateTerminalStatus() {
  if (chess.isCheckmate()) {
    const winnerColor = chess.turn() === 'w' ? 'b' : 'w'
    const winnerSide = winnerColor === 'w' ? 'Putih' : 'Hitam'
    const winner = activeGameMode === 'analysis'
      ? `${winnerSide} menang`
      : winnerColor === humanColor ? 'Kamu menang!' : 'Stockfish menang'
    document.querySelector('#best-line').textContent = `Skakmat. ${winnerSide} menang.`
    resultTitle.textContent = 'Skakmat!'
    resultMessage.textContent = winner
    resultKingImage.innerHTML = getPieceMarkup(winnerColor, 'k')
    resultKingImage.hidden = false
    resultDrawMark.hidden = true
    renderGameReview()
    if (!resultDialog.open) resultDialog.showModal()
  } else if (chess.isDraw()) {
    const isStalemate = chess.isStalemate()
    document.querySelector('#best-line').textContent = isStalemate
      ? 'Stalemate — tidak ada langkah legal.'
      : 'Permainan remis.'
    resultTitle.textContent = isStalemate ? 'Stalemate!' : 'Remis!'
    resultMessage.textContent = isStalemate
      ? 'Tidak ada langkah legal, tetapi raja tidak sedang skak.'
      : 'Permainan berakhir seri.'
    resultKingImage.hidden = true
    resultDrawMark.hidden = false
    renderGameReview()
    if (!resultDialog.open) resultDialog.showModal()
  }

  if (
    activeGameMode !== 'analysis' &&
    !currentGameHistoryId &&
    !gameSaveChoiceMade &&
    !historyChoiceDialog.open
  ) {
    document.querySelector('#history-choice-status').textContent = ''
    historyChoiceDialog.showModal()
  }
}

function updateAnalysisInterface() {
  const isPlaying = activeGameMode !== 'analysis' && !chess.isGameOver()
  document.querySelector('.workspace').classList.toggle('is-playing-game', isPlaying)
  document.querySelector('#engine-panel-title').textContent = isPlaying ? 'Lawan Stockfish' : 'Analisis engine'
  document.querySelector('#engine-panel-description').textContent = isPlaying
    ? 'Analisis tersedia setelah permainan selesai.'
    : 'Didukung Stockfish · berjalan di perangkatmu'
  document.querySelector('#engine-toggle-label').setAttribute(
    'aria-label',
    isPlaying ? 'Aktifkan Stockfish untuk bermain' : 'Aktifkan analisis Stockfish',
  )
}

function setupEngine() {
  if (engineWorker || !engineEnabled) return
  engineStatus.textContent = 'Memuat engine…'
  try {
    engineWorker = new Worker('/engine/stockfish-19-lite-single.js')
  } catch (error) {
    engineEnabled = false
    document.querySelector('#engine-toggle').checked = false
    engineStatus.textContent = 'Engine tidak dapat dimulai'
    document.querySelector('#best-line').textContent = 'Peramban tidak mendukung Web Worker.'
    console.error('Stockfish gagal dimulai:', error)
    return
  }

  engineWorker.onmessage = ({ data }) => {
    const line = String(data).trim()
    if (line === 'uciok') {
      engineWorker.postMessage('isready')
      return
    }
    if (line === 'readyok') {
      engineReady = true
      engineStatus.textContent = 'Engine siap'
      pumpSearchQueue()
      if (viewedPly !== null) showMovePosition(viewedPly)
      else if (chess.isGameOver() && gameReviewRequested) reviewCompletedGame(gameVersion)
      else if (chess.isGameOver()) updateTerminalStatus()
      else if (isEngineTurn()) playEngineMove(gameVersion)
      else analyzeCurrentPosition()
      return
    }

    if (activeJob && line.startsWith('info ')) {
      const cpMatch = line.match(/\bscore cp (-?\d+)/)
      const mateMatch = line.match(/\bscore mate (-?\d+)/)
      if (cpMatch) {
        activeJob.scoreCp = Number(cpMatch[1])
        activeJob.mate = null
      } else if (mateMatch) {
        activeJob.mate = Number(mateMatch[1])
        activeJob.scoreCp = activeJob.mate > 0 ? 10000 - activeJob.mate : -10000 - activeJob.mate
      }
      return
    }

    if (activeJob && line.startsWith('bestmove ')) {
      const job = activeJob
      activeJob = null
      job.resolve({
        bestMove: line.split(/\s+/)[1],
        scoreCp: job.scoreCp ?? 0,
        mate: job.mate,
      })
      pumpSearchQueue()
    }
  }

  engineWorker.onerror = (error) => {
    engineReady = false
    engineEnabled = false
    document.querySelector('#engine-toggle').checked = false
    engineStatus.textContent = 'Engine gagal dimuat'
    document.querySelector('#best-line').textContent = 'Tidak dapat memuat Stockfish. Pastikan server lokal berjalan.'
    engineWorker.terminate()
    engineWorker = null
    if (activeJob) {
      activeJob.resolve(null)
      activeJob = null
    }
    searchQueue.forEach((job) => job.resolve(null))
    searchQueue = []
    console.error('Kesalahan Stockfish Worker:', error)
  }

  engineWorker.postMessage('uci')
}

function requestSearch(
  fen,
  depth,
  version,
  skillLevel = Number(document.querySelector('#skill-setting').value),
  allowStale = false,
) {
  return new Promise((resolve) => {
    if (!engineEnabled) {
      resolve(null)
      return
    }
    const job = { fen, depth, version, skillLevel, allowStale, resolve, scoreCp: null, mate: null }
    if (allowStale) {
      searchQueue.push(job)
    } else {
      const firstStaleJob = searchQueue.findIndex((queuedJob) => queuedJob.allowStale)
      if (firstStaleJob === -1) searchQueue.push(job)
      else searchQueue.splice(firstStaleJob, 0, job)
    }
    pumpSearchQueue()
  })
}

function discardStaleSearches() {
  const currentJobs = []
  for (const job of searchQueue) {
    if (job.version === gameVersion) currentJobs.push(job)
    else job.resolve(null)
  }
  searchQueue = currentJobs
  if (activeJob && activeJob.version !== gameVersion && engineWorker) {
    engineWorker.postMessage('stop')
  }
}

function pumpSearchQueue() {
  if (!engineEnabled || !engineReady || activeJob || !searchQueue.length) {
    if (engineEnabled && engineReady && !activeJob && !searchQueue.length) engineStatus.textContent = 'Engine siap'
    return
  }
  const job = searchQueue.shift()
  if (!job.allowStale && job.version !== gameVersion) {
    job.resolve(null)
    pumpSearchQueue()
    return
  }
  activeJob = job
  engineStatus.textContent = 'Menganalisis…'
  engineWorker.postMessage(`setoption name Skill Level value ${job.skillLevel}`)
  engineWorker.postMessage(`position fen ${job.fen}`)
  engineWorker.postMessage(`go depth ${job.depth}`)
}

function playEngineMove(version) {
  if (!engineEnabled || !engineReady || version !== gameVersion || !isEngineTurn()) {
    if (engineEnabled && !engineReady) {
      document.querySelector('#best-line').textContent = 'Menunggu Stockfish siap untuk membalas…'
    }
    return
  }
  const fen = chess.fen()
  const opponentLevel = Number(document.querySelector('#opponent-level-setting').value)
  requestSearch(
    fen,
    Math.min(8, Math.max(4, Math.ceil(opponentLevel / 3) + 3)),
    version,
    opponentLevel,
  ).then((result) => {
    if (!result || version !== gameVersion || fen !== chess.fen() || !isEngineTurn()) return
    const uci = result.bestMove
    if (!uci || uci === '(none)' || uci === '0000') return
    makeMove(uci.slice(0, 2), uci.slice(2, 4), uci[4] || 'q')
  }).catch((error) => {
    document.querySelector('#best-line').textContent = 'Stockfish gagal menentukan langkah.'
    console.error('Stockfish gagal membalas:', error)
  })
}

function startNewGame() {
  if (resultDialog.open) resultDialog.close()
  if (gameReviewDialog.open) gameReviewDialog.close()
  if (historyChoiceDialog.open) historyChoiceDialog.close()
  chess.reset()
  gameRecords.length = 0
  viewedPly = null
  moveViewVersion += 1
  document.querySelector('#return-to-live').hidden = true
  gameReviewStatus = ''
  gameReviewRequested = false
  gameSaveChoiceMade = false
  currentGameHistoryId = null
  pendingPremove = null
  arrows = []
  highlightedSquares.clear()
  activeGameMode = selectedGameMode
  humanColor = activeGameMode === 'black' ? 'b' : 'w'
  if (activeGameMode === 'random') humanColor = Math.random() < 0.5 ? 'w' : 'b'
  boardFlipped = activeGameMode !== 'analysis' && humanColor === 'b'
  gameVersion += 1
  discardStaleSearches()
  clearSelection()
  const humanSide = humanColor === 'w' ? 'putih' : 'hitam'
  const engineSide = humanColor === 'w' ? 'hitam' : 'putih'
  latestBestMove = null
  latestBestMoveFen = null
  document.querySelector('#show-hint').disabled = true
  document.querySelector('.you-tag').textContent = humanSide.toUpperCase()
  document.querySelector('#engine-side').textContent = activeGameMode === 'analysis'
    ? 'ENGINE'
    : `ENGINE · ${engineSide.toUpperCase()}`
  document.querySelector('#mode-hint').textContent = activeGameMode === 'analysis'
    ? 'Mode analisis bebas · kamu bisa mencoba langkah kedua sisi.'
    : activeGameMode === 'random'
      ? `Warna acak: kamu ${humanSide}, Stockfish ${engineSide} · Level ${document.querySelector('#opponent-level-setting').value}.`
      : `Kamu ${humanSide}, Stockfish ${engineSide} · Level ${document.querySelector('#opponent-level-setting').value}.`
  document.querySelector('#opponent-level-setting').disabled = activeGameMode === 'analysis'
  document.querySelector('#best-line').textContent = activeGameMode !== 'analysis'
    ? 'Analisis tersedia setelah permainan selesai.'
    : engineReady ? 'Menganalisis posisi awal…' : 'Menyiapkan Stockfish…'
  document.querySelector('#evaluation').textContent = '—'
  document.querySelector('#eval-score').textContent = engineReady ? '…' : 'Memuat…'
  renderAll()
  updateAnalysisInterface()
  if (isEngineTurn()) {
    if (engineEnabled && engineReady) playEngineMove(gameVersion)
    else document.querySelector('#best-line').textContent = 'Aktifkan engine untuk memulai langkah Stockfish.'
  } else if (engineEnabled && engineReady) {
    analyzeCurrentPosition()
  } else {
    document.querySelector('#best-line').textContent = activeGameMode === 'analysis'
      ? 'Aktifkan engine untuk melihat rekomendasi.'
      : 'Analisis tersedia setelah permainan selesai.'
  }
}

function undoMove() {
  if (!gameRecords.length) return
  viewedPly = null
  moveViewVersion += 1
  document.querySelector('#return-to-live').hidden = true
  pendingPremove = null
  gameReviewStatus = ''
  const lastMoveWasEngine = activeGameMode !== 'analysis' && gameRecords[gameRecords.length - 1].color !== humanColor
  const undoOne = () => {
    chess.undo()
    gameRecords.pop()
  }
  undoOne()
  if (lastMoveWasEngine && gameRecords.length && gameRecords[gameRecords.length - 1].color === humanColor) undoOne()
  arrows = arrows.filter((arrow) => arrow.kind !== 'hint')
  gameVersion += 1
  discardStaleSearches()
  clearSelection()
  renderAll()
  updateAnalysisInterface()
  if (isEngineTurn() && engineEnabled && engineReady) playEngineMove(gameVersion)
  else if (engineEnabled && engineReady) analyzeCurrentPosition()
  else document.querySelector('#best-line').textContent = 'Aktifkan engine untuk melihat rekomendasi.'
}

function moveDragGhost(event) {
  if (!pieceDrag || event.pointerId !== pieceDrag.pointerId) return
  const distance = Math.hypot(event.clientX - pieceDrag.startX, event.clientY - pieceDrag.startY)
  if (!pieceDrag.moved && distance < 7) return

  if (!pieceDrag.moved) {
    pieceDrag.moved = true
    selectSquare(pieceDrag.from, pieceDrag.premove)
    const piece = chess.get(pieceDrag.from)
    dragGhost = createPieceElement(piece.color, piece.type, 'drag-ghost')
    document.body.appendChild(dragGhost)
  }
  dragGhost.style.left = `${event.clientX}px`
  dragGhost.style.top = `${event.clientY}px`
}

function finishPieceDrag(event) {
  if (!pieceDrag || event.pointerId !== pieceDrag.pointerId) return
  const drag = pieceDrag
  pieceDrag = null
  if (dragGhost) {
    dragGhost.remove()
    dragGhost = null
  }
  if (!drag.moved) return

  suppressClickAfterDrag = true
  window.setTimeout(() => {
    suppressClickAfterDrag = false
  }, 0)
  const destination = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-square]')
  if (destination && board.contains(destination) && tryMove(drag.from, destination.dataset.square)) return
  clearSelection()
  renderBoard()
}

function cancelPieceDrag(event) {
  if (!pieceDrag || event.pointerId !== pieceDrag.pointerId) return
  const wasMoved = pieceDrag.moved
  pieceDrag = null
  if (dragGhost) {
    dragGhost.remove()
    dragGhost = null
  }
  if (wasMoved) {
    clearSelection()
    renderBoard()
  }
}

board.addEventListener('pointerdown', (event) => {
  if (viewedPly !== null || event.button !== 0 || !event.isPrimary || chess.isGameOver()) return
  const squareButton = event.target.closest('[data-square]')
  if (!squareButton) return
  const from = squareButton.dataset.square
  const piece = chess.get(from)
  const premove = isEngineTurn()
  if (!piece || (premove ? piece.color !== humanColor : piece.color !== chess.turn())) return
  pieceDrag = {
    pointerId: event.pointerId,
    from,
    premove,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
  }
})

window.addEventListener('pointermove', moveDragGhost)
window.addEventListener('pointerup', finishPieceDrag)
window.addEventListener('pointercancel', cancelPieceDrag)

board.addEventListener('click', (event) => {
  if (suppressClickAfterDrag) {
    suppressClickAfterDrag = false
    return
  }
  const button = event.target.closest('[data-square]')
  if (!button || viewedPly !== null || event.button !== 0 || chess.isGameOver()) return
  ensureAudioContext()
  const square = button.dataset.square
  const piece = chess.get(square)

  if (isEngineTurn()) {
    if (pendingPremove && pendingPremove.from === square) {
      pendingPremove = null
      clearSelection()
      renderBoard()
      return
    }
    if (selectedSquare && tryMove(selectedSquare, square)) return
    if (piece && piece.color === humanColor) {
      pendingPremove = null
      selectSquare(square, true)
      return
    }
    clearSelection()
    renderBoard()
    return
  }

  if (selectedSquare && tryMove(selectedSquare, square)) return
  if (piece && piece.color === chess.turn()) {
    selectSquare(square)
    return
  }
  clearSelection()
  renderBoard()
})

document.querySelector('#promotion-dialog').addEventListener('click', (event) => {
  const button = event.target.closest('[data-promotion]')
  if (!button || !pendingPromotion) return
  const { from, to, premove } = pendingPromotion
  pendingPromotion = null
  document.querySelector('#promotion-dialog').close()
  if (premove && isEngineTurn()) queuePremove(from, to, button.dataset.promotion)
  else makeMove(from, to, button.dataset.promotion)
})

document.querySelector('#result-new-game').addEventListener('click', () => {
  resultDialog.close()
  startNewGame()
})

document.querySelector('#result-review').addEventListener('click', () => {
  resultDialog.close()
  if (activeGameMode === 'analysis' || currentGameHistoryId || gameSaveChoiceMade) {
    beginGameReview()
    return
  }
  document.querySelector('#history-choice-status').textContent = ''
  historyChoiceDialog.showModal()
})

document.querySelector('#save-game-history').addEventListener('click', () => {
  try {
    saveCurrentGameToHistory()
    gameSaveChoiceMade = true
    historyChoiceDialog.close()
  } catch (error) {
    document.querySelector('#history-choice-status').textContent = 'Partai gagal disimpan, tetapi penilaian tetap berjalan. Kamu tetap bisa membuka tinjauan tanpa menyimpan.'
    console.error('Gagal menyimpan partai:', error)
  }
})

document.querySelector('#skip-game-history').addEventListener('click', () => {
  currentGameHistoryId = null
  gameSaveChoiceMade = true
  historyChoiceDialog.close()
})

document.querySelector('#cancel-review').addEventListener('click', () => {
  historyChoiceDialog.close()
})

document.querySelector('#result-board').addEventListener('click', () => {
  resultDialog.close()
  showMovePosition(0)
})

document.querySelector('#close-game-review').addEventListener('click', () => {
  gameReviewDialog.close()
})

document.querySelector('#open-game-history').addEventListener('click', () => {
  renderGameHistory()
  gameHistoryDialog.showModal()
})

document.querySelector('#close-game-history').addEventListener('click', () => {
  gameHistoryDialog.close()
})

document.querySelector('#game-history-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-history-action]')
  if (!button) return

  const { historyAction, historyId } = button.dataset
  try {
    const games = readGameHistory()
    const game = games.find((savedGame) => savedGame.id === historyId)
    if (!game) {
      renderGameHistory()
      document.querySelector('#game-history-status').textContent = 'Partai ini sudah tidak ditemukan.'
      return
    }

    if (historyAction === 'delete') {
      if (!window.confirm('Hapus partai ini dari riwayat?')) return
      writeGameHistory(games.filter((savedGame) => savedGame.id !== historyId))
      if (currentGameHistoryId === historyId) currentGameHistoryId = null
      renderGameHistory()
      return
    }

    if (historyAction !== 'review') return
    if (gameRecords.length && !chess.isGameOver() &&
      !window.confirm('Membuka partai tersimpan akan mengganti permainan yang sedang berjalan. Lanjutkan?')) return

    restoreSavedGame(game)
    gameHistoryDialog.close()
    gameReviewDialog.showModal()
    if (gameReviewRequested && engineEnabled && engineReady) reviewCompletedGame(gameVersion)
  } catch (error) {
    document.querySelector('#game-history-status').textContent = 'Partai gagal dibuka atau riwayat gagal diperbarui.'
    console.error('Gagal memproses riwayat partai:', error)
  }
})

document.querySelector('#clear-game-history').addEventListener('click', () => {
  if (!window.confirm('Hapus semua partai tersimpan? Tindakan ini tidak bisa dibatalkan.')) return
  try {
    writeGameHistory([])
    currentGameHistoryId = null
    renderGameHistory()
  } catch (error) {
    document.querySelector('#game-history-status').textContent = 'Riwayat gagal dihapus.'
    console.error('Gagal menghapus riwayat partai:', error)
  }
})

document.querySelector('#review-position').addEventListener('click', () => {
  renderGameReview()
  gameReviewDialog.showModal()
})

document.querySelector('#review-board').addEventListener('click', () => {
  gameReviewDialog.close()
  showMovePosition(0)
})

document.querySelector('#review-new-game').addEventListener('click', () => {
  gameReviewDialog.close()
  startNewGame()
})

resultDialog.addEventListener('click', (event) => {
  if (event.target === resultDialog) resultDialog.close()
})

board.addEventListener('contextmenu', (event) => {
  if (event.target.closest('[data-square]')) event.preventDefault()
})

board.addEventListener('mousedown', (event) => {
  if (event.button !== 2) return
  const square = event.target.closest('[data-square]')
  if (!square) return
  event.preventDefault()
  annotationStart = square.dataset.square
})

window.addEventListener('mouseup', (event) => {
  if (event.button !== 2 || !annotationStart) return
  const from = annotationStart
  annotationStart = null
  const destination = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-square]')
  if (!destination || !board.contains(destination)) return
  const to = destination.dataset.square

  if (from === to) {
    if (highlightedSquares.has(from)) highlightedSquares.delete(from)
    else highlightedSquares.add(from)
  } else {
    const existingIndex = arrows.findIndex((arrow) => arrow.kind === 'user' && arrow.from === from && arrow.to === to)
    if (existingIndex >= 0) arrows.splice(existingIndex, 1)
    else arrows.push({ from, to, kind: 'user' })
  }
  renderBoard()
})

moveList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-ply]')
  if (button && moveList.contains(button)) showMovePosition(Number(button.dataset.ply))
})
document.querySelector('#previous-shortcut-setting').addEventListener('click', () => startKeybindingRecording('previous'))
document.querySelector('#next-shortcut-setting').addEventListener('click', () => startKeybindingRecording('next'))
document.querySelector('#undo-shortcut-setting').addEventListener('click', () => startKeybindingRecording('undo'))
document.querySelector('#clear-shortcut-setting').addEventListener('click', () => startKeybindingRecording('clear'))
window.addEventListener('keydown', (event) => {
  if (recordingKeybinding) {
    handleKeybindingRecording(event)
    return
  }
  if (isTextEntryTarget(event.target)) return
  const action = Object.entries(keybindings).find(([, binding]) => matchesKeybinding(event, binding))?.[0]
  if (!action) return
  event.preventDefault()
  runKeybindingAction(action)
})
document.querySelector('#return-to-live').addEventListener('click', returnToLivePosition)
document.querySelector('#previous-position').addEventListener('click', () => {
  if (viewedPly !== null && viewedPly > 0) showMovePosition(viewedPly - 1)
})
document.querySelector('#next-position').addEventListener('click', () => {
  if (viewedPly !== null && viewedPly < gameRecords.length) showMovePosition(viewedPly + 1)
})
document.querySelector('#new-game').addEventListener('click', startNewGame)
document.querySelector('#undo-move').addEventListener('click', undoMove)
document.querySelector('#flip-board').addEventListener('click', () => {
  boardFlipped = !boardFlipped
  renderBoard()
})
document.querySelector('#flip-board-bottom').addEventListener('click', () => {
  boardFlipped = !boardFlipped
  renderBoard()
})

const fullscreenToggle = document.querySelector('#fullscreen-toggle')

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch (error) {
    fullscreenToggle.title = 'Layar penuh tidak tersedia'
    fullscreenToggle.setAttribute('aria-label', 'Layar penuh tidak tersedia')
  }
}

fullscreenToggle.addEventListener('click', toggleFullscreen)

document.addEventListener('fullscreenchange', () => {
  const isFullscreen = Boolean(document.fullscreenElement)
  document.body.classList.toggle('is-fullscreen', isFullscreen)
  fullscreenToggle.classList.toggle('is-active', isFullscreen)
  fullscreenToggle.title = isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh'
  fullscreenToggle.setAttribute('aria-label', isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh')
})

document.querySelector('#show-hint').addEventListener('click', () => {
  const displayedFen = viewedPly === null ? chess.fen() : gameRecords[viewedPly - 1].afterFen
  if (!latestBestMove || latestBestMoveFen !== displayedFen) return
  arrows = arrows.filter((arrow) => arrow.kind !== 'hint')
  arrows.push({ from: latestBestMove.slice(0, 2), to: latestBestMove.slice(2, 4), kind: 'hint' })
  renderArrows()
})

document.querySelector('#clear-markups').addEventListener('click', () => {
  clearAnnotations()
  renderBoard()
})

document.querySelector('#sound-toggle').addEventListener('change', (event) => {
  soundEnabled = event.target.checked
  if (soundEnabled) ensureAudioContext()
})

document.querySelector('#engine-toggle').addEventListener('change', (event) => {
  engineEnabled = event.target.checked
  if (!engineEnabled) {
    searchQueue.forEach((job) => job.resolve(null))
    searchQueue = []
    if (activeJob) engineWorker.postMessage('stop')
    engineStatus.textContent = 'Engine nonaktif'
    document.querySelector('#best-line').textContent = 'Aktifkan engine untuk analisis dan langkah balasan.'
    return
  }
  setupEngine()
  if (engineReady) {
    if (viewedPly !== null) showMovePosition(viewedPly)
    else if (chess.isGameOver() && gameReviewRequested) reviewCompletedGame(gameVersion)
    else if (isEngineTurn()) playEngineMove(gameVersion)
    else analyzeCurrentPosition()
  }
})

document.querySelector('#depth-setting').addEventListener('change', (event) => {
  document.querySelector('#depth-label').textContent = `KEDALAMAN ${event.target.value}`
  if (!engineEnabled || !engineReady) return
  if (activeGameMode !== 'analysis' && !chess.isGameOver()) return
  if (viewedPly !== null) showMovePosition(viewedPly)
  else if (chess.isGameOver() && gameReviewRequested) reviewCompletedGame(gameVersion)
  else analyzeCurrentPosition()
})

document.querySelector('#skill-setting').addEventListener('input', (event) => {
  document.querySelector('#skill-value').textContent = `Level ${event.target.value}`
  if (engineWorker && engineReady && engineEnabled) {
    if (activeGameMode !== 'analysis' && !chess.isGameOver()) return
    if (viewedPly !== null) showMovePosition(viewedPly)
    else if (chess.isGameOver() && gameReviewRequested) reviewCompletedGame(gameVersion)
    else analyzeCurrentPosition()
  }
})

document.querySelector('#advanced-grade-toggle').addEventListener('change', (event) => {
  advancedGradesEnabled = event.target.checked
  gameRecords.forEach(updateRecordGrade)
  renderAll()
  renderGameReview()
  if (gameReviewStatus === 'review selesai' && currentGameHistoryId) {
    try {
      updateSavedGameAnalysis()
    } catch (error) {
      gameReviewStatus = 'review selesai · analisis gagal disimpan'
      console.error('Gagal menyimpan penilaian partai:', error)
      renderMoves()
      renderGameReview()
    }
  }
})

document.querySelector('#board-color-setting').addEventListener('change', (event) => {
  board.dataset.boardColor = event.target.value
})

document.querySelector('#piece-style-setting').addEventListener('change', (event) => {
  pieceStyle = event.target.value
  renderAll()
})

document.querySelector('#game-mode').addEventListener('change', (event) => {
  ensureAudioContext()
  selectedGameMode = event.target.value
  document.querySelector('#opponent-level-setting').disabled = selectedGameMode === 'analysis'
  if (gameRecords.length === 0) {
    startNewGame()
    return
  }
  document.querySelector('#mode-hint').textContent = 'Pilihan mode disimpan. Tekan Permainan baru untuk menerapkannya.'
})

document.querySelector('#opponent-level-setting').addEventListener('change', (event) => {
  if (gameRecords.length === 0) {
    startNewGame()
    return
  }
  document.querySelector('#mode-hint').textContent = 'Level lawan disimpan. Tekan Permainan baru agar berlaku.'
})

renderAll()
renderKeybindings()
setupEngine()
document.querySelector('#opponent-level-setting').disabled = selectedGameMode === 'analysis'
loadOpeningDatabase()
