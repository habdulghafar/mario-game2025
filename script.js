const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 400;

const marioImg = document.getElementById("marioSprite");

let player = {
  x: 50,
  y: 300,
  width: 40,
  height: 40,
  dy: 0,
  gravity: 0.5,
  jumpPower: -10,
  grounded: false
};

let platform = {
  x: 0,
  y: 350,
  width: 800,
  height: 50,
  color: "#2d3436"
};

let blocks = [
  { x: 200, y: 250, type: "brick" },
  { x: 250, y: 250, type: "question", hasCoin: true },
  { x: 300, y: 250, type: "brick" }
];

let coins = [];
let score = 0;
let keys = {};

document.addEventListener("keydown", (e) => keys[e.code] = true);
document.addEventListener("keyup", (e) => keys[e.code] = false);

function update() {
  player.dy += player.gravity;
  player.y += player.dy;

  if (keys["Space"] && player.grounded) {
    player.dy = player.jumpPower;
    player.grounded = false;
  }

  if (keys["ArrowRight"]) player.x += 4;
  if (keys["ArrowLeft"]) player.x -= 4;

  if (player.y + player.height >= platform.y) {
    player.y = platform.y - player.height;
    player.dy = 0;
    player.grounded = true;
  }

  blocks.forEach(block => {
    if (
      player.x < block.x + 40 &&
      player.x + player.width > block.x &&
      player.y < block.y + 40 &&
      player.y + player.height > block.y
    ) {
      if (player.dy < 0 && player.y < block.y + 40 && player.y > block.y + 30) {
        player.dy = 0;
        player.y = block.y + 40;
        if (block.type === "question" && block.hasCoin) {
          coins.push({ x: block.x, y: block.y - 30, collected: false });
          block.hasCoin = false;
        }
      } else {
        if (player.dy >= 0) {
          player.y = block.y - player.height;
          player.dy = 0;
          player.grounded = true;
        }
      }
    }
  });

  coins.forEach(coin => {
    if (!coin.collected &&
        player.x < coin.x + 20 &&
        player.x + player.width > coin.x &&
        player.y < coin.y + 20 &&
        player.y + player.height > coin.y) {
      coin.collected = true;
      score += 10;
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = platform.color;
  ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

  blocks.forEach(block => {
    ctx.fillStyle = (block.type === "brick") ? "#a0522d" : "#f1c40f";
    ctx.fillRect(block.x, block.y, 40, 40);
    if (block.type === "question" && block.hasCoin) {
      ctx.fillStyle = "#000";
      ctx.font = "20px Arial";
      ctx.fillText("?", block.x + 12, block.y + 25);
    }
  });

  coins.forEach(coin => {
    if (!coin.collected) {
      ctx.beginPath();
      ctx.arc(coin.x + 10, coin.y + 10, 10, 0, Math.PI * 2);
      ctx.fillStyle = "gold";
      ctx.fill();
      ctx.closePath();
    }
  });

  ctx.drawImage(marioImg, player.x, player.y, player.width, player.height);

  ctx.fillStyle = "#000";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 20, 30);
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();