// ============ DATA ============
let USERS = JSON.parse(localStorage.getItem('pokedexUsers')) || [
  {
    user: "pedro",
    pass: "123",
    trainer: "red"
  },
  {
    user: "paco",
    pass: "123",
    trainer: "blue"
  },
  {
    user: "luis",
    pass: "123",
    trainer: "leaf"
  },
  {
    user: "abby",
    pass: "123",
    trainer: "n"
  },
  {
    user: "ryuko",
    pass: "123",
    trainer: "adaman"
  }
];

function saveUsers() {
  localStorage.setItem(
    'pokedexUsers',
    JSON.stringify(USERS)
  );
}

let allPokemon = [];
let filteredPokemon = [];
let team1 = [];
let team2 = [];
let currentUser = null;
let selectedCard = null;
let battleState = null;
let shinyMode = false;

const hoverCry = new Audio();
hoverCry.volume = 0.25;

// ============ LOGIN ============
function doLogin() {

  const u =
    document.getElementById('loginUser').value.trim();

  const p =
    document.getElementById('loginPass').value;

  const err =
    document.getElementById('loginError');

  const match =
    USERS.find(x =>
      x.user === u &&
      x.pass === p
    );

  if (match) {

    currentUser = match;

    err.style.display = 'none';

    document.getElementById('loginScreen')
      .classList.remove('active');

    document.getElementById('appScreen')
      .classList.add('active');

    document.getElementById('userNameDisplay')
      .textContent = currentUser.user;

    const initials =
      document.getElementById('userInitials');

    if (initials) {
      initials.textContent =
        currentUser.user[0].toUpperCase();
    }

    updateTrainerAvatar();

    loadPokedex();

  } else {

    err.style.display = 'block';

    setTimeout(() => {
      err.style.display = 'none';
    }, 2500);
  }
}

document.addEventListener('keydown', e => {

  if (
    e.key === 'Enter' &&
    document.getElementById('loginScreen')
      .classList.contains('active')
  ) {
    doLogin();
  }

});

function logout() {

  if (!confirm('¿Cerrar sesión?')) return;

  currentUser = null;

  allPokemon = [];
  filteredPokemon = [];

  team1 = [];
  team2 = [];

  document.getElementById('pokemonGrid').innerHTML = '';

  document.getElementById('appScreen')
    .classList.remove('active');

  document.getElementById('loginScreen')
    .classList.add('active');

  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
}

// ============ TRAINERS ============
const TRAINERS = {
  red: 'img/trainers/red.jpg',
  blue: 'img/trainers/blue.jpg',
  leaf: 'img/trainers/leaf.jpg',
  n: 'img/trainers/n.jpeg',
  adaman: 'img/trainers/adaman.jpg'
};

function updateTrainerAvatar() {

  const avatar =
    document.getElementById('trainerAvatar');

  if (!avatar || !currentUser) return;

  avatar.src =
    TRAINERS[currentUser.trainer] ||
    TRAINERS.red;

  avatar.onerror = () => {
    avatar.src = TRAINERS.red;
  };
}

// ============ PROFILE SETTINGS ============
function openProfileModal() {

  if (!currentUser) return;

  document.getElementById('profileModal')
    .style.display = 'flex';

  document.getElementById('newUsername')
    .value = currentUser.user;

  document.getElementById('newPassword')
    .value = '';

  document.getElementById('trainerSelect')
    .value = currentUser.trainer;
}

function closeProfileModal() {

  document.getElementById('profileModal')
    .style.display = 'none';
}

function saveProfile() {

  const oldUsername = currentUser.user;

  const newUser =
    document.getElementById('newUsername')
      .value.trim();

  const newPass =
    document.getElementById('newPassword')
      .value.trim();

  const trainer =
    document.getElementById('trainerSelect')
      .value;

  if (newUser) {
    currentUser.user = newUser;
  }

  if (newPass) {
    currentUser.pass = newPass;
  }

  currentUser.trainer = trainer;

  const index = USERS.findIndex(
    u => u.user === oldUsername
  );

  if (index !== -1) {
    USERS[index] = currentUser;
  }

  saveUsers();

  document.getElementById('userNameDisplay')
    .textContent = currentUser.user;

  const initials =
    document.getElementById('userInitials');

  if (initials) {
    initials.textContent =
      currentUser.user[0].toUpperCase();
  }

  updateTrainerAvatar();

  closeProfileModal();

  showToast('Perfil actualizado ✨');
}

