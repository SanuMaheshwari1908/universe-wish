
const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const wishInput = document.getElementById("wishInput");
const releaseWish = document.getElementById("releaseWish");
const cancelWish = document.getElementById("cancelWish");

const message = document.getElementById("message");
const content = document.getElementById("content");
const wishLabel = document.getElementById("wishLabel");

let W, H, DPR;

let backgroundStars = [];
let galaxyStars = [];
let dustParticles = [];
let wishes = [];
let shootingStars = [];
let particles = [];

let rotation = 0;
let galaxyScale = 1;

let mode = "galaxy";
let selectedPosition = null;
let activeWish = null;

let messageTimeout;
let lastTime = 0;


// --------------------------------
// RESIZE CANVAS
// --------------------------------

function resize() {

    W = window.innerWidth;
    H = window.innerHeight;

    DPR = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = W * DPR;
    canvas.height = H * DPR;

    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    createStars();
    createGalaxyStars();
    createDust();
}

window.addEventListener("resize", resize);


// --------------------------------
// RANDOM NUMBER
// --------------------------------

function random(min, max) {
    return Math.random() * (max - min) + min;
}


// --------------------------------
// BACKGROUND STARS
// --------------------------------

function createStars() {

    backgroundStars = [];

    for (let i = 0; i < 650; i++) {

        backgroundStars.push({

            x: random(0, W),
            y: random(0, H),

            radius: random(0.3, 1.6),

            alpha: random(0.2, 1),

            speed: random(0.001, 0.02),

            phase: random(0, Math.PI * 2),

            color: Math.random() > 0.8
                ? "#b9c9ff"
                : "#ffffff"

        });

    }
}


// --------------------------------
// GALAXY STARS
// --------------------------------

function createGalaxyStars() {

    galaxyStars = [];

    const total = 7000;

    for (let i = 0; i < total; i++) {

        let arm = Math.floor(random(0, 5));

        let radius = Math.pow(Math.random(), 0.65) * 1.2;

        let angle =
            arm * (Math.PI * 2 / 5) +
            radius * 5.5 +
            random(-0.3, 0.3);

        galaxyStars.push({

            angle: angle,

            radius: radius,

            size: random(0.3, 1.5),

            alpha: random(0.3, 1),

            color: Math.random() > 0.8
                ? "#a9caff"
                : Math.random() > 0.5
                ? "#ffffff"
                : "#e7c7ff"

        });

    }

}


// --------------------------------
// COSMIC DUST
// --------------------------------

function createDust() {

    dustParticles = [];

    for (let i = 0; i < 1500; i++) {

        let angle = random(0, Math.PI * 2);

        let radius = Math.sqrt(Math.random()) * 1.2;

        dustParticles.push({

            angle,
            radius,

            size: random(0.4, 2),

            alpha: random(0.02, 0.25),

            color: Math.random() > 0.5
                ? "170, 120, 255"
                : "100, 160, 255"

        });

    }

}


// --------------------------------
// BACKGROUND
// --------------------------------

function drawBackground() {

    let bg = ctx.createLinearGradient(0, 0, W, H);

    bg.addColorStop(0, "#01020c");
    bg.addColorStop(0.5, "#050313");
    bg.addColorStop(1, "#010108");

    ctx.fillStyle = bg;

    ctx.fillRect(0, 0, W, H);

}


// --------------------------------
// NEBULA CLOUDS
// --------------------------------

function drawNebula(time) {

    const x = W / 2;
    const y = H / 2;

    ctx.save();

    ctx.globalCompositeOperation = "screen";

    // Large purple nebula

    for (let i = 0; i < 7; i++) {

        let angle = time * 0.00008 + i * 1.7;

        let nx = x + Math.cos(angle) * W * 0.16;
        let ny = y + Math.sin(angle) * H * 0.16;

        let radius = Math.max(W, H) * 0.34;

        let gradient = ctx.createRadialGradient(
            nx, ny, 0,
            nx, ny, radius
        );

        gradient.addColorStop(
            0,
            i % 2 === 0
                ? "rgba(111, 51, 190, 0.20)"
                : "rgba(40, 91, 180, 0.16)"
        );

        gradient.addColorStop(0.4, "rgba(110, 55, 180, 0.08)");
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = gradient;

        ctx.fillRect(0, 0, W, H);

    }

    // Pink cosmic clouds

    let pink = ctx.createRadialGradient(
        x - W * 0.18,
        y + H * 0.08,
        0,
        x - W * 0.18,
        y + H * 0.08,
        Math.max(W, H) * 0.32
    );

    pink.addColorStop(0, "rgba(176, 65, 157, 0.13)");
    pink.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = pink;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();

}


// --------------------------------
// DRAW BACKGROUND STARS
// --------------------------------

