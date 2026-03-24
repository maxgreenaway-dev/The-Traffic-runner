const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const homeScreen = document.getElementById("homeScreen");
const gameHud = document.getElementById("gameHud");
const playButton = document.getElementById("playButton");
const homeThemeToggle = document.getElementById("homeThemeToggle");
const homeAudioToggle = document.getElementById("homeAudioToggle");
const resetHighScoreButton = document.getElementById("resetHighScoreButton");
const skipLevelButton = document.getElementById("skipLevelButton");
const menuButton = document.getElementById("menuButton");
const distanceEl = document.getElementById("distance");
const bestScoreEl = document.getElementById("bestScore");
const coinsEl = document.getElementById("coins");
const bankCoinsEl = document.getElementById("bankCoins");
const homeHighScoreEl = document.getElementById("homeHighScore");
const killsEl = document.getElementById("kills");
const worldModeEl = document.getElementById("worldMode");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const restartButton = document.getElementById("restartButton");
const themeToggle = document.getElementById("themeToggle");
const audioToggle = document.getElementById("audioToggle");
const goHomeButton = document.getElementById("goHomeButton");
const prevCharacterButton = document.getElementById("prevCharacter");
const nextCharacterButton = document.getElementById("nextCharacter");
const homePreviewCanvas = document.getElementById("homePreview");
const homePreviewCtx = homePreviewCanvas.getContext("2d");
homePreviewCtx.imageSmoothingEnabled = false;
const characterNameEl = document.getElementById("characterName");
const characterDescriptionEl = document.getElementById("characterDescription");
const characterPriceEl = document.getElementById("characterPrice");
const characterActionButton = document.getElementById("characterAction");
const weaponNameEl = document.getElementById("weaponName");
const weaponDescriptionEl = document.getElementById("weaponDescription");
const weaponPriceEl = document.getElementById("weaponPrice");
const weaponCycleButton = document.getElementById("weaponCycle");
const weaponActionButton = document.getElementById("weaponAction");
const ASTRONAUT_IMAGE_PATH = "./49e6d36e-5def-4d57-b78d-3a7bd103f3e1.png";
const FISH_IMAGE_PATH = "./Untitled (A2 (Landscape))-fotor-bg-remover-2026032112839.png";
const ROBOT_IMAGE_PATH = "./Retro pixel robot design.png";
const BIKE_IMAGE_PATH = "./Pixel art boy cycling in 8-bit style.png";
const SCOOTER_IMAGE_PATH = "./Pixel art boy on scooter.png";
const CAR_IMAGE_PATH = "./Retro 8-bit black and white car.png";
const astronautImage = new Image();
astronautImage.src = ASTRONAUT_IMAGE_PATH;
const fishImage = new Image();
fishImage.src = FISH_IMAGE_PATH;
const robotImage = new Image();
robotImage.src = ROBOT_IMAGE_PATH;
const bikeImage = new Image();
bikeImage.src = BIKE_IMAGE_PATH;
const scooterImage = new Image();
scooterImage.src = SCOOTER_IMAGE_PATH;
const carImage = new Image();
carImage.src = CAR_IMAGE_PATH;
const CAR_IMAGE_BOUNDS = { sx: 149, sy: 195, sw: 740, sh: 478 };
const SCOOTER_IMAGE_BOUNDS = { sx: 244, sy: 100, sw: 505, sh: 769 };

const HIGH_SCORE_KEY = "astronaut-high-score";
const PLAYER_DATA_KEY = "astronaut-player-data";

const weapons = [
  {
    id: "grenade",
    name: "Granaid",
    price: 500,
    description: "Clears every obstacle currently on screen. You get three each round. Press Shift to throw.",
  },
];

const characters = [
  {
    id: "astronaut",
    name: "Astronaut",
    price: 0,
    previewClass: "preview-astronaut",
    description: "Standard suit, standard blaster, balanced jump.",
  },
  {
    id: "flipfish",
    name: "Flip'n'Fish",
    price: 500,
    previewClass: "preview-fish",
    description: "Leaves a wet trail behind and uses the standard shot.",
  },
  {
    id: "robot",
    name: "Robot",
    price: 5000,
    previewClass: "preview-robot",
    description: "Higher jump, slices cars, stomps floating targets, and back-gun shots can pierce one extra target.",
  },
];

function loadPlayerData() {
  const fallback = {
    bankCoins: 0,
    unlockedCharacters: ["astronaut"],
    selectedCharacter: "astronaut",
    ownedWeapons: ["blaster"],
    selectedWeapon: "blaster",
  };

  try {
    const parsed = JSON.parse(localStorage.getItem(PLAYER_DATA_KEY) || "null");
    if (!parsed) {
      return fallback;
    }
    return {
      bankCoins: Number(parsed.bankCoins || 0),
      unlockedCharacters: Array.isArray(parsed.unlockedCharacters) ? parsed.unlockedCharacters : ["astronaut"],
      selectedCharacter: parsed.selectedCharacter || "astronaut",
      ownedWeapons: Array.isArray(parsed.ownedWeapons) ? parsed.ownedWeapons : ["blaster"],
      selectedWeapon: parsed.selectedWeapon === "grenade" ? "grenade" : "blaster",
    };
  } catch {
    return fallback;
  }
}

const playerData = loadPlayerData();
let characterIndex = characters.findIndex((item) => item.id === playerData.selectedCharacter);
if (characterIndex < 0) {
  characterIndex = 0;
}
let weaponIndex = 0;
const HOME_PREVIEW_ROTATE_FRAMES = 600;

const world = {
  width: canvas.width,
  height: canvas.height,
  groundY: 560,
  gravity: 0.88,
  scrollSpeed: 6.8,
  maxSpeed: 12.5,
  distance: 0,
  kills: 0,
  coins: 0,
  lives: 3,
  maxLives: 3,
  grenades: 0,
  rapidCharge: 0,
  rapidShots: 0,
  bestScore: Number(localStorage.getItem(HIGH_SCORE_KEY) || 0),
  obstacleTimer: 0,
  cloudTimer: 0,
  floatingPetTimer: 0,
  enemyTimer: 0,
  gameOver: false,
  flashTimer: 0,
  screen: "home",
  level: 1,
  portal: null,
  finishLine: null,
  portalThreshold: 2000,
  winThreshold: 5000,
  heartShopShown: false,
  wheelAngle: 0,
  wheelVelocity: 0,
  wheelReward: null,
  wheelSpinning: false,
  winCelebrating: false,
};

const input = {
  jumpQueued: false,
  up: false,
  crouch: false,
  shoot: false,
  kickQueued: false,
  grenadeQueued: false,
};

const player = {
  x: 180,
  y: world.groundY - 116,
  width: 92,
  height: 116,
  crouchHeight: 72,
  velY: 0,
  isGrounded: true,
  crouching: false,
  shootCooldown: 0,
  kickCooldown: 0,
  kickTimer: 0,
  invulnerableTimer: 0,
  flipAngle: 0,
  flipDir: 1,
};

const bullets = [];
const obstacles = [];
const enemies = [];
const clouds = [];
const floatingPets = [];
const splashes = [];
const kickedCars = [];
const heartBursts = [];
const wetTrail = [];
const grenadeProjectiles = [];
const confettiPieces = [];
let autoHomeTimer = null;

const obstacleKinds = [
  { name: "scooter", width: 92, height: 78 },
  { name: "bike", width: 110, height: 92 },
  { name: "car", width: 172, height: 102 },
];

const audio = {
  context: null,
  master: null,
  muted: false,
  started: false,
  step: 0,
};

function homeIsNight() {
  return document.body.classList.contains("theme-night");
}

function worldIsNight() {
  if (world.screen !== "playing") {
    return homeIsNight();
  }
  if (world.level === 2) {
    return true;
  }
  return homeIsNight() ? world.distance < 788 : world.distance >= 788;
}

function savePlayerData() {
  localStorage.setItem(PLAYER_DATA_KEY, JSON.stringify(playerData));
}

function currentCharacter() {
  return characters.find((item) => item.id === playerData.selectedCharacter) || characters[0];
}

function viewedCharacter() {
  return characters[characterIndex];
}

function ownsCharacter(id) {
  return playerData.unlockedCharacters.includes(id);
}

function ownsWeapon(id) {
  return playerData.ownedWeapons.includes(id);
}

function updateAudioButtons() {
  const label = audio.muted ? "Sound Off" : "Sound On";
  audioToggle.textContent = label;
  homeAudioToggle.textContent = label;
}

function syncThemeUi() {
  const night = homeIsNight();
  themeToggle.textContent = night ? "Switch Home to Day" : "Switch Home to Night";
  homeThemeToggle.textContent = night ? "Switch Home to Day" : "Switch Home to Night";
  worldModeEl.textContent = worldIsNight() ? "Night" : "Day";
  updateAudioButtons();
}

function renderShopUi() {
  const viewed = viewedCharacter();
  const owned = ownsCharacter(viewed.id);
  const equipped = playerData.selectedCharacter === viewed.id;
  const viewedWeapon = weapons[weaponIndex];
  const weaponOwned = ownsWeapon(viewedWeapon.id);
  const weaponEquipped = playerData.selectedWeapon === viewedWeapon.id;

  bankCoinsEl.textContent = String(playerData.bankCoins);
  characterNameEl.textContent = viewed.name;
  characterDescriptionEl.textContent = viewed.description;
  characterPriceEl.textContent = owned ? "Owned" : `${viewed.price} coins`;
  characterActionButton.textContent = equipped ? "Selected" : owned ? "Select" : "Buy";
  characterActionButton.disabled = equipped;

  weaponNameEl.textContent = viewedWeapon.name;
  weaponDescriptionEl.textContent = viewedWeapon.description;
  weaponPriceEl.textContent = weaponOwned ? "Owned" : `${viewedWeapon.price} coins`;
  weaponActionButton.textContent = weaponOwned ? (weaponEquipped ? "Use Blaster" : "Equip") : "Buy";
  weaponActionButton.disabled = false;
}

function previewCharacterImage(characterId) {
  if (characterId === "astronaut") return astronautImage;
  if (characterId === "flipfish") return fishImage;
  if (characterId === "robot") return robotImage;
  return null;
}

function createHomePreviewState(characterId = viewedCharacter().id) {
  return {
    width: homePreviewCanvas.width,
    height: homePreviewCanvas.height,
    groundY: homePreviewCanvas.height - 58,
    gravity: 0.88,
    scrollSpeed: 6.8,
    maxSpeed: 12.5,
    distance: 0,
    level: 1,
    obstacleTimer: 24,
    cloudTimer: 50,
    floatingPetTimer: 135,
    enemyTimer: 96,
    portal: null,
    flashTimer: 0,
    characterId,
    rotationTimer: 0,
    player: {
      x: 58,
      y: homePreviewCanvas.height - 58 - 116,
      width: 92,
      height: 116,
      crouchHeight: 72,
      velY: 0,
      isGrounded: true,
      crouching: false,
      shootCooldown: 0,
      kickCooldown: 0,
      kickTimer: 0,
      flipAngle: 0,
      flipDir: 1,
    },
    bullets: [],
    obstacles: [],
    enemies: [],
    clouds: [],
    floatingPets: [],
    wetTrail: [],
  };
}

let homePreviewState = createHomePreviewState();

function previewCharacter() {
  return characters.find((item) => item.id === homePreviewState.characterId) || characters[0];
}

function previewIsNight() {
  return homeIsNight();
}

function resetHomePreviewState(characterId = viewedCharacter().id) {
  homePreviewState = createHomePreviewState(characterId);
}

function currentPreviewHeight() {
  return homePreviewState.player.crouching ? homePreviewState.player.crouchHeight : homePreviewState.player.height;
}

function previewPlayerRect() {
  const height = currentPreviewHeight();
  return {
    x: homePreviewState.player.x,
    y: homePreviewState.player.y + (homePreviewState.player.height - height),
    width: homePreviewState.player.width,
    height,
  };
}

function previewObstacleHitbox(obstacle) {
  if (obstacle.type === "car") {
    return { x: obstacle.x + 24, y: obstacle.y + 18, width: obstacle.width - 40, height: obstacle.height - 24 };
  }
  return { x: obstacle.x + 18, y: obstacle.y + 10, width: obstacle.width - 36, height: obstacle.height - 12 };
}

function previewEnemyHitbox(enemy) {
  return { x: enemy.x + 12, y: enemy.y + 10, width: enemy.width - 24, height: enemy.height - 20 };
}

function previewPetHitbox(pet) {
  return { x: pet.x + 12, y: pet.y + 8, width: pet.width - 24, height: pet.height - 16 };
}