// ============ LOAD POKÉDEX ============
async function loadPokedex() {

  const grid =
    document.getElementById('pokemonGrid');

  const progress =
    document.getElementById('loadProgress');

  if (!grid) return;

  grid.innerHTML = '';

  allPokemon = [];
  filteredPokemon = [];

  document.getElementById('toolbarCount')
    .textContent = 'Cargando...';

  for (let i = 0; i < 30; i++) {

    const sk =
      document.createElement('div');

    sk.className = 'poke-skeleton';

    grid.appendChild(sk);
  }

  try {

    const res = await fetch(
      'https://pokeapi.co/api/v2/pokemon?limit=251'
    );

    const data = await res.json();

    const list = data.results;

    grid.innerHTML = '';

    const pokemonPromises =
      list.map(async p => {

        const response =
          await fetch(p.url);

        return await response.json();
      });

    const pokemonData =
      await Promise.all(pokemonPromises);

    const uniquePokemon =
      pokemonData.filter(
        (poke, index, self) =>
          index === self.findIndex(
            x => x.id === poke.id
          )
      );

    allPokemon =
      uniquePokemon.sort(
        (a, b) => a.id - b.id
      );

    filteredPokemon = [...allPokemon];

    renderGrid();

    if (progress) {

      progress.style.transform =
        'scaleX(1)';

      setTimeout(() => {

        progress.style.transform =
          'scaleX(0)';

      }, 400);
    }

    document.getElementById('toolbarCount')
      .textContent =
        `${allPokemon.length} Pokémon`;

  } catch (err) {

    console.error(err);

    grid.innerHTML = `
      <div class="empty-state">
        Error cargando la Pokédex 😭
      </div>
    `;
  }
}

