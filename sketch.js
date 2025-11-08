let player;
let stars = [];
let score = 0;
let timeLimit = 100;
let startTime;
let gameOver = false;
let win = false;
let lastBoosterTime = 0;
let boosterCooldown = 25;
let boosterBtn;
let targetScore = 1000; // 승리 조건

function setup() {
  let canvas = createCanvas(600, 400);
  canvas.parent("game-container");

  player = new Player();
  startTime = millis();
  lastBoosterTime = millis();

  // 버튼 요소를 안전하게 불러오기
  boosterBtn = document.getElementById("booster-btn");
  boosterBtn.disabled = true;
  boosterBtn.addEventListener("click", useBooster);
}

function draw() {
  background(10, 10, 30);
  drawStarsInBackground();

  if (!gameOver) {
    let elapsed = (millis() - startTime) / 1000;
    let remaining = max(0, timeLimit - elapsed);
    let boosterElapsed = (millis() - lastBoosterTime) / 1000;

    // 부스터 버튼 상태
    if (boosterElapsed >= boosterCooldown) {
      boosterBtn.disabled = false;
      boosterBtn.innerText = "🚀 부스터 사용!";
    } else {
      boosterBtn.disabled = true;
      boosterBtn.innerText = `⏳ 부스터 대기중 (${(boosterCooldown - boosterElapsed).toFixed(1)}s)`;
    }

    // 별 생성
    if (random(1) < 0.04) {
      let type = random(1) < 0.1 ? "blue" : "yellow";
      stars.push(new Star(random(width), 0, type));
    }

    // 플레이어 이동 및 표시
    player.update();
    player.show();

    // 별 이동 및 충돌
    for (let i = stars.length - 1; i >= 0; i--) {
      stars[i].update();
      stars[i].show();

      if (stars[i].offScreen()) {
        stars.splice(i, 1);
      } else if (stars[i].hits(player)) {
        if (stars[i].type === "yellow") score += 10;
        else score += 50;
        stars.splice(i, 1);
      }
    }

    // 점수판
    fill(255);
    textSize(20);
    textAlign(LEFT);
    text(`점수: ${score}`, 20, 30);
    text(`남은 시간: ${remaining.toFixed(1)}초`, 20, 60);

    // 승리 및 패배 조건
    if (score >= targetScore) {
      win = true;
      gameOver = true;
    } else if (remaining <= 0) {
      win = false;
      gameOver = true;
    }
  } else {
    // 게임 종료 화면
    textAlign(CENTER, CENTER);
    textSize(32);
    if (win) {
      fill(255, 215, 0);
      text(`🎉 성공! ${targetScore}점 달성! 🎉`, width / 2, height / 2);
    } else {
      fill(255, 50, 50);
      text("💥 실패! 시간 초과 💥", width / 2, height / 2);
    }

    textSize(20);
    text("R 키를 눌러 다시 시작", width / 2, height / 2 + 50);

    boosterBtn.disabled = true;
    boosterBtn.innerText = "게임 종료";
  }
}

// 키 조작
function keyPressed() {
  if (keyCode === LEFT_ARROW) player.move(-1);
  else if (keyCode === RIGHT_ARROW) player.move(1);
  else if (key === "R" || key === "r") restartGame();
}

function keyReleased() {
  if (keyCode === LEFT_ARROW || keyCode === RIGHT_ARROW) player.move(0);
}

// 부스터 사용
function useBooster() {
  if (gameOver) return;

  lastBoosterTime = millis();
  boosterBtn.disabled = true;
  boosterBtn.innerText = "🔥 부스터 발동!";

  // 별 모두 먹기
  for (let i = stars.length - 1; i >= 0; i--) {
    if (stars[i].type === "yellow") score += 10;
    else score += 50;
  }
  stars = [];

  // 시각 효과
  push();
  noStroke();
  fill(255, 255, 255, 120);
  rect(0, 0, width, height);
  pop();
}

// 게임 재시작
function restartGame() {
  score = 0;
  stars = [];
  gameOver = false;
  win = false;
  startTime = millis();
  lastBoosterTime = millis();
  boosterBtn.disabled = true;
  boosterBtn.innerText = "⏳ 부스터 대기중 (25s)";
}

// 커비 캐릭터
class Player {
  constructor() {
    this.x = width / 2;
    this.y = height - 40;
    this.size = 40;
    this.speed = 5;
    this.xdir = 0;
  }

  move(dir) {
    this.xdir = dir;
  }

  update() {
    this.x += this.xdir * this.speed;
    this.x = constrain(this.x, this.size / 2, width - this.size / 2);
  }

  show() {
    noStroke();
    fill(255, 150, 200);
    ellipse(this.x, this.y, this.size);

    fill(0);
    ellipse(this.x - 7, this.y - 5, 5, 10);
    ellipse(this.x + 7, this.y - 5, 5, 10);

    fill(120, 0, 70);
    ellipse(this.x, this.y + 5, 10, 5);
  }
}

// 별 클래스
class Star {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.speed = random(3, 6);
    this.size = type === "yellow" ? 15 : 20;
  }

  update() {
    this.y += this.speed;
  }

  show() {
    noStroke();
    if (this.type === "yellow") fill(255, 255, 100);
    else fill(100, 150, 255);
    drawStar(this.x, this.y, this.size / 2, this.size, 5);
  }

  offScreen() {
    return this.y > height + this.size;
  }

  hits(player) {
    let d = dist(this.x, this.y, player.x, player.y);
    return d < (this.size + player.size) / 2;
  }
}

// 별 그리기 함수
function drawStar(x, y, radius1, radius2, npoints) {
  let angle = TWO_PI / npoints;
  let halfAngle = angle / 2.0;
  beginShape();
  for (let a = 0; a < TWO_PI; a += angle) {
    let sx = x + cos(a) * radius2;
    let sy = y + sin(a) * radius2;
    vertex(sx, sy);
    sx = x + cos(a + halfAngle) * radius1;
    sy = y + sin(a + halfAngle) * radius1;
    vertex(sx, sy);
  }
  endShape(CLOSE);
}

// 배경 별
function drawStarsInBackground() {
  noStroke();
  for (let i = 0; i < 80; i++) {
    fill(255, 255, 255, random(100, 255));
    ellipse(random(width), random(height), random(1, 3));
  }
}