function previewShootBullet() {
  const rect = previewPlayerRect();
  const robot = previewCharacter().id === "robot";
  homePreviewState.bullets.push({
    x: robot ? rect.x + 86 : rect.x + 88,
    y: robot ? rect.y + 26 : homePreviewState.player.crouching ? rect.y + 40 : rect.y + 58,
    width: 18,
    height: 5,
    speed: 15,
    hitsRemaining: robot ? 1 : 0,
  });
}

function spawnPreviewObstacle() {
  const kind = obstacleKinds[Math.floor(Math.random() * obstacleKinds.length)];
  homePreviewState.obstacles.push({
    type: kind.name,
    x: homePreviewState.width + 80,
    y: homePreviewState.groundY - kind.height,
    width: kind.width,
    height: kind.height,
  });
}

function spawnPreviewCloud() {
  homePreviewState.clouds.push({
    x: homePreviewState.width + 100,
    y: 150 + Math.random() * 70,
    width: 120 + Math.random() * 60,
    height: 36 + Math.random() * 18,
  });
}

function spawnPreviewFloatingPet() {
  const animal = Math.random() > 0.5 ? "cat" : "dog";
  homePreviewState.floatingPets.push({
    type: animal,
    x: homePreviewState.width + 90,
    y: 186 + Math.random() * 60,
    width: 82,
    height: 56,
  });
}

function spawnPreviewEnemy() {
  homePreviewState.enemies.push({
    kind: "weird",
    x: homePreviewState.width + 80,
    y: homePreviewState.groundY - 150 - Math.random() * 70,
    width: 68,
    height: 68,
    bob: Math.random() * Math.PI * 2,
  });
}

function spawnPreviewFishJumpSplash(x, y) {
  for (let i = 0; i < 8; i += 1) {
    homePreviewState.wetTrail.push({
      x: x + (Math.random() - 0.5) * 28,
      y: y + (Math.random() - 0.5) * 8,
      width: 6 + Math.random() * 10,
      life: 24,
      color: "#84b6c7",
      vy: -1.8 - Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 1.8,
    });
  }
}

function autoplayPreviewInput() {
  const state = homePreviewState;
  const p = state.player;
  const rect = previewPlayerRect();
  const character = previewCharacter();
  const nextObstacle = state.obstacles.find((obstacle) => obstacle.x + obstacle.width > rect.x - 10);
  const nextPet = state.floatingPets.find((pet) => pet.x + pet.width > rect.x - 10);
  const nextEnemy = state.enemies.find((enemy) => enemy.x + enemy.width > rect.x - 10);

  let jump = false;
  let crouch = false;
  let shoot = false;
  let kick = false;

  if (nextObstacle) {
    const dx = nextObstacle.x - rect.x;
    if (nextObstacle.type === "car" && character.id === "robot" && p.isGrounded && dx < 110 && dx > 38) {
      kick = true;
    } else if (p.isGrounded && dx < 138 && dx > 56) {
      jump = true;
    }
  }

  if (nextPet) {
    const dx = nextPet.x - rect.x;
    if (dx < 134 && dx > 16 && p.isGrounded) {
      crouch = true;
    }
    if (dx < 182 && dx > 44 && Math.abs((rect.y + 34) - (nextPet.y + 24)) < 64) {
      shoot = true;
    }
  }

  if (nextEnemy) {
    const dx = nextEnemy.x - rect.x;
    if (dx < 196 && dx > 50 && Math.abs((rect.y + 28) - (nextEnemy.y + 28)) < 78) {
      shoot = true;
    }
  }

  return { jump, crouch, shoot, kick };
}

function applyPreviewPhysics() {
  const state = homePreviewState;
  const p = state.player;
  const character = previewCharacter();
  const auto = autoplayPreviewInput();

  p.crouching = auto.crouch && p.isGrounded;
  if (auto.jump && p.isGrounded) {
    p.velY = character.id === "robot" ? -24 : -21;
    p.isGrounded = false;
    if (character.id === "flipfish") {
      p.flipAngle = 0;
      p.flipDir *= -1;
      spawnPreviewFishJumpSplash(p.x + 44, p.y + p.height + 4);
    }
  }

  p.velY += state.gravity;
  p.y += p.velY;

  let standingSurface = state.groundY;
  let onCloud = false;
  const rect = previewPlayerRect();
  for (const cloud of state.clouds) {
    const horizontalOverlap = rect.x + rect.width > cloud.x + 16 && rect.x < cloud.x + cloud.width - 16;
    const wasAbove = rect.y + rect.height - p.velY <= cloud.y + 8;
    const landing = rect.y + rect.height >= cloud.y && rect.y + rect.height <= cloud.y + 18;
    if (horizontalOverlap && wasAbove && landing && p.velY >= 0) {
      standingSurface = Math.min(standingSurface, cloud.y);
      onCloud = true;
    }
  }

  const targetY = standingSurface - p.height;
  if (p.y >= targetY) {
    p.y = targetY;
    p.velY = 0;
    p.isGrounded = true;
  } else {
    p.isGrounded = false;
  }
  if (!onCloud && p.y + currentPreviewHeight() < state.groundY && p.velY !== 0) p.isGrounded = false;

  if (character.id === "flipfish") {
    if (!p.isGrounded) p.flipAngle += 0.22 * p.flipDir;
    else p.flipAngle = 0;
  }

  if (p.shootCooldown > 0) p.shootCooldown -= 1;
  if (p.kickCooldown > 0) p.kickCooldown -= 1;
  if (p.kickTimer > 0) p.kickTimer -= 1;

  if (auto.shoot && p.shootCooldown <= 0) {
    previewShootBullet();
    p.shootCooldown = 14;
  }

  if (auto.kick && p.kickCooldown <= 0) {
    const kickZone = { x: rect.x + rect.width - 8, y: rect.y + 36, width: 120, height: 40 };
    for (let i = state.obstacles.length - 1; i >= 0; i -= 1) {
      const obstacle = state.obstacles[i];
      if (obstacle.type !== "car") continue;
      if (rectsOverlap(kickZone, previewObstacleHitbox(obstacle))) {
        state.obstacles.splice(i, 1);
        p.kickTimer = 10;
        break;
      }
    }
    p.kickCooldown = 18;
  }
}

function updateHomePreview() {
  if (world.screen !== "home") {
    return;
  }

  const state = homePreviewState;
  state.rotationTimer += 1;
  if (state.rotationTimer >= HOME_PREVIEW_ROTATE_FRAMES) {
    characterIndex = (characterIndex + 1) % characters.length;
    renderShopUi();
    resetHomePreviewState(viewedCharacter().id);
    return;
  }

  state.scrollSpeed = Math.min(state.maxSpeed, state.scrollSpeed + 0.0018);
  state.distance += state.scrollSpeed * 0.12;
  state.obstacleTimer -= 1;
  state.cloudTimer -= 1;
  state.floatingPetTimer -= 1;
  state.enemyTimer -= 1;

  if (state.obstacleTimer <= 0) {
    spawnPreviewObstacle();
    state.obstacleTimer = 80 + Math.random() * 90;
  }
  if (state.cloudTimer <= 0) {
    spawnPreviewCloud();
    state.cloudTimer = 150 + Math.random() * 110;
  }
  if (state.floatingPetTimer <= 0) {
    spawnPreviewFloatingPet();
    state.floatingPetTimer = 180 + Math.random() * 90;
  }
  if (state.enemyTimer <= 0) {
    spawnPreviewEnemy();
    state.enemyTimer = 95 + Math.random() * 80;
  }

  applyPreviewPhysics();

  state.bullets.forEach((bullet) => { bullet.x += bullet.speed; });
  state.obstacles.forEach((obstacle) => { obstacle.x -= state.scrollSpeed; });
  state.clouds.forEach((cloud) => { cloud.x -= state.scrollSpeed * 0.45; });
  state.floatingPets.forEach((pet) => { pet.x -= state.scrollSpeed * 1.05; });
  state.enemies.forEach((enemy) => {
    enemy.x -= state.scrollSpeed * 1.25;
    enemy.bob += 0.09;
    enemy.y += Math.sin(enemy.bob) * 1.1;
  });

  if (previewCharacter().id === "astronaut") {
    state.wetTrail.push({
      x: state.player.x + 18,
      y: state.player.y + state.player.height + 6,
      width: 14 + Math.random() * 8,
      life: 26,
      color: "#8f1414",
      vy: 0,
      vx: 0,
    });
  }

  state.wetTrail.forEach((drop) => {
    drop.x -= state.scrollSpeed;
    drop.x += drop.vx || 0;
    drop.y += drop.vy || 0;
    if (drop.vy) drop.vy += 0.08;
    drop.life -= 1;
  });

  for (let i = state.bullets.length - 1; i >= 0; i -= 1) {
    let consumed = false;
    for (let j = state.enemies.length - 1; j >= 0; j -= 1) {
      if (rectsOverlap(state.bullets[i], previewEnemyHitbox(state.enemies[j]))) {
        state.enemies.splice(j, 1);
        if (state.bullets[i] && state.bullets[i].hitsRemaining > 0) state.bullets[i].hitsRemaining -= 1;
        else {
          state.bullets.splice(i, 1);
          consumed = true;
        }
        break;
      }
    }
    if (consumed || !state.bullets[i]) continue;
    for (let j = state.floatingPets.length - 1; j >= 0; j -= 1) {
      if (rectsOverlap(state.bullets[i], previewPetHitbox(state.floatingPets[j]))) {
        state.floatingPets.splice(j, 1);
        if (state.bullets[i] && state.bullets[i].hitsRemaining > 0) state.bullets[i].hitsRemaining -= 1;
        else state.bullets.splice(i, 1);
        break;
      }
    }
  }

  filterInPlace(state.bullets, (bullet) => bullet.x < state.width + 40);
  filterInPlace(state.obstacles, (item) => item.x + item.width > -40);
  filterInPlace(state.clouds, (item) => item.x + item.width > -40);
  filterInPlace(state.floatingPets, (item) => item.x + item.width > -40);
  filterInPlace(state.enemies, (item) => item.x + item.width > -60);
  filterInPlace(state.wetTrail, (item) => item.life > 0 && item.x + item.width > -20);
}

function drawPreviewSkylineLayer(color, speedFactor, minHeight, maxHeight, widthScale) {
  homePreviewCtx.fillStyle = color;
  const wrap = homePreviewState.width + 140;
  for (let i = 0; i < 8; i += 1) {
    const width = Math.round(34 + (i % 4) * 12 * widthScale);
    const height = Math.round(minHeight + (i % 5) * ((maxHeight - minHeight) / 4));
    let x = Math.round((i * 56 - homePreviewState.distance * speedFactor * 10) % wrap) - 60;
    if (x + width < -20) x += wrap;
    const y = homePreviewState.groundY - height;
    homePreviewCtx.fillRect(x, y, width, height);
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        homePreviewCtx.fillStyle = color === "#141414" || color === "#222222" ? "#f0f0f0" : "#7d7d7d";
        homePreviewCtx.fillRect(x + 6 + col * 11, y + 10 + row * 16, 5, 7);
      }
    }
    homePreviewCtx.fillStyle = color;
  }
}

function drawPreviewCloud(cloud) {
  homePreviewCtx.save();
  homePreviewCtx.fillStyle = previewIsNight() ? "#cfcfcf" : "#ffffff";
  homePreviewCtx.strokeStyle = "#111111";
  homePreviewCtx.lineWidth = 2;
  homePreviewCtx.fillRect(cloud.x + 8, cloud.y + 14, 18, 12);
  homePreviewCtx.fillRect(cloud.x + 22, cloud.y + 6, 22, 18);
  homePreviewCtx.fillRect(cloud.x + 40, cloud.y + 2, 24, 20);
  homePreviewCtx.fillRect(cloud.x + 56, cloud.y + 8, 18, 14);
  homePreviewCtx.fillRect(cloud.x + 16, cloud.y + 22, Math.max(22, cloud.width - 32), 8);
  homePreviewCtx.restore();
}