// ============ RENDER GRID ============
function renderGrid() {

  const grid =
    document.getElementById('pokemonGrid');

  if (!grid) return;

  grid.innerHTML = '';

  if (filteredPokemon.length === 0) {

    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <p>No se encontró ningún Pokémon</p>
      </div>
    `;

    return;
  }

  const frag =
    document.createDocumentFragment();

  filteredPokemon.forEach(poke => {

    const card =
      document.createElement('div');

    card.className = 'poke-card';

    card.dataset.id = poke.id;

    const inT1 =
      team1.some(p => p.id === poke.id);

    const inT2 =
      team2.some(p => p.id === poke.id);

    const img = shinyMode
      ? (
          poke.sprites?.front_shiny ||
          poke.sprites?.front_default ||
          ''
        )
      : (
          poke.sprites?.front_default ||
          ''
        );

    const num =
      String(poke.id).padStart(3, '0');

    card.innerHTML = `
      <img
        class="poke-card-img"
        src="${img}"
        alt="${poke.name}"
        loading="lazy"
      />

      <div class="poke-card-num">
        #${num}
      </div>

      <div class="poke-card-name">
        ${poke.name}
      </div>

      <div class="poke-card-slots">

        <button
          class="slot-btn e1 ${inT1 ? 'in-team' : ''}"
          onclick="toggleTeam(event, ${poke.id}, 1)">
          E1
        </button>

        <button
          class="slot-btn e2 ${inT2 ? 'in-team' : ''}"
          onclick="toggleTeam(event, ${poke.id}, 2)">
          E2
        </button>

      </div>
    `;

    card.addEventListener('click', () => {
      selectPokemon(poke, card);
    });

    frag.appendChild(card);
  });

  grid.appendChild(frag);
}

// ============ SELECT POKEMON ============
function selectPokemon(poke, cardEl) {

  document
    .querySelectorAll('.poke-card.selected')
    .forEach(c =>
      c.classList.remove('selected')
    );

  if (cardEl) {
    cardEl.classList.add('selected');
  }

  selectedCard = poke;

  const cry =
    poke.cries?.latest ||
    poke.cries?.legacy;

  if (cry) {

    hoverCry.pause();

    hoverCry.src = cry;

    hoverCry.currentTime = 0;

    hoverCry.play()
      .catch(() => {});
  }

  const img = shinyMode
    ? (
        poke.sprites?.other?.['official-artwork']
          ?.front_shiny
        ||
        poke.sprites?.front_shiny
        ||
        poke.sprites?.front_default
      )
    : (
        poke.sprites?.other?.['official-artwork']
          ?.front_default
        ||
        poke.sprites?.front_default
      );

  document.getElementById('previewImg')
    .src = img;

  document.getElementById('previewImg')
    .style.display = 'block';

  document.getElementById('previewPlaceholder')
    .style.display = 'none';

  document.getElementById('previewMeta')
    .style.display = 'block';

  document.getElementById('previewNum')
    .textContent =
      `#${String(poke.id).padStart(3, '0')}`;

  document.getElementById('previewName')
    .textContent = poke.name;

  const typesEl =
    document.getElementById('previewTypes');

  typesEl.innerHTML =
    poke.types.map(t =>
      `<span class="type-badge t-${t.type.name}">
        ${t.type.name}
      </span>`
    ).join('');

  const statMap = {
    hp: 'HP',
    attack: 'ATK',
    defense: 'DEF',
    'special-attack': 'SpA',
    'special-defense': 'SpD',
    speed: 'SPD'
  };

  const statClass = {
    hp: 'stat-hp',
    attack: 'stat-atk',
    defense: 'stat-def',
    'special-attack': 'stat-spa',
    'special-defense': 'stat-spd',
    speed: 'stat-spe'
  };

  const statsEl =
    document.getElementById('previewStats');

  statsEl.innerHTML =
    poke.stats.map(s => {

      const pct =
        Math.min(
          100,
          Math.round(s.base_stat / 255 * 100)
        );

      return `
        <div class="stat-row">

          <span class="stat-label">
            ${statMap[s.stat.name] || s.stat.name}
          </span>

          <div class="stat-track">
            <div
              class="stat-fill ${statClass[s.stat.name] || ''}"
              style="width:${pct}%">
            </div>
          </div>

          <span class="stat-val">
            ${s.base_stat}
          </span>

        </div>
      `;
    }).join('');
}

// ============ SEARCH ============
function filterPokemon(query) {

  const q =
    query.toLowerCase().trim();

  if (!q) {

    filteredPokemon = [...allPokemon];

  } else {

    filteredPokemon =
      allPokemon.filter(p =>
        p.name.includes(q) ||
        String(p.id).includes(q)
      );
  }

  renderGrid();

  document.getElementById('toolbarCount')
    .textContent =
      q
        ? `${filteredPokemon.length} resultados`
        : `${allPokemon.length} Pokémon`;
}

// ============ SHINY ============
function toggleShinyMode() {

  shinyMode = !shinyMode;

  renderGrid();
  renderTeams();

  if (selectedCard) {

    const selectedEl =
      document.querySelector(
        `.poke-card[data-id="${selectedCard.id}"]`
      );

    if (selectedEl) {
      selectPokemon(
        selectedCard,
        selectedEl
      );
    }
  }

    showToast(
        shinyMode
        ? 'Viendo a los Pokémons shiny ✨' 
        : 'Viendo a los Pokémons normales'
    );

    const shinyBtn =
    document.getElementById('shinyBtn');

    if (shinyBtn) {
    shinyBtn.classList.toggle(
        'active',
        shinyMode
    );
    }
}

// ============ TEAMS ============
function toggleTeam(e, pokeId, teamNum) {

  e.stopPropagation();

  const poke =
    allPokemon.find(p => p.id === pokeId);

  if (!poke) return;

  const team =
    teamNum === 1 ? team1 : team2;

  const idx =
    team.findIndex(p => p.id === pokeId);

  if (idx >= 0) {

    team.splice(idx, 1);

  } else {

    if (team.length >= 6) {

      showToast(
        `¡Equipo ${teamNum} ya tiene 6 Pokémon!`
      );

      return;
    }

    const other =
      teamNum === 1 ? team2 : team1;

    const oi =
      other.findIndex(p => p.id === pokeId);

    if (oi >= 0) {
      other.splice(oi, 1);
    }

    team.push(poke);
  }

  renderGrid();
  renderTeams();
  updateBattleButtons();
}

function renderTeams() {

  renderTeamColumn(team1, 'team1Slots', 1);
  renderTeamColumn(team2, 'team2Slots', 2);

  document.getElementById('team1Count')
    .textContent = `${team1.length} / 6`;

  document.getElementById('team2Count')
    .textContent = `${team2.length} / 6`;
}

function renderTeamColumn(team, containerId, teamNum) {

  const container =
    document.getElementById(containerId);

  if (!container) return;

  container.innerHTML = '';

  for (let i = 0; i < 6; i++) {

    const slot =
      document.createElement('div');

    if (i < team.length) {

      const poke = team[i];

      const img = shinyMode
        ? (
            poke.sprites?.front_shiny ||
            poke.sprites?.front_default
          )
        : (
            poke.sprites?.front_default
          );

      slot.className =
        'team-slot-card filled';

      slot.innerHTML = `
        <img
          class="team-slot-img"
          src="${img}"
        />

        <div class="team-slot-info">

          <div class="team-slot-name">
            ${poke.name}
          </div>

          <div class="team-slot-num">
            #${String(poke.id).padStart(3, '0')}
          </div>

        </div>

        <button
          class="team-slot-remove"
          onclick="removeFromTeam(${poke.id}, ${teamNum})">
          ✕
        </button>
      `;

    } else {

      slot.className =
        'team-slot-card empty';

      slot.innerHTML =
        `Ranura ${i + 1} vacía`;
    }

    container.appendChild(slot);
  }
}

function removeFromTeam(pokeId, teamNum) {

  const team =
    teamNum === 1 ? team1 : team2;

  const idx =
    team.findIndex(p => p.id === pokeId);

  if (idx >= 0) {
    team.splice(idx, 1);
  }

  renderTeams();
  renderGrid();
  updateBattleButtons();
}

function updateBattleButtons() {

  const disabled =
    team1.length === 0 ||
    team2.length === 0;

  const btn1 =
    document.getElementById('battleBtn1');

  const btn2 =
    document.getElementById('battleBtn2');

  if (btn1) btn1.disabled = disabled;
  if (btn2) btn2.disabled = disabled;
}

// ============ BATTLE ============
function startBattle() {

  if (
    team1.length === 0 ||
    team2.length === 0
  ) {

    showToast(
      '¡Ambos equipos necesitan al menos 1 Pokémon!'
    );

    return;
  }

  switchTab(
    'battle',
    document.querySelector('[data-tab="battle"]')
  );

  battleState = {

    team1: team1.map(p => ({
      poke: p,
      maxHp: getHP(p),
      currentHp: getHP(p),
      fainted: false
    })),

    team2: team2.map(p => ({
      poke: p,
      maxHp: getHP(p),
      currentHp: getHP(p),
      fainted: false
    })),

    active1: 0,
    active2: 0,
    over: false
  };

  renderBattleField();

  clearLog();

  addLog(
    `¡${currentUser.user} envía a ${battleState.team1[0].poke.name}!`,
    'important'
  );

  addLog(
    `¡El rival envía a ${battleState.team2[0].poke.name}!`,
    'important'
  );

  document.getElementById('attackBtn')
    .disabled = false;
}

function getHP(poke) {

  const hpStat =
    poke.stats.find(
      s => s.stat.name === 'hp'
    );

  return hpStat
    ? hpStat.base_stat
    : 45;
}

function renderBattleField() {

  if (!battleState) return;

  const b1 =
    battleState.team1[
      battleState.active1
    ];

  const b2 =
    battleState.team2[
      battleState.active2
    ];

  document.getElementById('battlerImg1').src =
    shinyMode
      ? (
          b1.poke.sprites?.back_shiny ||
          b1.poke.sprites?.back_default
        )
      : (
          b1.poke.sprites?.back_default
        );

  document.getElementById('battlerName1')
    .textContent =
      b1.poke.name;

  updateHP(
    1,
    b1.currentHp,
    b1.maxHp
  );

  document.getElementById('battlerImg2').src =
    shinyMode
      ? (
          b2.poke.sprites?.front_shiny ||
          b2.poke.sprites?.front_default
        )
      : (
          b2.poke.sprites?.front_default
        );

  document.getElementById('battlerName2')
    .textContent =
      b2.poke.name;

  updateHP(
    2,
    b2.currentHp,
    b2.maxHp
  );
}

function updateHP(num, current, max) {

  const pct =
    Math.max(
      0,
      Math.round(
        current / max * 100
      )
    );

  const fill =
    document.getElementById(
      `hpFill${num}`
    );

  if (!fill) return;

  fill.style.width =
    pct + '%';

  fill.className =
    'hp-fill' +
    (
      pct < 25
        ? ' low'
        : pct < 50
          ? ' medium'
          : ''
    );

  document.getElementById(
    `hpVal${num}`
  ).textContent =
    `${Math.max(0, current)}/${max}`;
}

async function doAttack() {

  if (
    !battleState ||
    battleState.over
  ) return;

  const b1 =
    battleState.team1[
      battleState.active1
    ];

  const b2 =
    battleState.team2[
      battleState.active2
    ];

  const dmg =
    Math.floor(
      Math.random() * 20
    ) + 10;

  b2.currentHp -= dmg;

  if (b2.currentHp < 0) {
    b2.currentHp = 0;
  }

  updateHP(
    2,
    b2.currentHp,
    b2.maxHp
  );

  addLog(
    `${b1.poke.name} hizo ${dmg} de daño!`
  );

  if (b2.currentHp <= 0) {

    addLog(
      `¡${b2.poke.name} se debilitó!`,
      'victory'
    );

    battleState.over = true;

    return;
  }

  await sleep(800);

  const enemyDmg =
    Math.floor(
      Math.random() * 20
    ) + 10;

  b1.currentHp -= enemyDmg;

  if (b1.currentHp < 0) {
    b1.currentHp = 0;
  }

  updateHP(
    1,
    b1.currentHp,
    b1.maxHp
  );

  addLog(
    `${b2.poke.name} hizo ${enemyDmg} de daño!`
  );

  if (b1.currentHp <= 0) {

    addLog(
      `¡${b1.poke.name} se debilitó!`,
      'important'
    );

    battleState.over = true;
  }
}

function addLog(msg, cls) {

  const log =
    document.getElementById(
      'battleLog'
    );

  if (!log) return;

  const entry =
    document.createElement('div');

  entry.className =
    'log-entry' +
    (cls ? ' ' + cls : '');

  entry.textContent = msg;

  log.appendChild(entry);

  log.scrollTop =
    log.scrollHeight;
}

function clearLog() {

  const log =
    document.getElementById(
      'battleLog'
    );

  if (log) {
    log.innerHTML = '';
  }
}

function sleep(ms) {
  return new Promise(
    r => setTimeout(r, ms)
  );
}

// ============ TAB SWITCHING ============
function switchTab(tabId, el) {

  document
    .querySelectorAll('.nav-tab')
    .forEach(t =>
      t.classList.remove('active')
    );

  document
    .querySelectorAll('.tab-panel')
    .forEach(p =>
      p.classList.remove('active')
    );

  if (el) {
    el.classList.add('active');
  } else {

    document
      .querySelector(`[data-tab="${tabId}"]`)
      ?.classList.add('active');
  }

  document.getElementById(`tab-${tabId}`)
    ?.classList.add('active');

  if (tabId === 'teams') {
    renderTeams();
  }
}

// ============ TOAST ============
function showToast(msg) {

  const t =
    document.createElement('div');

  t.textContent = msg;

  t.style.cssText = `
    position:fixed;
    bottom:24px;
    left:50%;
    transform:translateX(-50%);
    background:rgba(20,50,100,0.95);
    border:1px solid rgba(77,217,255,0.4);
    color:#e8f4ff;
    padding:10px 20px;
    border-radius:8px;
    font-size:13px;
    z-index:9999;
  `;

  document.body.appendChild(t);

  setTimeout(() => {
    t.remove();
  }, 2200);
}