function drawBackgroundStars(time) {

    backgroundStars.forEach(star => {

        let twinkle = Math.sin(
            time * star.speed + star.phase
        );

        let alpha = star.alpha * (0.55 + twinkle * 0.4);

        ctx.globalAlpha = Math.max(0.1, alpha);

        ctx.fillStyle = star.color;

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

    ctx.globalAlpha = 1;

}


// --------------------------------
// REALISTIC GALAXY CORE
// --------------------------------

function drawCore() {

    const cx = W / 2;
    const cy = H / 2;

    const size = Math.min(W, H);

    // Core glow

    const core = ctx.createRadialGradient(
        cx, cy, 0,
        cx, cy, size * 0.18
    );

    core.addColorStop(0, "rgba(255, 242, 216, 0.9)");
    core.addColorStop(0.04, "rgba(255, 212, 176, 0.45)");
    core.addColorStop(0.16, "rgba(240, 150, 255, 0.18)");
    core.addColorStop(0.45, "rgba(130, 100, 255, 0.06)");
    core.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = core;

    ctx.fillRect(
        cx - size * 0.2,
        cy - size * 0.2,
        size * 0.4,
        size * 0.4
    );

    // Bright center

    let center = ctx.createRadialGradient(
        cx, cy, 0,
        cx, cy, size * 0.025
    );

    center.addColorStop(0, "#ffffff");
    center.addColorStop(0.25, "#ffe6d2");
    center.addColorStop(0.6, "#e4b8ff");
    center.addColorStop(1, "rgba(160, 110, 255, 0)");

    ctx.fillStyle = center;

    ctx.beginPath();

    ctx.arc(cx, cy, size * 0.04, 0, Math.PI * 2);

    ctx.fill();

}


// --------------------------------
// DRAW SPIRAL GALAXY
// --------------------------------

function drawGalaxy(time) {

    const cx = W / 2;
    const cy = H / 2;

    const size = Math.min(W, H);

    const radius = size * 0.46;

    ctx.save();

    ctx.translate(cx, cy);

    ctx.rotate(rotation);

    ctx.scale(1, 0.55);

    // Soft galaxy arms

    ctx.save();

    ctx.globalCompositeOperation = "screen";

    for (let arm = 0; arm < 5; arm++) {

        ctx.beginPath();

        for (let i = 0; i < 400; i++) {

            let r = (i / 400) * radius;

            let angle =
                arm * Math.PI * 2 / 5 +
                (r / radius) * 5.5;

            let x = Math.cos(angle) * r;
            let y = Math.sin(angle) * r;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

        }

        ctx.strokeStyle = "rgba(145, 110, 255, 0.12)";
        ctx.lineWidth = size * 0.045;
        ctx.shadowBlur = 50;
        ctx.shadowColor = "#a56aff";

        ctx.stroke();

    }

    ctx.restore();


    // Nebula dust

    dustParticles.forEach(dust => {

        let angle = dust.angle + rotation * 0.5;

        let r = dust.radius * radius;

        let x = Math.cos(angle) * r;
        let y = Math.sin(angle) * r;

        ctx.fillStyle =
            `rgba(${dust.color}, ${dust.alpha})`;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            dust.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });


    // Galaxy stars

    galaxyStars.forEach(star => {

        let angle = star.angle + rotation;

        let r = star.radius * radius;

        let x = Math.cos(angle) * r;
        let y = Math.sin(angle) * r;

        // Fade edges

        let alpha = Math.max(
            0.1,
            1 - star.radius * 0.65
        );

        ctx.globalAlpha = alpha * star.alpha;

        ctx.fillStyle = star.color;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            star.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

    ctx.globalAlpha = 1;

    ctx.restore();

}


// --------------------------------
// SHOOTING STAR
// --------------------------------

function createShootingStar(x, y) {

    const angle = random(-0.5, 0.5);

    shootingStars.push({

        x,
        y,

        vx: Math.cos(angle) * random(10, 15),
        vy: -Math.abs(Math.sin(angle) * 10) - 4,

        life: 100,
        maxLife: 100,

        size: random(2, 4)

    });

}


function drawShootingStars() {

    shootingStars.forEach((star, index) => {

        star.x += star.vx;
        star.y += star.vy;

        star.life--;

        let alpha = star.life / star.maxLife;

        ctx.save();

        ctx.globalAlpha = alpha;

        let gradient = ctx.createLinearGradient(
            star.x,
            star.y,
            star.x - star.vx * 20,
            star.y - star.vy * 20
        );

        gradient.addColorStop(0, "#ffffff");
        gradient.addColorStop(0.2, "#ffe7b0");
        gradient.addColorStop(1, "rgba(140, 100, 255, 0)");

        ctx.strokeStyle = gradient;

        ctx.lineWidth = star.size;

        ctx.shadowBlur = 25;
        ctx.shadowColor = "#ffffff";

        ctx.beginPath();

        ctx.moveTo(star.x, star.y);

        ctx.lineTo(
            star.x - star.vx * 20,
            star.y - star.vy * 20
        );

        ctx.stroke();

        ctx.restore();

        if (
            star.life <= 0 ||
            star.x > W + 300 ||
            star.y < -300
        ) {

            shootingStars.splice(index, 1);

        }

    });

}


// --------------------------------
// RANDOM COSMIC SHOOTING STARS
// --------------------------------

let nextRandomStar = 0;

function randomShootingStar(time) {

    if (time > nextRandomStar && mode === "galaxy") {

        if (Math.random() > 0.35) {

            createShootingStar(
                random(0, W),
                random(0, H * 0.7)
            );

        }

        nextRandomStar = time + random(4500, 9000);

    }

}


// --------------------------------
// PARTICLES FOR WISH TRANSFORMATION
// --------------------------------

function createParticles(x, y) {

    for (let i = 0; i < 65; i++) {

        let angle = Math.random() * Math.PI * 2;

        let speed = random(1, 6);

        particles.push({

            x,
            y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            alpha: 1,

            size: random(1, 4)

        });

    }

}


function drawParticles() {

    particles.forEach((p, index) => {

        p.x += p.vx;
        p.y += p.vy;

        p.vx *= 0.98;
        p.vy *= 0.98;

        p.alpha -= 0.012;

        ctx.globalAlpha = Math.max(0, p.alpha);

        ctx.fillStyle = "#ffe7a5";

        ctx.shadowBlur = 15;
        ctx.shadowColor = "#ffd58b";

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        if (p.alpha <= 0) {
            particles.splice(index, 1);
        }

    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

}


// --------------------------------
// WISH STARS
// --------------------------------

function drawWishes(time) {

    wishes.forEach(wish => {

        wish.glow += 0.04;

        let pulse = 5 + Math.sin(wish.glow) * 2;

        ctx.save();

        ctx.shadowBlur = 30;
        ctx.shadowColor = "#ffdd91";

        ctx.fillStyle = "#fff6cb";

        ctx.beginPath();

        ctx.arc(
            wish.x,
            wish.y,
            pulse,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    });

}


// --------------------------------
// MESSAGE
// --------------------------------

function showMessage(text) {

    message.textContent = text;

    message.classList.add("show");

    clearTimeout(messageTimeout);

    messageTimeout = setTimeout(() => {

        message.classList.remove("show");

    }, 3500);

}


// --------------------------------
// OPEN WISH BOX
// --------------------------------

canvas.addEventListener("click", (e) => {

    if (mode !== "galaxy") return;

    selectedPosition = {
        x: e.clientX,
        y: e.clientY
    };

    overlay.classList.add("active");

    wishInput.value = "";

    setTimeout(() => wishInput.focus(), 300);

});


// --------------------------------
// CLOSE WISH BOX
// --------------------------------

function closeWishBox() {

    overlay.classList.remove("active");

    selectedPosition = null;

}

cancelWish.addEventListener("click", closeWishBox);


// --------------------------------
// RELEASE WISH
// --------------------------------

function releaseMyWish() {

    const text = wishInput.value.trim();

    if (!text || !selectedPosition) {

        wishInput.focus();

        return;

    }

    const position = { ...selectedPosition };

    overlay.classList.remove("active");

    mode = "transformation";

    activeWish = {
        x: position.x,
        y: position.y,
        text: text,
        glow: 0
    };

    wishes.push(activeWish);

    // Hide title during magic

    content.style.opacity = "0";

    // Transformation message

    showMessage("Your wish is becoming a star... ✨");

    createParticles(position.x, position.y);

    // Release shooting star

    setTimeout(() => {

        if (!activeWish) return;

        createParticles(position.x, position.y);

        createShootingStar(
            position.x,
            position.y
        );

        showMessage("Your wish is travelling through the universe ☄️");

        mode = "shooting";

        // Return to galaxy after animation

        setTimeout(() => {

            mode = "galaxy";

            content.style.opacity = "1";

            showMessage(
                "Your wish is now a part of the universe ✨"
            );

            activeWish = null;

        }, 3500);

    }, 2200);

}

releaseWish.addEventListener("click", releaseMyWish);


// Enter key

wishInput.addEventListener("keydown", e => {

    if (e.key === "Enter") {
        releaseMyWish();
    }

    if (e.key === "Escape") {
        closeWishBox();
    }

});


// --------------------------------
// MAIN ANIMATION LOOP
// --------------------------------

function animate(time = 0) {

    const delta = Math.min(
        (time - lastTime) / 16.67 || 1,
        2
    );

    lastTime = time;

    ctx.clearRect(0, 0, W, H);

    drawBackground();

    drawNebula(time);

    drawBackgroundStars(time);

    // Galaxy rotates slowly

    rotation += 0.00035 * delta;

    drawGalaxy(time);

    drawCore();

    drawWishes(time);

    drawParticles();

    drawShootingStars();

    randomShootingStar(time);

    requestAnimationFrame(animate);

}


// --------------------------------
// START
// --------------------------------

resize();

animate();