function drawPreviewObstacle(obstacle) {
  homePreviewCtx.save();
  homePreviewCtx.strokeStyle = "#111111";
  homePreviewCtx.fillStyle = "#e0e0e0";
  homePreviewCtx.lineWidth = 2;
  if (obstacle.type === "car" && carImage.complete && carImage.naturalWidth > 0) {
    homePreviewCtx.save();
    if (previewIsNight()) homePreviewCtx.filter = "invert(1)";
    homePreviewCtx.translate(obstacle.x + obstacle.width, obstacle.y + 16);
    homePreviewCtx.scale(-1, 1);
    homePreviewCtx.drawImage(
      carImage,
      CAR_IMAGE_BOUNDS.sx,
      CAR_IMAGE_BOUNDS.sy,
      CAR_IMAGE_BOUNDS.sw,
      CAR_IMAGE_BOUNDS.sh,
      0,
      0,
      136,
      88
    );
    homePreviewCtx.restore();
  } else if (obstacle.type === "car") {
    homePreviewCtx.save();
    if (previewIsNight()) homePreviewCtx.filter = "invert(1)";
    homePreviewCtx.translate(obstacle.x + obstacle.width, obstacle.y);
    homePreviewCtx.scale(-1, 1);
    homePreviewCtx.fillRect(24, 26, 112, 46);
    homePreviewCtx.strokeRect(24, 26, 112, 46);
    homePreviewCtx.fillRect(56, 0, 52, 32);
    homePreviewCtx.strokeRect(56, 0, 52, 32);
    homePreviewCtx.fillRect(36, 74, 24, 24);
    homePreviewCtx.fillRect(110, 74, 24, 24);
    homePreviewCtx.restore();
  } else if (obstacle.type === "bike" && bikeImage.complete && bikeImage.naturalWidth > 0) {
    homePreviewCtx.save();
    if (previewIsNight()) homePreviewCtx.filter = "invert(1)";
    homePreviewCtx.translate(obstacle.x + 106, obstacle.y - 6);
    homePreviewCtx.scale(-1, 1);
    homePreviewCtx.drawImage(bikeImage, 0, 0, 98, 98);
    homePreviewCtx.restore();
  } else if (obstacle.type === "scooter" && scooterImage.complete && scooterImage.naturalWidth > 0) {
    homePreviewCtx.save();
    if (previewIsNight()) homePreviewCtx.filter = "invert(1)";
    homePreviewCtx.translate(obstacle.x + 90, obstacle.y + 8);
    homePreviewCtx.scale(-1, 1);
    homePreviewCtx.drawImage(
      scooterImage,
      SCOOTER_IMAGE_BOUNDS.sx,
      SCOOTER_IMAGE_BOUNDS.sy,
      SCOOTER_IMAGE_BOUNDS.sw,
      SCOOTER_IMAGE_BOUNDS.sh,
      0,
      0,
      76,
      118
    );
    homePreviewCtx.restore();
  } else if (obstacle.type === "scooter") {
    homePreviewCtx.save();
    if (previewIsNight()) homePreviewCtx.filter = "invert(1)";
    homePreviewCtx.translate(obstacle.x + obstacle.width, obstacle.y);
    homePreviewCtx.scale(-1, 1);
    const riderX = 46;
    homePreviewCtx.fillRect(14, obstacle.height - 22, 24, 24);
    homePreviewCtx.fillRect(obstacle.width - 38, obstacle.height - 22, 24, 24);
    homePreviewCtx.beginPath();
    homePreviewCtx.moveTo(26, obstacle.height - 10);
    homePreviewCtx.lineTo(riderX, 32);
    homePreviewCtx.lineTo(obstacle.width - 26, obstacle.height - 10);
    homePreviewCtx.stroke();
    homePreviewCtx.fillRect(riderX - 10, 8, 20, 20);
    homePreviewCtx.strokeRect(riderX - 10, 8, 20, 20);
    homePreviewCtx.fillRect(riderX - 8, 32, 16, 26);
    homePreviewCtx.strokeRect(riderX - 8, 32, 16, 26);
    homePreviewCtx.fillRect(obstacle.width - 22, 24, 4, 32);
    homePreviewCtx.restore();
  } else {
    const riderX = obstacle.x + (obstacle.type === "bike" ? 58 : 46);
    homePreviewCtx.fillRect(obstacle.x + 14, obstacle.y + obstacle.height - 22, 24, 24);
    homePreviewCtx.fillRect(obstacle.x + obstacle.width - 38, obstacle.y + obstacle.height - 22, 24, 24);
    homePreviewCtx.beginPath();
    homePreviewCtx.moveTo(obstacle.x + 26, obstacle.y + obstacle.height - 10);
    homePreviewCtx.lineTo(riderX, obstacle.y + 32);
    homePreviewCtx.lineTo(obstacle.x + obstacle.width - 26, obstacle.y + obstacle.height - 10);
    homePreviewCtx.stroke();
    homePreviewCtx.fillRect(riderX - 10, obstacle.y + 8, 20, 20);
    homePreviewCtx.strokeRect(riderX - 10, obstacle.y + 8, 20, 20);
    homePreviewCtx.fillRect(riderX - 8, obstacle.y + 32, 16, 26);
    homePreviewCtx.strokeRect(riderX - 8, obstacle.y + 32, 16, 26);
    if (obstacle.type === "scooter") homePreviewCtx.fillRect(obstacle.x + obstacle.width - 22, obstacle.y + 24, 4, 32);
  }
  homePreviewCtx.restore();
}

function drawPreviewEnemy(enemy) {
  homePreviewCtx.save();
  homePreviewCtx.strokeStyle = "#111111";
  homePreviewCtx.fillStyle = "#f2f2f2";
  homePreviewCtx.lineWidth = 2;
  homePreviewCtx.fillRect(enemy.x + 10, enemy.y + 10, 48, 44);
  homePreviewCtx.strokeRect(enemy.x + 10, enemy.y + 10, 48, 44);
  homePreviewCtx.fillRect(enemy.x + 4, enemy.y + 4, 14, 14);
  homePreviewCtx.fillRect(enemy.x + 50, enemy.y + 4, 14, 14);
  homePreviewCtx.strokeRect(enemy.x + 4, enemy.y + 4, 14, 14);
  homePreviewCtx.strokeRect(enemy.x + 50, enemy.y + 4, 14, 14);
  homePreviewCtx.fillStyle = "#111111";
  homePreviewCtx.fillRect(enemy.x + 22, enemy.y + 26, 8, 8);
  homePreviewCtx.fillRect(enemy.x + 40, enemy.y + 26, 8, 8);
  homePreviewCtx.fillRect(enemy.x + 28, enemy.y + 42, 16, 6);
  homePreviewCtx.restore();
}

function drawPreviewPet(pet) {
  homePreviewCtx.save();
  homePreviewCtx.strokeStyle = "#111111";
  homePreviewCtx.fillStyle = "#f5f5f5";
  homePreviewCtx.lineWidth = 2;
  homePreviewCtx.fillRect(pet.x + 20, pet.y + 10, 44, 28);
  homePreviewCtx.strokeRect(pet.x + 20, pet.y + 10, 44, 28);
  homePreviewCtx.strokeRect(pet.x + 12, pet.y + 2, 60, 44);
  if (pet.type === "cat") {
    homePreviewCtx.fillRect(pet.x + 22, pet.y - 4, 10, 12);
    homePreviewCtx.fillRect(pet.x + 52, pet.y - 4, 10, 12);
  } else {
    homePreviewCtx.fillRect(pet.x + 12, pet.y + 14, 10, 16);
    homePreviewCtx.fillRect(pet.x + 62, pet.y + 14, 10, 16);
  }
  homePreviewCtx.fillStyle = "#111111";
  homePreviewCtx.fillRect(pet.x + 34, pet.y + 20, 4, 4);
  homePreviewCtx.fillRect(pet.x + 46, pet.y + 20, 4, 4);
  homePreviewCtx.fillRect(pet.x + 39, pet.y + 30, 8, 4);
  homePreviewCtx.restore();
}

function drawPreviewCharacter() {
  const rect = previewPlayerRect();
  const image = previewCharacterImage(previewCharacter().id);
  const night = previewIsNight();
  if (previewCharacter().id === "astronaut") {
    // Red trail from live game.
  } else if (previewCharacter().id === "flipfish") {
    // Splash trail is handled in the wet trail draw.
  }
  if (image && image.complete && image.naturalWidth > 0) {
    homePreviewCtx.save();
    if (previewCharacter().id === "flipfish") {
      homePreviewCtx.translate(rect.x + rect.width * 0.5, rect.y + rect.height * 0.5);
      homePreviewCtx.rotate(homePreviewState.player.flipAngle);
      if (night) homePreviewCtx.filter = "invert(1)";
      homePreviewCtx.drawImage(image, -60, -74, 120, 148);
    } else if (previewCharacter().id === "robot") {
      if (night) homePreviewCtx.filter = "invert(1)";
      homePreviewCtx.drawImage(image, rect.x - 12, rect.y - 12, 124, 154);
    } else {
      if (night) homePreviewCtx.filter = "invert(1)";
      homePreviewCtx.drawImage(image, rect.x - 10, rect.y - 10, 120, 150);
    }
    homePreviewCtx.restore();
  }
  if (homePreviewState.player.kickTimer > 0) {
    homePreviewCtx.fillStyle = "#111111";
    homePreviewCtx.fillRect(rect.x + 64, rect.y + rect.height - 14, 30, 8);
  }
}

function drawHomePreview() {
  const state = homePreviewState;
  const day = !previewIsNight();
  const sky = day ? "#f7f7f7" : "#080808";
  const haze = day ? "#e6e6e6" : "#171717";
  const ink = day ? "#101010" : "#efefef";
  const mid = day ? "#bbbbbb" : "#222222";
  const far = day ? "#cfcfcf" : "#141414";

  homePreviewCtx.clearRect(0, 0, state.width, state.height);
  homePreviewCtx.fillStyle = sky;
  homePreviewCtx.fillRect(0, 0, state.width, state.height);
  homePreviewCtx.fillStyle = haze;
  homePreviewCtx.fillRect(0, 0, state.width, 110);

  if (day) {
    homePreviewCtx.fillStyle = "#f4f4f4";
    homePreviewCtx.fillRect(state.width - 54, 20, 26, 26);
  } else {
    homePreviewCtx.fillStyle = "#f0f0f0";
    homePreviewCtx.fillRect(state.width - 54, 20, 26, 26);
    homePreviewCtx.fillStyle = "#080808";
    homePreviewCtx.fillRect(state.width - 44, 20, 20, 26);
  }

  drawPreviewSkylineLayer(far, 0.18, 44, 92, 0.9);
  drawPreviewSkylineLayer(mid, 0.35, 66, 132, 1.2);

  homePreviewCtx.fillStyle = day ? "#d4d4d4" : "#121212";
  homePreviewCtx.fillRect(0, state.groundY, state.width, state.height - state.groundY);
  homePreviewCtx.fillStyle = ink;
  for (let i = 0; i < state.width + 60; i += 66) {
    const stripeX = ((i - state.distance * 7) % (state.width + 60)) - 44;
    homePreviewCtx.fillRect(stripeX, state.groundY - 24, 32, 24);
  }

  state.clouds.forEach(drawPreviewCloud);
  state.wetTrail.forEach((drop) => {
    homePreviewCtx.save();
    homePreviewCtx.globalAlpha = drop.life / 26;
    homePreviewCtx.fillStyle = drop.color || (previewIsNight() ? "#cfd8dc" : "#6f8d92");
    homePreviewCtx.fillRect(drop.x, drop.y, drop.width, drop.vy ? 8 : 6);
    homePreviewCtx.restore();
  });
  state.obstacles.forEach(drawPreviewObstacle);
  state.floatingPets.forEach(drawPreviewPet);
  state.enemies.forEach(drawPreviewEnemy);
  state.bullets.forEach((bullet) => {
    homePreviewCtx.fillStyle = previewIsNight() ? "#ffffff" : "#111111";
    homePreviewCtx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  });
  drawPreviewCharacter();

  homePreviewCtx.fillStyle = previewIsNight() ? "rgba(10,10,10,0.78)" : "rgba(255,255,255,0.78)";
  homePreviewCtx.fillRect(10, 10, 144, 58);
  homePreviewCtx.fillStyle = previewIsNight() ? "#f2f2f2" : "#111111";
  homePreviewCtx.font = "bold 14px monospace";
  homePreviewCtx.fillText(`DIST ${Math.floor(state.distance)}m`, 18, 32);
  homePreviewCtx.fillText(previewCharacter().name.toUpperCase(), 18, 54);
}

function registerBlast() {
  if (world.rapidShots > 0) {
    return;
  }
  world.rapidCharge += 1;
  if (world.rapidCharge >= 3) {
    world.rapidCharge = 0;
    world.rapidShots = 200;
  }
}

function cycleCharacter(direction) {
  characterIndex = (characterIndex + direction + characters.length) % characters.length;
  renderShopUi();
  resetHomePreviewState(viewedCharacter().id);
}

function cycleWeapon() {
  weaponIndex = (weaponIndex + 1) % weapons.length;
  renderShopUi();
}

function handleCharacterAction() {
  const viewed = viewedCharacter();
  if (!ownsCharacter(viewed.id)) {
    if (playerData.bankCoins < viewed.price) {
      return;
    }
    playerData.bankCoins -= viewed.price;
    playerData.unlockedCharacters.push(viewed.id);
  }

  playerData.selectedCharacter = viewed.id;
  savePlayerData();
  renderShopUi();
  updateHud();
}

function handleWeaponAction() {
  const viewedWeapon = weapons[weaponIndex];
  if (!ownsWeapon(viewedWeapon.id)) {
    if (playerData.bankCoins < viewedWeapon.price) {
      return;
    }
    playerData.bankCoins -= viewedWeapon.price;
    playerData.ownedWeapons.push(viewedWeapon.id);
    playerData.selectedWeapon = viewedWeapon.id;
  } else {
    playerData.selectedWeapon = playerData.selectedWeapon === viewedWeapon.id ? "blaster" : viewedWeapon.id;
  }
  savePlayerData();
  renderShopUi();
  updateHud();
}

function updateBestScore() {
  if (world.distance > world.bestScore) {
    world.bestScore = Math.floor(world.distance);
    localStorage.setItem(HIGH_SCORE_KEY, String(world.bestScore));
  }
}

function resetHighScore() {
  world.bestScore = 0;
  localStorage.setItem(HIGH_SCORE_KEY, "0");
  updateHud();
}

function updateHud() {
  const best = `${Math.floor(world.bestScore)} m`;
  distanceEl.textContent = `${Math.floor(world.distance)} m`;
  bestScoreEl.textContent = best;
  coinsEl.textContent = String(world.coins);
  bankCoinsEl.textContent = String(playerData.bankCoins);
  homeHighScoreEl.textContent = best;
  killsEl.textContent = String(world.kills);
  syncThemeUi();
}

function ensureAudio() {
  if (audio.context) {
    return;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return;
  }
  audio.context = new AudioCtx();
  audio.master = audio.context.createGain();
  audio.master.gain.value = 0.18;
  audio.master.connect(audio.context.destination);
}

function tone(freq, start, duration, type, volume, endFreq = freq) {
  if (!audio.context || audio.muted) {
    return;
  }
  const osc = audio.context.createOscillator();
  const gain = audio.context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.linearRampToValueAtTime(endFreq, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(start);
  osc.stop(start + duration);
}

function noise(start, duration, volume) {
  if (!audio.context || audio.muted) {
    return;
  }
  const buffer = audio.context.createBuffer(1, audio.context.sampleRate * duration, audio.context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const source = audio.context.createBufferSource();
  const gain = audio.context.createGain();
  source.buffer = buffer;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(gain);
  gain.connect(audio.master);
  source.start(start);
}

function playMusicStep() {
  if (!audio.context || audio.muted || world.screen !== "playing" || world.gameOver) {
    return;
  }
  const now = audio.context.currentTime + 0.02;
  const lead = [440, 523.25, 659.25, 523.25, 392, 523.25, 659.25, 783.99];
  const bass = [110, 110, 146.83, 146.83, 98, 98, 130.81, 130.81];
  tone(lead[audio.step % lead.length], now, 0.18, "square", 0.03);
  tone(bass[audio.step % bass.length], now, 0.26, "triangle", 0.045);
  audio.step += 1;
}

function startMusic() {
  ensureAudio();
  if (!audio.context || audio.started) {
    return;
  }
  audio.started = true;
  window.setInterval(playMusicStep, 190);
}

async function unlockAudio() {
  ensureAudio();
  if (!audio.context) {
    return;
  }
  if (audio.context.state === "suspended") {
    await audio.context.resume();
  }
  startMusic();
}

function toggleAudio() {
  ensureAudio();
  audio.muted = !audio.muted;
  updateAudioButtons();
  if (audio.context) {
    audio.master.gain.value = audio.muted ? 0.0001 : 0.18;
  }
  if (!audio.muted) {
    unlockAudio();
  }
}

function playJumpSound() {
  if (audio.context && !audio.muted) tone(260, audio.context.currentTime, 0.12, "square", 0.05, 420);
}

function playShootSound() {
  if (audio.context && !audio.muted) tone(820, audio.context.currentTime, 0.05, "square", 0.035, 520);
}

function playKickSound() {
  if (audio.context && !audio.muted) {
    const now = audio.context.currentTime;
    tone(180, now, 0.08, "triangle", 0.06, 90);
    noise(now, 0.06, 0.025);
  }
}

function playExplodeSound() {
  if (audio.context && !audio.muted) {
    const now = audio.context.currentTime;
    tone(180, now, 0.08, "sawtooth", 0.04, 120);
    tone(110, now + 0.03, 0.15, "triangle", 0.045, 52);
    noise(now, 0.1, 0.018);
    noise(now + 0.04, 0.18, 0.022);
  }
}

function playHurtSound() {
  if (audio.context && !audio.muted) {
    const now = audio.context.currentTime;
    tone(190, now, 0.1, "square", 0.05, 120);
    tone(130, now + 0.05, 0.14, "triangle", 0.04, 80);
  }
}

function playGameOverSound() {
  if (audio.context && !audio.muted) {
    const now = audio.context.currentTime;
    tone(220, now, 0.22, "square", 0.05, 110);
    tone(164.81, now + 0.12, 0.3, "triangle", 0.04, 82.41);
  }
}

function playGrenadeSound() {
  if (audio.context && !audio.muted) tone(320, audio.context.currentTime, 0.06, "triangle", 0.05, 180);
}

function playFishSplashSound() {
  if (audio.context && !audio.muted) {
    const now = audio.context.currentTime;
    tone(420, now, 0.05, "triangle", 0.04, 300);
    noise(now, 0.12, 0.02);
  }
}

function showHomeScreen() {
  if (autoHomeTimer) {
    window.clearTimeout(autoHomeTimer);
    autoHomeTimer = null;
  }
  if (world.screen === "buyback") {
    overlay.classList.add("hidden");
    world.screen = "playing";
    world.gameOver = false;
    return;
  }
  if (world.screen === "portalIntro") {
    showWheelOverlay();
    return;
  }
  world.screen = "home";
  world.gameOver = true;
  world.winCelebrating = false;
  overlay.classList.add("hidden");
  homeScreen.classList.remove("hidden");
  gameHud.classList.add("hidden");
  renderShopUi();
  resetHomePreviewState(viewedCharacter().id);
  updateHud();
  homeScreen.scrollIntoView({ behavior: "smooth", block: "start" });
}

function skipToLevel2FromHome() {
  unlockAudio();
  world.screen = "playing";
  homeScreen.classList.add("hidden");
  gameHud.classList.remove("hidden");
  resetGame();
  startLevel2();
  canvas.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startGame() {
  if (world.screen === "buyback") {
    if (playerData.bankCoins >= 100 && world.lives < world.maxLives) {
      playerData.bankCoins -= 100;
      world.lives += 1;
      savePlayerData();
      updateHud();
      overlayMessage.textContent = `Buy back hearts for 100 coins each before you enter the portal. Hearts: ${world.lives}/${world.maxLives}. Bank: ${playerData.bankCoins}`;
    }
    return;
  }
  if (world.screen === "portalIntro") {
    startLevel2();
    return;
  }
  if (world.screen === "wheel") {
    spinHeartWheel();
    return;
  }
  unlockAudio();
  world.screen = "playing";
  homeScreen.classList.add("hidden");
  gameHud.classList.remove("hidden");
  resetGame();
  canvas.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetGame() {
  if (autoHomeTimer) {
    window.clearTimeout(autoHomeTimer);
    autoHomeTimer = null;
  }
  world.scrollSpeed = 6.8;
  world.distance = 0;
  world.kills = 0;
  world.coins = 0;
  world.lives = world.maxLives;
  world.grenades = playerData.selectedWeapon === "grenade" ? 3 : 0;
  world.rapidCharge = 0;
  world.rapidShots = 0;
  world.obstacleTimer = 42;
  world.cloudTimer = 110;
  world.floatingPetTimer = 160;
  world.enemyTimer = 96;
  world.gameOver = false;
  world.flashTimer = 0;
  world.portal = null;
  world.finishLine = null;
  world.level = 1;
  world.winCelebrating = false;
  world.heartShopShown = false;
  player.y = world.groundY - player.height;
  player.velY = 0;
  player.isGrounded = true;
  player.crouching = false;
  player.shootCooldown = 0;
  player.kickCooldown = 0;
  player.kickTimer = 0;
  player.invulnerableTimer = 0;
  player.flipAngle = 0;
  player.flipDir = 1;
  bullets.length = 0;
  obstacles.length = 0;
  enemies.length = 0;
  clouds.length = 0;
  floatingPets.length = 0;
  splashes.length = 0;
  kickedCars.length = 0;
  heartBursts.length = 0;
  wetTrail.length = 0;
  grenadeProjectiles.length = 0;
  confettiPieces.length = 0;
  overlay.classList.add("hidden");
  restartButton.textContent = "Restart Run";
  menuButton.textContent = "Back to Home";
  updateHud();
}

function showBuybackOverlay() {
  world.screen = "buyback";
  world.gameOver = true;
  overlay.classList.remove("hidden");
  overlayTitle.textContent = "Buy Hearts Back";
  overlayMessage.textContent = `Buy back hearts for 100 coins each before you enter the portal. Hearts: ${world.lives}/${world.maxLives}. Bank: ${playerData.bankCoins}`;
  restartButton.textContent = "Buy 1 Heart";
  menuButton.textContent = "Continue";
}

function showPortalIntro() {
  world.screen = "portalIntro";
  world.gameOver = true;
  overlay.classList.remove("hidden");
  overlayTitle.textContent = "Portal Story";
  overlayMessage.textContent = "Level 2 is deep space. Controls are Up and Down to move, Forward to shoot, and Shift for granaids. The city has broken loose and now cars, bikes, and scooters drift through zero gravity while comets and UFOs cut across your path. Press Start Level 2 or Skip to go to the heart wheel.";
  restartButton.textContent = "Start Level 2";
  menuButton.textContent = "Skip";
}

function showWheelOverlay() {
  world.screen = "wheel";
  world.gameOver = true;
  world.wheelReward = null;
  world.wheelVelocity = 0;
  world.wheelSpinning = false;
  overlay.classList.remove("hidden");
  overlayTitle.textContent = "Chance Wheel";
  overlayMessage.textContent = "Press Space to spin for extra hearts. There is a chance for 0, 1, 2, or 3 hearts, with the bigger rewards being rarer.";
  restartButton.textContent = "Press Space";
  menuButton.textContent = "Back";
}

function spinHeartWheel() {
  if (world.wheelSpinning) {
    return;
  }
  world.wheelSpinning = true;
  world.wheelReward = null;
  world.wheelVelocity = 0.42 + Math.random() * 0.14;
  const roll = Math.random();
  const hearts = roll < 0.55 ? 0 : roll < 0.8 ? 1 : roll < 0.95 ? 2 : 3;
  world.wheelReward = hearts;
  window.setTimeout(() => {
    world.wheelVelocity = 0;
    world.wheelSpinning = false;
    world.maxLives = Math.max(world.maxLives, world.lives + hearts);
    world.lives += hearts;
    startLevel2();
  }, 2600);
}

function startLevel2() {
  if (autoHomeTimer) {
    window.clearTimeout(autoHomeTimer);
    autoHomeTimer = null;
  }
  world.level = 2;
  world.screen = "playing";
  world.gameOver = false;
  world.distance = 0;
  world.scrollSpeed = 7.6;
  world.portal = null;
  world.finishLine = null;
  world.winCelebrating = false;
  world.heartShopShown = true;
  world.obstacleTimer = 40;
  world.enemyTimer = 48;
  world.cloudTimer = 999999;
  world.floatingPetTimer = 999999;
  player.y = 260;
  player.velY = 0;
  player.crouching = false;
  player.isGrounded = false;
  bullets.length = 0;
  obstacles.length = 0;
  enemies.length = 0;
  clouds.length = 0;
  floatingPets.length = 0;
  splashes.length = 0;
  kickedCars.length = 0;
  wetTrail.length = 0;
  grenadeProjectiles.length = 0;
  confettiPieces.length = 0;
  overlay.classList.add("hidden");
  restartButton.textContent = "Restart Run";
  menuButton.textContent = "Back to Home";
  updateHud();
}

function currentPlayerHeight() {
  return player.crouching ? player.crouchHeight : player.height;
}

function playerRect() {
  const height = currentPlayerHeight();
  return { x: player.x, y: player.y + (player.height - height), width: player.width, height };
}

function playerHitbox() {
  const rect = playerRect();
  return { x: rect.x + 18, y: rect.y + 10, width: rect.width - 34, height: rect.height - 14 };
}

function obstacleHitbox(obstacle) {
  if (obstacle.type === "car") {
    return { x: obstacle.x + 24, y: obstacle.y + 18, width: obstacle.width - 40, height: obstacle.height - 24 };
  }
  return { x: obstacle.x + 18, y: obstacle.y + 10, width: obstacle.width - 36, height: obstacle.height - 12 };
}

function enemyHitbox(enemy) {
  return { x: enemy.x + 12, y: enemy.y + 10, width: enemy.width - 24, height: enemy.height - 20 };
}

function petHitbox(pet) {
  return { x: pet.x + 12, y: pet.y + 8, width: pet.width - 24, height: pet.height - 16 };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function queueJump() {
  if (world.screen === "playing") input.jumpQueued = true;
}

window.addEventListener("keydown", (event) => {
  if (world.screen === "wheel" && event.code === "Space") {
    event.preventDefault();
    spinHeartWheel();
    return;
  }
  if (event.code === "Space") {
    event.preventDefault();
    unlockAudio();
    if (world.screen === "home") {
      startGame();
      return;
    }
    queueJump();
  }
  if (event.code === "ArrowUp" || event.code === "KeyW") input.up = true;
  if (event.code === "ArrowDown" || event.code === "KeyS") input.crouch = true;
  if (event.code === "ArrowRight" || event.code === "KeyD") input.shoot = true;
  if (event.code === "ArrowLeft" || event.code === "KeyA") input.kickQueued = true;
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") input.grenadeQueued = true;
  if (world.screen !== "home" && world.gameOver && event.code === "Enter") startGame();
});

window.addEventListener("keyup", (event) => {
  if (event.code === "ArrowUp" || event.code === "KeyW") input.up = false;
  if (event.code === "ArrowDown" || event.code === "KeyS") input.crouch = false;
  if (event.code === "ArrowRight" || event.code === "KeyD") input.shoot = false;
});

playButton.addEventListener("click", startGame);
resetHighScoreButton.addEventListener("click", resetHighScore);
skipLevelButton.addEventListener("click", skipToLevel2FromHome);
restartButton.addEventListener("click", startGame);
menuButton.addEventListener("click", showHomeScreen);
audioToggle.addEventListener("click", toggleAudio);
homeAudioToggle.addEventListener("click", toggleAudio);
goHomeButton.addEventListener("click", showHomeScreen);
prevCharacterButton.addEventListener("click", () => cycleCharacter(-1));
nextCharacterButton.addEventListener("click", () => cycleCharacter(1));
characterActionButton.addEventListener("click", handleCharacterAction);
weaponCycleButton.addEventListener("click", cycleWeapon);
weaponActionButton.addEventListener("click", handleWeaponAction);
themeToggle.addEventListener("click", () => {
  const night = document.body.classList.toggle("theme-night");
  document.body.classList.toggle("theme-day", !night);
  syncThemeUi();
});
homeThemeToggle.addEventListener("click", () => {
  const night = document.body.classList.toggle("theme-night");
  document.body.classList.toggle("theme-day", !night);
  syncThemeUi();
});

function spawnObstacle() {
  const kind = obstacleKinds[Math.floor(Math.random() * obstacleKinds.length)];
  const y = world.level === 2 ? 100 + Math.random() * 360 : world.groundY - kind.height;
  obstacles.push({
    type: kind.name,
    x: world.width + 80,
    y,
    width: kind.width,
    height: kind.height,
    scored: false,
    spin: 0,
    spinSpeed: world.level === 2 ? (Math.random() - 0.5) * 0.08 : 0,
  });
}

function spawnCloud() {
  clouds.push({ x: world.width + 100, y: 240 + Math.random() * 120, width: 120 + Math.random() * 70, height: 36 + Math.random() * 18 });
}

function spawnFloatingPet() {
  const animal = Math.random() > 0.5 ? "cat" : "dog";
  floatingPets.push({ type: animal, x: world.width + 90, y: 292 + Math.random() * 110, width: 82, height: 56 });
}

function spawnEnemy() {
  enemies.push({
    kind: world.level === 2 ? (Math.random() > 0.5 ? "comet" : "ufo") : "weird",
    x: world.width + 80,
    y: world.level === 2 ? 80 + Math.random() * 420 : world.groundY - 150 - Math.random() * 120,
    width: 68,
    height: 68,
    bob: Math.random() * Math.PI * 2,
    trail: [],
  });
}

function shootBullet() {
  const rect = playerRect();
  const robot = currentCharacter().id === "robot";
  bullets.push({
    x: robot ? rect.x + 86 : rect.x + 88,
    y: robot ? rect.y + 26 : player.crouching ? rect.y + 40 : rect.y + 58,
    width: 18,
    height: 5,
    speed: 15,
    hitsRemaining: robot ? 1 : 0,
  });
}

function throwGrenade() {
  if (world.grenades <= 0) return;
  const rect = playerRect();
  world.grenades -= 1;
  grenadeProjectiles.push({ x: rect.x + 90, y: rect.y + 32, vx: 8.8, vy: -10.5, radius: 12, timer: 70 });
  playGrenadeSound();
}

function awardCoins(amount) {
  world.coins += amount;
  playerData.bankCoins += amount;
  savePlayerData();
}

function makeSplash(x, y, intense = false) {
  const particles = [];
  const count = intense ? 22 : 16;
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * (intense ? 8 : 6),
      vy: (Math.random() - 0.8) * (intense ? 6 : 5),
      radius: 2 + Math.random() * 4,
    });
  }
  splashes.push({ life: 28, particles });
}

function spawnFishJumpSplash(x, y) {
  for (let i = 0; i < 8; i += 1) {
    wetTrail.push({
      x: x + (Math.random() - 0.5) * 28,
      y: y + (Math.random() - 0.5) * 8,
      width: 6 + Math.random() * 10,
      life: 24,
      color: "#84b6c7",
      vy: -1.8 - Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 1.8,
    });
  }
}

function spawnHeartBurst() {
  const baseX = world.width * 0.5 - 54 + world.lives * 40;
  const baseY = world.height - 34;
  for (let i = 0; i < 8; i += 1) {
    heartBursts.push({
      x: baseX + (Math.random() - 0.5) * 10,
      y: baseY + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 2.4,
      vy: -2.2 - Math.random() * 1.8,
      life: 26,
      size: 6 + Math.random() * 4,
    });
  }
}

function loseLife() {
  if (player.invulnerableTimer > 0 || world.gameOver) return;
  world.lives -= 1;
  player.invulnerableTimer = 110;
  world.flashTimer = 10;
  playHurtSound();
  spawnHeartBurst();
  if (world.lives <= 0) endGame();
}

function destroyEnemy(index) {
  const enemy = enemies[index];
  makeSplash(enemy.x + enemy.width * 0.5, enemy.y + enemy.height * 0.5, true);
  enemies.splice(index, 1);
  world.kills += 1;
  registerBlast();
  awardCoins(10);
  playExplodeSound();
}

function destroyPet(index) {
  const pet = floatingPets[index];
  makeSplash(pet.x + pet.width * 0.5, pet.y + pet.height * 0.5);
  floatingPets.splice(index, 1);
  world.kills += 1;
  registerBlast();
  awardCoins(10);
  playExplodeSound();
}

function destroyObstacle(index) {
  const obstacle = obstacles[index];
  makeSplash(obstacle.x + obstacle.width * 0.45, obstacle.y + obstacle.height * 0.55);
  obstacles.splice(index, 1);
  playExplodeSound();
}

function tryKick() {
  if (!player.isGrounded) return;
  const rect = playerRect();
  const robot = currentCharacter().id === "robot";
  const kickZone = { x: rect.x + rect.width - 8, y: rect.y + 36, width: robot ? 120 : 92, height: 40 };
  for (let i = obstacles.length - 1; i >= 0; i -= 1) {
    const obstacle = obstacles[i];
    if (obstacle.type !== "car") continue;
    if (rectsOverlap(kickZone, obstacleHitbox(obstacle))) {
      obstacles.splice(i, 1);
      awardCoins(5);
      kickedCars.push({ x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height, vx: 10.5, vy: -13.5, spin: 0, spinSpeed: 0.24 });
      makeSplash(obstacle.x + obstacle.width * 0.45, obstacle.y + obstacle.height * 0.55);
      playKickSound();
      player.kickTimer = 10;
      return;
    }
  }
  player.kickTimer = 6;
}

function applyPlayerPhysics() {
  const character = currentCharacter();
  if (world.level === 2) {
    const verticalSpeed = 6.5;
    if (input.up) player.y -= verticalSpeed;
    if (input.crouch) player.y += verticalSpeed;
    player.y = Math.max(40, Math.min(world.height - 150, player.y));
    player.crouching = false;
    player.velY = 0;
    if (player.shootCooldown > 0) player.shootCooldown -= 1;
    if (player.kickCooldown > 0) player.kickCooldown -= 1;
    if (player.invulnerableTimer > 0) player.invulnerableTimer -= 1;
    if (input.shoot && player.shootCooldown <= 0) {
      shootBullet();
      player.shootCooldown = world.rapidShots > 0 ? 5 : 14;
      if (world.rapidShots > 0) world.rapidShots -= 1;
      playShootSound();
    }
    if (input.grenadeQueued) {
      if (playerData.selectedWeapon === "grenade") throwGrenade();
      input.grenadeQueued = false;
    }
    input.kickQueued = false;
    input.jumpQueued = false;
    return;
  }
  player.crouching = input.crouch && player.isGrounded;
  if (input.jumpQueued && player.isGrounded) {
    player.velY = character.id === "robot" ? -24 : -21;
    player.isGrounded = false;
    if (character.id === "flipfish") {
      player.flipAngle = 0;
      player.flipDir *= -1;
      spawnFishJumpSplash(player.x + 44, player.y + player.height + 4);
      playFishSplashSound();
    } else {
      playJumpSound();
    }
  }
  input.jumpQueued = false;

  player.velY += world.gravity;
  player.y += player.velY;

  let standingSurface = world.groundY;
  let onCloud = false;
  const rect = playerRect();
  for (const cloud of clouds) {
    const horizontalOverlap = rect.x + rect.width > cloud.x + 16 && rect.x < cloud.x + cloud.width - 16;
    const wasAbove = rect.y + rect.height - player.velY <= cloud.y + 8;
    const landing = rect.y + rect.height >= cloud.y && rect.y + rect.height <= cloud.y + 18;
    if (horizontalOverlap && wasAbove && landing && player.velY >= 0) {
      standingSurface = Math.min(standingSurface, cloud.y);
      onCloud = true;
    }
  }

  const targetY = standingSurface - player.height;
  if (player.y >= targetY) {
    player.y = targetY;
    player.velY = 0;
    player.isGrounded = true;
  } else {
    player.isGrounded = false;
  }
  if (!onCloud && player.y + currentPlayerHeight() < world.groundY && player.velY !== 0) player.isGrounded = false;

  if (character.id === "flipfish") {
    if (!player.isGrounded) {
      player.flipAngle += 0.22 * player.flipDir;
    } else {
      player.flipAngle = 0;
    }
  }

  if (player.shootCooldown > 0) player.shootCooldown -= 1;
  if (player.kickCooldown > 0) player.kickCooldown -= 1;
  if (player.kickTimer > 0) player.kickTimer -= 1;
  if (player.invulnerableTimer > 0) player.invulnerableTimer -= 1;

  if (input.shoot && player.shootCooldown <= 0) {
    shootBullet();
    player.shootCooldown = world.rapidShots > 0 ? 5 : 14;
    if (world.rapidShots > 0) world.rapidShots -= 1;
    playShootSound();
  }
  if (input.kickQueued && player.kickCooldown <= 0) {
    tryKick();
    player.kickCooldown = 18;
  }
  input.kickQueued = false;
  if (input.grenadeQueued) {
    if (playerData.selectedWeapon === "grenade") throwGrenade();
    input.grenadeQueued = false;
  }
}

function resolveGrenades() {
  for (let i = grenadeProjectiles.length - 1; i >= 0; i -= 1) {
    const grenade = grenadeProjectiles[i];
    if (grenade.timer <= 0 || grenade.y >= world.groundY - 12) {
      makeSplash(grenade.x, grenade.y, true);
      playExplodeSound();
      for (let j = obstacles.length - 1; j >= 0; j -= 1) destroyObstacle(j);
      for (let j = enemies.length - 1; j >= 0; j -= 1) {
        const box = enemyHitbox(enemies[j]);
        const dx = box.x + box.width * 0.5 - grenade.x;
        const dy = box.y + box.height * 0.5 - grenade.y;
        if (dx * dx + dy * dy < 120 * 120) destroyEnemy(j);
      }
      for (let j = floatingPets.length - 1; j >= 0; j -= 1) {
        const box = petHitbox(floatingPets[j]);
        const dx = box.x + box.width * 0.5 - grenade.x;
        const dy = box.y + box.height * 0.5 - grenade.y;
        if (dx * dx + dy * dy < 120 * 120) destroyPet(j);
      }
      grenadeProjectiles.splice(i, 1);
    }
  }
}

function resolveBulletHits() {
  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    for (let j = enemies.length - 1; j >= 0; j -= 1) {
      if (rectsOverlap(bullets[i], enemyHitbox(enemies[j]))) {
        destroyEnemy(j);
        if (bullets[i] && bullets[i].hitsRemaining > 0) bullets[i].hitsRemaining -= 1;
        else bullets.splice(i, 1);
        break;
      }
    }
    if (!bullets[i]) continue;
    for (let j = floatingPets.length - 1; j >= 0; j -= 1) {
      if (rectsOverlap(bullets[i], petHitbox(floatingPets[j]))) {
        destroyPet(j);
        if (bullets[i] && bullets[i].hitsRemaining > 0) bullets[i].hitsRemaining -= 1;
        else bullets.splice(i, 1);
        break;
      }
    }
  }
}

function stompFloatingTarget(type, index) {
  player.velY = -11;
  if (type === "enemy") destroyEnemy(index);
  else destroyPet(index);
}

function resolvePlayerCollisions() {
  const rect = playerHitbox();
  const robot = currentCharacter().id === "robot";
  for (let i = 0; i < obstacles.length; i += 1) {
    if (rectsOverlap(rect, obstacleHitbox(obstacles[i]))) {
      obstacles.splice(i, 1);
      loseLife();
      return;
    }
  }
  for (let i = 0; i < enemies.length; i += 1) {
    if (rectsOverlap(rect, enemyHitbox(enemies[i]))) {
      if (robot && player.velY > 3 && rect.y + rect.height - 10 < enemies[i].y + 16) {
        stompFloatingTarget("enemy", i);
        return;
      }
      enemies.splice(i, 1);
      loseLife();
      return;
    }
  }
  for (let i = 0; i < floatingPets.length; i += 1) {
    if (rectsOverlap(rect, petHitbox(floatingPets[i]))) {
      if (robot && player.velY > 3 && rect.y + rect.height - 10 < floatingPets[i].y + 16) {
        stompFloatingTarget("pet", i);
        return;
      }
      floatingPets.splice(i, 1);
      loseLife();
      return;
    }
  }
  if (world.portal && (rectsOverlap(rect, world.portal) || world.portal.x + world.portal.width < rect.x + rect.width)) {
    showPortalIntro();
  }
}

function filterInPlace(items, predicate) {
  let write = 0;
  for (let i = 0; i < items.length; i += 1) {
    if (predicate(items[i])) {
      items[write] = items[i];
      write += 1;
    }
  }
  items.length = write;
}

function removeOffscreen() {
  filterInPlace(bullets, (bullet) => bullet.x < world.width + 40);
  filterInPlace(obstacles, (item) => item.x + item.width > -40);
  filterInPlace(clouds, (item) => item.x + item.width > -40);
  filterInPlace(floatingPets, (item) => item.x + item.width > -40);
  filterInPlace(enemies, (item) => item.x + item.width > -60);
  filterInPlace(splashes, (item) => item.life > 0);
  filterInPlace(kickedCars, (item) => item.x < world.width + 300 && item.y < world.height + 240);
  filterInPlace(heartBursts, (item) => item.life > 0);
  filterInPlace(wetTrail, (item) => item.life > 0 && item.x + item.width > -20);
  filterInPlace(grenadeProjectiles, (item) => item.x < world.width + 100 && item.y < world.height + 120);
}

function updateEntities() {
  world.scrollSpeed = Math.min(world.maxSpeed, world.scrollSpeed + 0.0018);
  world.distance += world.scrollSpeed * 0.12;
  world.obstacleTimer -= 1;
  world.cloudTimer -= 1;
  world.floatingPetTimer -= 1;
  world.enemyTimer -= 1;
  world.flashTimer = Math.max(0, world.flashTimer - 1);

  if (!world.portal && world.obstacleTimer <= 0) {
    spawnObstacle();
    world.obstacleTimer = 80 + Math.random() * 90;
  }
  if (world.level === 1 && world.cloudTimer <= 0) {
    spawnCloud();
    world.cloudTimer = 150 + Math.random() * 110;
  }
  if (world.level === 1 && !world.portal && world.floatingPetTimer <= 0) {
    spawnFloatingPet();
    world.floatingPetTimer = 180 + Math.random() * 90;
  }
  if (!world.portal && world.enemyTimer <= 0) {
    spawnEnemy();
    world.enemyTimer = 95 + Math.random() * 80;
  }

  bullets.forEach((bullet) => { bullet.x += bullet.speed; });
  obstacles.forEach((obstacle) => { obstacle.x -= world.scrollSpeed; });
  if (world.level === 2) {
    obstacles.forEach((obstacle) => {
      obstacle.spin += obstacle.spinSpeed;
    });
  }
  clouds.forEach((cloud) => { cloud.x -= world.scrollSpeed * 0.45; });
  floatingPets.forEach((pet) => { pet.x -= world.scrollSpeed * 1.05; });
  enemies.forEach((enemy) => {
    enemy.x -= world.level === 2 ? world.scrollSpeed * 2.1 : world.scrollSpeed * 1.25;
    enemy.bob += 0.09;
    if (world.level === 2) {
      enemy.y += Math.sin(enemy.bob) * 2.2;
      enemy.trail.push({
        x: enemy.x + enemy.width * 0.5,
        y: enemy.y + enemy.height * 0.5,
        life: 18,
        color: enemy.kind === "ufo" ? "#5aa6ff" : "#ff7a1a",
      });
      if (enemy.trail.length > 12) {
        enemy.trail.shift();
      }
    } else {
      enemy.y += Math.sin(enemy.bob) * 1.1;
    }
  });
  enemies.forEach((enemy) => {
    if (enemy.trail) {
      enemy.trail.forEach((node) => {
        node.life -= 1;
      });
      enemy.trail = enemy.trail.filter((node) => node.life > 0);
    }
  });
  kickedCars.forEach((car) => {
    car.x += car.vx;
    car.y += car.vy;
    car.vy += 0.72;
    car.spin += car.spinSpeed;
  });
  grenadeProjectiles.forEach((grenade) => {
    grenade.x += grenade.vx;
    grenade.y += grenade.vy;
    grenade.vy += 0.5;
    grenade.timer -= 1;
  });
  heartBursts.forEach((heart) => {
    heart.x += heart.vx;
    heart.y += heart.vy;
    heart.vy += 0.12;
    heart.life -= 1;
  });
  wetTrail.forEach((drop) => {
    drop.x -= world.scrollSpeed;
    drop.x += drop.vx || 0;
    drop.y += drop.vy || 0;
    if (drop.vy) {
      drop.vy += 0.08;
    }
    drop.life -= 1;
  });
  splashes.forEach((splash) => {
    splash.life -= 1;
    splash.particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.16;
    });
  });

  if (currentCharacter().id === "astronaut") {
    wetTrail.push({
      x: player.x + 18,
      y: player.y + player.height + 6,
      width: 14 + Math.random() * 8,
      life: 26,
      color: "#8f1414",
      vy: 0,
      vx: 0,
    });
  }

  if (world.level === 1 && !world.portal && world.distance >= world.portalThreshold - 50) {
    world.portal = { x: world.width + 180, y: world.groundY - 180, width: 110, height: 160 };
  }
  if (world.portal) world.portal.x -= world.scrollSpeed * 1.05;
  if (world.level === 2 && !world.finishLine && world.distance >= world.winThreshold - 120) {
    world.finishLine = { x: world.width + 160, y: world.height - 220, width: 120, height: 180 };
  }
  if (world.finishLine) {
    world.finishLine.x -= world.scrollSpeed * 1.05;
  }

  if (world.level === 1 && world.portal && !world.heartShopShown && world.lives < world.maxLives) {
    world.heartShopShown = true;
    showBuybackOverlay();
    return;
  }

  obstacles.forEach((obstacle) => {
    if (!obstacle.scored && obstacle.x + obstacle.width < player.x) {
      obstacle.scored = true;
      awardCoins(3);
    }
  });

  resolveGrenades();
  resolveBulletHits();
  removeOffscreen();
  resolvePlayerCollisions();
  if (world.level === 2 && world.finishLine) {
    const rect = playerRect();
    if (rectsOverlap(rect, world.finishLine) || world.finishLine.x + world.finishLine.width < rect.x + rect.width) {
      endGame("win");
      return;
    }
  }
  updateBestScore();
  updateHud();
  renderShopUi();
}

function endGame(reason = "death") {
  world.gameOver = true;
  world.flashTimer = 18;
  world.winCelebrating = reason === "win";
  if (reason === "death") playGameOverSound();
  updateBestScore();
  updateHud();
  overlay.classList.remove("hidden");
  if (reason === "portal") {
    overlayTitle.textContent = "Portal Reached";
    overlayMessage.textContent = `You made it to ${Math.floor(world.distance)} m and entered the portal. Coins earned this run: ${world.coins}.`;
  } else if (reason === "win") {
    confettiPieces.length = 0;
    for (let i = 0; i < 120; i += 1) {
      confettiPieces.push({
        x: Math.random() * world.width,
        y: -20 - Math.random() * world.height * 0.5,
        vx: (Math.random() - 0.5) * 5,
        vy: 2 + Math.random() * 5,
        size: 6 + Math.random() * 8,
        color: ["#ffffff", "#ff4d4d", "#4dd8ff", "#ffe066"][i % 4],
        spin: Math.random() * Math.PI,
      });
    }
    overlayTitle.textContent = "You Won";
    overlayMessage.textContent = `You reached the finish at ${Math.floor(world.distance)} m. Coins this run: ${world.coins}. Heading back home...`;
    if (autoHomeTimer) {
      window.clearTimeout(autoHomeTimer);
    }
    autoHomeTimer = window.setTimeout(() => {
      autoHomeTimer = null;
      showHomeScreen();
    }, 2600);
  } else {
    overlayTitle.textContent = "Run Over";
    overlayMessage.textContent = `Distance ${Math.floor(world.distance)} m. Weird things blasted: ${world.kills}. Coins this run: ${world.coins}. Best run: ${Math.floor(world.bestScore)} m.`;
  }
}

function drawBackground() {
  if (world.level === 2) {
    ctx.fillStyle = "#05070d";
    ctx.fillRect(0, 0, world.width, world.height);
    for (let i = 0; i < 140; i += 1) {
      const x = (i * 173 - world.distance * (i % 3 === 0 ? 6 : 3.4)) % (world.width + 80);
      const y = (i * 97 + (i % 5) * 31) % (world.height - 120);
      const size = i % 9 === 0 ? 4 : i % 3 === 0 ? 3 : 2;
      ctx.fillStyle = i % 8 === 0 ? "#9fc3ff" : i % 5 === 0 ? "#ffffff" : "#d8deef";
      ctx.globalAlpha = i % 7 === 0 ? 0.95 : 0.65;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#1a1f2b";
    ctx.fillRect(0, world.height - 90, world.width, 90);
    return;
  }
  const day = !worldIsNight();
  const sky = day ? "#f7f7f7" : "#080808";
  const haze = day ? "#e6e6e6" : "#171717";
  const ink = day ? "#101010" : "#efefef";
  const mid = day ? "#bbbbbb" : "#222222";
  const far = day ? "#cfcfcf" : "#141414";
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, world.width, world.height);
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, world.width, 210);
  if (day) {
    ctx.fillStyle = "#f4f4f4";
    ctx.beginPath();
    ctx.arc(world.width - 110, 110, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const angle = (Math.PI * 2 * i) / 8;
      const sx = world.width - 110 + Math.cos(angle) * 46;
      const sy = 110 + Math.sin(angle) * 46;
      const ex = world.width - 110 + Math.cos(angle) * 60;
      const ey = 110 + Math.sin(angle) * 60;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "#f0f0f0";
    ctx.beginPath();
    ctx.arc(world.width - 110, 110, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#080808";
    ctx.beginPath();
    ctx.arc(world.width - 96, 102, 32, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSkylineLayer(far, 0.18, 120, 235, 0.9);
  drawSkylineLayer(mid, 0.35, 165, 280, 1.3);
  ctx.fillStyle = day ? "#d4d4d4" : "#121212";
  ctx.fillRect(0, world.groundY, world.width, world.height - world.groundY);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(0, world.groundY, world.width, world.height - world.groundY);
  for (let i = 0; i < world.width + 160; i += 130) {
    const stripeX = ((i - world.distance * 7) % (world.width + 160)) - 80;
    ctx.fillStyle = day ? "#adadad" : "#1b1b1b";
    ctx.fillRect(stripeX, world.groundY - 42, 72, 42);
  }
  ctx.fillStyle = ink;
  for (let i = 0; i < world.width + 120; i += 110) {
    const poleX = ((i - world.distance * 5.5) % (world.width + 120)) - 20;
    ctx.fillRect(poleX, world.groundY - 110, 8, 110);
    ctx.fillRect(poleX - 6, world.groundY - 128, 20, 12);
  }
  ctx.fillStyle = day ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
  for (let y = 0; y < world.height; y += 6) ctx.fillRect(0, y, world.width, 1);
}

function drawSkylineLayer(color, speedFactor, minHeight, maxHeight, widthScale) {
  ctx.fillStyle = color;
  const wrap = world.width + 240;
  for (let i = 0; i < 18; i += 1) {
    const width = Math.round(56 + (i % 4) * 18 * widthScale);
    const height = Math.round(minHeight + (i % 5) * ((maxHeight - minHeight) / 4));
    let x = Math.round((i * 120 - world.distance * speedFactor * 10) % wrap) - 120;
    if (x + width < -40) {
      x += wrap;
    }
    const y = world.groundY - height;
    ctx.fillRect(x, y, width, height);
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        ctx.fillStyle = color === "#141414" || color === "#222222" ? "#f0f0f0" : "#7d7d7d";
        ctx.fillRect(x + 10 + col * 18, y + 18 + row * 28, 8, 12);
      }
    }
    ctx.fillStyle = color;
  }
}

function drawCloud(cloud) {
  ctx.save();
  ctx.fillStyle = worldIsNight() ? "#cfcfcf" : "#ffffff";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2;
  ctx.fillRect(cloud.x + 8, cloud.y + 16, 26, 18);
  ctx.fillRect(cloud.x + 24, cloud.y + 8, 32, 24);
  ctx.fillRect(cloud.x + 50, cloud.y + 4, 36, 28);
  ctx.fillRect(cloud.x + 78, cloud.y + 10, 32, 22);
  ctx.fillRect(cloud.x + 18, cloud.y + 28, cloud.width - 36, 10);
  ctx.strokeRect(cloud.x + 8, cloud.y + 16, 26, 18);
  ctx.strokeRect(cloud.x + 24, cloud.y + 8, 32, 24);
  ctx.strokeRect(cloud.x + 50, cloud.y + 4, 36, 28);
  ctx.strokeRect(cloud.x + 78, cloud.y + 10, 32, 22);
  ctx.strokeRect(cloud.x + 18, cloud.y + 28, cloud.width - 36, 10);
  ctx.restore();
}

function drawAstronaut(rect) {
  if (astronautImage.complete && astronautImage.naturalWidth > 0) {
    ctx.save();
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.drawImage(astronautImage, rect.x - 10, rect.y - 10, 120, 150);
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2;
  ctx.fillRect(rect.x + 20, rect.y + 2, 48, 46);
  ctx.strokeRect(rect.x + 20, rect.y + 2, 48, 46);
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(rect.x + 28, rect.y + 10, 32, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(rect.x + 28, rect.y + 54, 34, rect.height - 66);
  ctx.strokeRect(rect.x + 28, rect.y + 54, 34, rect.height - 66);
  ctx.fillRect(rect.x + 10, rect.y + 76, 16, 34);
  ctx.fillRect(rect.x + 64, rect.y + 76, 16, 34);
  ctx.fillRect(rect.x + 38, rect.y + rect.height - 4, 10, 18);
  ctx.fillRect(rect.x + 56, rect.y + rect.height - 4, 10, 18);
  ctx.strokeRect(rect.x + 10, rect.y + 76, 16, 34);
  ctx.strokeRect(rect.x + 64, rect.y + 76, 16, 34);
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(rect.x + 74, rect.y + 64, 32, 10);
}

function drawFlipFish(rect) {
  if (fishImage.complete && fishImage.naturalWidth > 0) {
    ctx.save();
    ctx.translate(rect.x + rect.width * 0.5, rect.y + rect.height * 0.5);
    ctx.rotate(player.flipAngle);
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.drawImage(fishImage, -60, -74, 120, 148);
    ctx.restore();
    return;
  }
  drawAstronaut(rect);
  ctx.fillStyle = "#9fbfc2";
  ctx.fillRect(rect.x + 4, rect.y + rect.height + 4, 28, 8);
  ctx.fillRect(rect.x + 30, rect.y + rect.height + 8, 26, 6);
}

function drawRobot(rect) {
  if (robotImage.complete && robotImage.naturalWidth > 0) {
    ctx.save();
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.drawImage(robotImage, rect.x - 12, rect.y - 12, 124, 154);
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#dedede";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2;
  ctx.fillRect(rect.x + 18, rect.y + 4, 52, 40);
  ctx.strokeRect(rect.x + 18, rect.y + 4, 52, 40);
  ctx.fillStyle = "#111111";
  ctx.fillRect(rect.x + 26, rect.y + 12, 36, 24);
  ctx.fillStyle = "#b2b2b2";
  ctx.fillRect(rect.x + 24, rect.y + 52, 38, rect.height - 64);
  ctx.strokeRect(rect.x + 24, rect.y + 52, 38, rect.height - 64);
  ctx.fillRect(rect.x + 6, rect.y + 78, 14, 30);
  ctx.fillRect(rect.x + 66, rect.y + 72, 26, 48);
  ctx.strokeRect(rect.x + 6, rect.y + 78, 14, 30);
  ctx.strokeRect(rect.x + 66, rect.y + 72, 26, 48);
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(rect.x + 72, rect.y + 30, 16, 56);
  ctx.fillRect(rect.x + 80, rect.y + 28, 22, 10);
  ctx.fillRect(rect.x + 36, rect.y + rect.height - 2, 12, 18);
  ctx.fillRect(rect.x + 56, rect.y + rect.height - 2, 12, 18);
}

function drawPlayer() {
  if (player.invulnerableTimer > 0 && player.invulnerableTimer % 8 < 4) return;
  const rect = playerRect();
  const character = currentCharacter().id;
  if (character === "robot") drawRobot(rect);
  else if (character === "flipfish") drawFlipFish(rect);
  else drawAstronaut(rect);
  if (player.kickTimer > 0) {
    ctx.fillStyle = "#111111";
    ctx.fillRect(rect.x + 64, rect.y + rect.height - 14, 30, 8);
  }
}

function drawObstacle(obstacle, allowSpin = true) {
  if (world.level === 2 && allowSpin) {
    ctx.save();
    ctx.translate(obstacle.x + obstacle.width * 0.5, obstacle.y + obstacle.height * 0.5);
    ctx.rotate(obstacle.spin || 0);
    ctx.translate(-obstacle.width * 0.5, -obstacle.height * 0.5);
    drawObstacle({ ...obstacle, x: 0, y: 0, spin: 0 }, false);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.fillStyle = "#e0e0e0";
  ctx.lineWidth = 2;
  if (obstacle.type === "car" && carImage.complete && carImage.naturalWidth > 0) {
    ctx.save();
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.translate(obstacle.x + obstacle.width, obstacle.y + 18);
    ctx.scale(-1, 1);
    ctx.drawImage(
      carImage,
      CAR_IMAGE_BOUNDS.sx,
      CAR_IMAGE_BOUNDS.sy,
      CAR_IMAGE_BOUNDS.sw,
      CAR_IMAGE_BOUNDS.sh,
      0,
      0,
      154,
      100
    );
    ctx.restore();
  } else if (obstacle.type === "car") {
    ctx.save();
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.translate(obstacle.x + obstacle.width, obstacle.y);
    ctx.scale(-1, 1);
    ctx.fillRect(24, 26, 112, 46);
    ctx.strokeRect(24, 26, 112, 46);
    ctx.fillRect(56, 0, 52, 32);
    ctx.strokeRect(56, 0, 52, 32);
    drawWheel(48, 78);
    drawWheel(122, 78);
    ctx.restore();
  } else if (obstacle.type === "bike" && bikeImage.complete && bikeImage.naturalWidth > 0) {
    ctx.save();
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.translate(obstacle.x + 106, obstacle.y - 6);
    ctx.scale(-1, 1);
    ctx.drawImage(bikeImage, 0, 0, 98, 98);
    ctx.restore();
  } else if (obstacle.type === "scooter" && scooterImage.complete && scooterImage.naturalWidth > 0) {
    ctx.save();
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.translate(obstacle.x + 88, obstacle.y + 10);
    ctx.scale(-1, 1);
    ctx.drawImage(
      scooterImage,
      SCOOTER_IMAGE_BOUNDS.sx,
      SCOOTER_IMAGE_BOUNDS.sy,
      SCOOTER_IMAGE_BOUNDS.sw,
      SCOOTER_IMAGE_BOUNDS.sh,
      0,
      0,
      82,
      126
    );
    ctx.restore();
  } else if (obstacle.type === "scooter") {
    ctx.save();
    if (worldIsNight()) {
      ctx.filter = "invert(1)";
    }
    ctx.translate(obstacle.x + obstacle.width, obstacle.y);
    ctx.scale(-1, 1);
    const riderX = 46;
    drawWheel(26, obstacle.height - 10);
    drawWheel(obstacle.width - 26, obstacle.height - 10);
    ctx.beginPath();
    ctx.moveTo(26, obstacle.height - 10);
    ctx.lineTo(riderX, 32);
    ctx.lineTo(obstacle.width - 26, obstacle.height - 10);
    ctx.stroke();
    ctx.fillRect(riderX - 10, 8, 20, 20);
    ctx.strokeRect(riderX - 10, 8, 20, 20);
    ctx.fillRect(riderX - 8, 32, 16, 26);
    ctx.strokeRect(riderX - 8, 32, 16, 26);
    ctx.fillRect(obstacle.width - 22, 24, 4, 32);
    ctx.restore();
  } else {
    const riderX = obstacle.x + (obstacle.type === "bike" ? 58 : 46);
    drawWheel(obstacle.x + 26, obstacle.y + obstacle.height - 10);
    drawWheel(obstacle.x + obstacle.width - 26, obstacle.y + obstacle.height - 10);
    ctx.beginPath();
    ctx.moveTo(obstacle.x + 26, obstacle.y + obstacle.height - 10);
    ctx.lineTo(riderX, obstacle.y + 32);
    ctx.lineTo(obstacle.x + obstacle.width - 26, obstacle.y + obstacle.height - 10);
    ctx.stroke();
    ctx.fillRect(riderX - 10, obstacle.y + 8, 20, 20);
    ctx.strokeRect(riderX - 10, obstacle.y + 8, 20, 20);
    ctx.fillRect(riderX - 8, obstacle.y + 32, 16, 26);
    ctx.strokeRect(riderX - 8, obstacle.y + 32, 16, 26);
    if (obstacle.type === "scooter") ctx.fillRect(obstacle.x + obstacle.width - 22, obstacle.y + 24, 4, 32);
  }
  ctx.restore();
}

function drawWheel(x, y) {
  ctx.fillRect(x - 12, y - 12, 24, 24);
  ctx.strokeRect(x - 12, y - 12, 24, 24);
}

function drawEnemy(enemy) {
  if (world.level === 2) {
    ctx.save();
    if (enemy.trail) {
      enemy.trail.forEach((node, index) => {
        ctx.fillStyle = node.color;
        ctx.globalAlpha = Math.max(0.08, (node.life / 18) * ((index + 1) / enemy.trail.length));
        ctx.fillRect(node.x - 14, node.y - 5, 28, 10);
      });
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = "#f2f2f2";
    ctx.lineWidth = 2;
    if (enemy.kind === "comet") {
      ctx.fillStyle = "#d8d8d8";
      ctx.fillRect(enemy.x + 18, enemy.y + 18, 28, 28);
      ctx.fillStyle = "#8ea7b5";
      ctx.fillRect(enemy.x - 10, enemy.y + 28, 24, 8);
      ctx.fillRect(enemy.x - 24, enemy.y + 32, 12, 4);
    } else {
      ctx.fillStyle = "#dcdcdc";
      ctx.fillRect(enemy.x + 10, enemy.y + 24, 48, 18);
      ctx.strokeRect(enemy.x + 10, enemy.y + 24, 48, 18);
      ctx.fillRect(enemy.x + 18, enemy.y + 14, 32, 10);
      ctx.strokeRect(enemy.x + 18, enemy.y + 14, 32, 10);
    }
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.fillStyle = "#f2f2f2";
  ctx.lineWidth = 2;
  ctx.fillRect(enemy.x + 10, enemy.y + 10, 48, 44);
  ctx.strokeRect(enemy.x + 10, enemy.y + 10, 48, 44);
  ctx.fillRect(enemy.x + 4, enemy.y + 4, 14, 14);
  ctx.fillRect(enemy.x + 50, enemy.y + 4, 14, 14);
  ctx.strokeRect(enemy.x + 4, enemy.y + 4, 14, 14);
  ctx.strokeRect(enemy.x + 50, enemy.y + 4, 14, 14);
  ctx.fillStyle = "#111111";
  ctx.fillRect(enemy.x + 22, enemy.y + 26, 8, 8);
  ctx.fillRect(enemy.x + 40, enemy.y + 26, 8, 8);
  ctx.fillRect(enemy.x + 28, enemy.y + 42, 16, 6);
  ctx.restore();
}

function drawFloatingPet(pet) {
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.fillStyle = "#f5f5f5";
  ctx.lineWidth = 2;
  ctx.fillRect(pet.x + 20, pet.y + 10, 44, 28);
  ctx.strokeRect(pet.x + 20, pet.y + 10, 44, 28);
  ctx.strokeRect(pet.x + 12, pet.y + 2, 60, 44);
  if (pet.type === "cat") {
    ctx.fillRect(pet.x + 22, pet.y - 4, 10, 12);
    ctx.fillRect(pet.x + 52, pet.y - 4, 10, 12);
    ctx.strokeRect(pet.x + 22, pet.y - 4, 10, 12);
    ctx.strokeRect(pet.x + 52, pet.y - 4, 10, 12);
  } else {
    ctx.fillRect(pet.x + 12, pet.y + 14, 10, 16);
    ctx.fillRect(pet.x + 62, pet.y + 14, 10, 16);
    ctx.strokeRect(pet.x + 12, pet.y + 14, 10, 16);
    ctx.strokeRect(pet.x + 62, pet.y + 14, 10, 16);
  }
  ctx.fillStyle = "#111111";
  ctx.fillRect(pet.x + 34, pet.y + 20, 4, 4);
  ctx.fillRect(pet.x + 46, pet.y + 20, 4, 4);
  ctx.fillRect(pet.x + 39, pet.y + 30, 8, 4);
  ctx.restore();
}

function drawPortal() {
  if (!world.portal) return;
  const portal = world.portal;
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 3;
  ctx.fillStyle = worldIsNight() ? "#d7d7d7" : "#222222";
  ctx.fillRect(portal.x, portal.y, portal.width, portal.height);
  ctx.strokeRect(portal.x, portal.y, portal.width, portal.height);
  ctx.fillStyle = worldIsNight() ? "#111111" : "#ffffff";
  ctx.fillRect(portal.x + 16, portal.y + 16, portal.width - 32, portal.height - 32);
  for (let i = 0; i < 5; i += 1) {
    const inset = 16 + i * 10;
    ctx.strokeRect(portal.x + inset, portal.y + inset, portal.width - inset * 2, portal.height - inset * 2);
  }
  ctx.restore();
}

function drawFinishLine() {
  if (!world.finishLine) return;
  const line = world.finishLine;
  ctx.save();
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 3;
  ctx.fillStyle = "#f2f2f2";
  ctx.fillRect(line.x + 54, line.y + 10, 12, line.height - 10);
  ctx.strokeRect(line.x + 54, line.y + 10, 12, line.height - 10);
  ctx.fillRect(line.x + 16, line.y + line.height - 18, line.width - 32, 12);
  ctx.strokeRect(line.x + 16, line.y + line.height - 18, line.width - 32, 12);
  ctx.fillStyle = "#ff4d4d";
  ctx.fillRect(line.x + 12, line.y + 18, 40, 22);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(line.x + 68, line.y + 38, 40, 22);
  ctx.fillStyle = "#4dd8ff";
  ctx.fillRect(line.x + 12, line.y + 62, 40, 22);
  ctx.fillStyle = "#ffe066";
  ctx.fillRect(line.x + 68, line.y + 82, 40, 22);
  ctx.restore();
}

function drawKickedCar(car) {
  ctx.save();
  ctx.translate(car.x + car.width * 0.5, car.y + car.height * 0.5);
  ctx.rotate(car.spin);
  ctx.translate(-car.width * 0.5, -car.height * 0.5);
  drawObstacle({ type: "car", x: 0, y: 0, width: car.width, height: car.height });
  ctx.restore();
}

function drawBullets() {
  ctx.fillStyle = worldIsNight() ? "#ffffff" : "#111111";
  bullets.forEach((bullet) => ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height));
}

function drawGrenades() {
  ctx.fillStyle = "#111111";
  ctx.strokeStyle = "#ededed";
  grenadeProjectiles.forEach((grenade) => {
    ctx.fillRect(grenade.x - 6, grenade.y - 6, 12, 12);
    ctx.strokeRect(grenade.x - 6, grenade.y - 6, 12, 12);
  });
}

function drawWetTrail() {
  ctx.save();
  wetTrail.forEach((drop) => {
    ctx.fillStyle = drop.color || (worldIsNight() ? "#cfd8dc" : "#6f8d92");
    ctx.globalAlpha = drop.life / 26;
    ctx.fillRect(drop.x, drop.y, drop.width, drop.vy ? 8 : 6);
  });
  ctx.restore();
}

function drawSplashes() {
  ctx.save();
  ctx.fillStyle = "#650b0b";
  splashes.forEach((splash) => {
    splash.particles.forEach((particle) => {
      ctx.fillRect(particle.x, particle.y, particle.radius, particle.radius);
    });
  });
  ctx.restore();
}

function drawCanvasHud() {
  const hudInk = worldIsNight() ? "#f2f2f2" : "#111111";
  const hudPanel = worldIsNight() ? "rgba(10,10,10,0.84)" : "rgba(255,255,255,0.84)";
  ctx.save();
  ctx.fillStyle = hudPanel;
  ctx.strokeStyle = hudInk;
  ctx.lineWidth = 3;
  ctx.fillRect(18, 18, 300, 182);
  ctx.strokeRect(18, 18, 300, 182);
  ctx.fillStyle = hudInk;
  ctx.font = "bold 24px Trebuchet MS";
  ctx.fillText(`DISTANCE ${Math.floor(world.distance)}m`, 34, 52);
  ctx.fillText(`BEST ${Math.floor(world.bestScore)}m`, 34, 82);
  ctx.fillText(`RUN COINS ${world.coins}`, 34, 112);
  ctx.fillText(`BANK ${playerData.bankCoins}`, 34, 142);
  ctx.fillText(`MODE ${worldIsNight() ? "NIGHT" : "DAY"}`, 34, 172);
  ctx.font = "bold 18px Trebuchet MS";
  if (world.level === 2) {
    ctx.fillText("UP move", world.width - 220, 54);
    ctx.fillText("DOWN move", world.width - 220, 80);
    ctx.fillText("RIGHT shoot", world.width - 220, 106);
    ctx.fillText("SHIFT grenade", world.width - 220, 132);
    ctx.fillText("SPACE wheel", world.width - 220, 158);
  } else {
    ctx.fillText("SPACE jump", world.width - 220, 54);
    ctx.fillText("RIGHT shoot", world.width - 220, 80);
    ctx.fillText("DOWN crouch", world.width - 220, 106);
    ctx.fillText("LEFT kick", world.width - 220, 132);
    ctx.fillText("SHIFT grenade", world.width - 220, 158);
  }
  ctx.restore();
}

function drawHeart(x, y, filled = true, scale = 1) {
  const size = 8 * scale;
  ctx.save();
  ctx.fillStyle = filled ? "#a00000" : "#ffffff";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2;
  ctx.fillRect(x + size, y, size, size);
  ctx.fillRect(x + size * 3, y, size, size);
  ctx.fillRect(x, y + size, size * 5, size * 2);
  ctx.fillRect(x + size, y + size * 3, size * 3, size);
  ctx.fillRect(x + size * 2, y + size * 4, size, size);
  ctx.strokeRect(x + size, y, size, size);
  ctx.strokeRect(x + size * 3, y, size, size);
  ctx.strokeRect(x, y + size, size * 5, size * 2);
  ctx.strokeRect(x + size, y + size * 3, size * 3, size);
  ctx.strokeRect(x + size * 2, y + size * 4, size, size);
  ctx.restore();
}

function drawLives() {
  const startX = world.width * 0.5 - 70;
  const y = world.height - 56;
  for (let i = 0; i < world.maxLives; i += 1) drawHeart(startX + i * 48, y, i < world.lives, 0.9);
  heartBursts.forEach((heart) => {
    ctx.save();
    ctx.globalAlpha = heart.life / 26;
    drawHeart(heart.x, heart.y, true, heart.size / 10);
    ctx.restore();
  });
  if (playerData.selectedWeapon === "grenade") {
    ctx.fillStyle = "#111111";
    ctx.font = "bold 20px Trebuchet MS";
    ctx.fillText(`GRENADES ${world.grenades}`, world.width * 0.5 - 74, world.height - 12);
  } else if (world.rapidShots > 0) {
    ctx.fillStyle = "#111111";
    ctx.font = "bold 20px Trebuchet MS";
    ctx.fillText(`RAPPID ${world.rapidShots}`, world.width * 0.5 - 68, world.height - 12);
  } else {
    ctx.fillStyle = "#111111";
    ctx.font = "bold 20px Trebuchet MS";
    ctx.fillText(`BLASTS ${world.rapidCharge}/3`, world.width * 0.5 - 68, world.height - 12);
  }
}

function drawWheelOverlay() {
  if (world.screen !== "wheel") {
    return;
  }

  const cx = world.width * 0.5;
  const cy = world.height * 0.5;
  const radius = 150;
  const rewards = [0, 1, 2, 3];
  const colors = ["#2b2b2b", "#575757", "#8a8a8a", "#d0d0d0"];

  if (world.wheelSpinning) {
    world.wheelAngle += world.wheelVelocity;
    world.wheelVelocity *= 0.985;
  }

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(0, 0, world.width, world.height);

  for (let i = 0; i < rewards.length; i += 1) {
    const start = world.wheelAngle + (Math.PI * 2 * i) / rewards.length;
    const end = world.wheelAngle + (Math.PI * 2 * (i + 1)) / rewards.length;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    ctx.strokeStyle = "#f2f2f2";
    ctx.lineWidth = 4;
    ctx.stroke();

    const mid = (start + end) * 0.5;
    ctx.save();
    ctx.translate(cx + Math.cos(mid) * 92, cy + Math.sin(mid) * 92);
    ctx.rotate(mid + Math.PI / 2);
    ctx.fillStyle = i < 2 ? "#f2f2f2" : "#111111";
    ctx.font = "bold 36px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.fillText(String(rewards[i]), 0, 12);
    ctx.restore();
  }

  ctx.fillStyle = "#f2f2f2";
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius - 26);
  ctx.lineTo(cx - 18, cy - radius - 60);
  ctx.lineTo(cx + 18, cy - radius - 60);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWinConfetti() {
  if (!world.winCelebrating) {
    return;
  }
  ctx.save();
  confettiPieces.forEach((piece) => {
    ctx.fillStyle = piece.color;
    ctx.fillRect(piece.x, piece.y, piece.size, Math.max(4, piece.size * 0.6));
  });
  ctx.restore();
}

function draw() {
  drawBackground();
  clouds.forEach(drawCloud);
  drawWetTrail();
  obstacles.forEach(drawObstacle);
  floatingPets.forEach(drawFloatingPet);
  enemies.forEach(drawEnemy);
  drawPortal();
  drawFinishLine();
  kickedCars.forEach(drawKickedCar);
  drawGrenades();
  drawBullets();
  drawPlayer();
  drawSplashes();
  drawWinConfetti();
  drawCanvasHud();
  drawLives();
  drawWheelOverlay();
  if (world.flashTimer > 0) {
    ctx.fillStyle = `rgba(255,255,255,${world.flashTimer / 24})`;
    ctx.fillRect(0, 0, world.width, world.height);
  }
}

function frame() {
  if (world.screen === "playing" && !world.gameOver) {
    applyPlayerPhysics();
    updateEntities();
  }
  if (world.winCelebrating) {
    confettiPieces.forEach((piece) => {
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.spin += 0.12;
      piece.vy += 0.04;
      if (piece.y > world.height + 20) {
        piece.y = -20 - Math.random() * 120;
        piece.x = Math.random() * world.width;
        piece.vy = 2 + Math.random() * 4;
      }
    });
  }
  updateHomePreview();
  drawHomePreview();
  draw();
  requestAnimationFrame(frame);
}

renderShopUi();
syncThemeUi();
updateHud();
showHomeScreen();
frame();
