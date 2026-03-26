// script.js

// 1. CONFIGURACIÓN DEL FONDO (Estrellas titilantes)
function createStars() {
    const container = document.getElementById('stars-container');
    const starCount = 150;

    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.style.position = 'absolute';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.width = Math.random() * 3 + 'px';
        star.style.height = star.style.width;
        star.style.backgroundColor = 'white';
        star.style.borderRadius = '50%';
        star.style.opacity = Math.random();
        star.style.animation = `pulse ${Math.random() * 4 + 2}s infinite`;
        container.appendChild(star);
    }
}

// 2. CONFIGURACIÓN DEL LIENZO (Canvas)
const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize(); // Inicializar tamaño

// 3. LOGICA DE ANIMACIÓN DE LOS TULIPANES

let garden = []; // Array para guardar el estado de cada flor
let isAnimating = false;

// Configuración de la flor (colores y formas)
const colors = {
    stem: '#1a4331',
    leaf: '#2d6a4f',
    petalMain: '#ff4d6d',
    petalHighlight: '#ff85a1',
    petalDeep: '#c9184a'
};

// --- FUNCIÓN CORREGIDA ---
// Generar los datos para el jardín con espaciado uniforme
function prepareGarden() {
    garden = [];
    
    // Configuración de espaciado
    const totalFlowers = 16; // Número total de tulipanes que quieres
    const spacing = canvas.width / (totalFlowers + 1); // Calcula el espacio entre cada uno
    const padding = 50; // Margen de variación aleatoria horizontal (para que no se vean mecánicas)

    for (let i = 0; i < totalFlowers; i++) {
        // Posición X basada en una rejilla perfecta, más una variación pequeña
        const base_x = spacing * (i + 1);
        const variation_x = (Math.random() - 0.5) * (spacing * 0.7); // Variación controlada
        const final_x = base_x + variation_x;

        garden.push({
            x: final_x, // Posición ordenada
            // Altura objetivo final del tallo (variación orgánica)
            targetStemHeight: 180 + Math.random() * 250, 
            currentStemHeight: 0, // Comienza en cero para la animación
            // Cuán rápido crece esta flor
            growthSpeed: 2 + Math.random() * 3, 
            delay: i * 8, // Retraso secuencial (salen de izquierda a derecha de forma ordenada)
            bloomProgress: 0, // Progreso de la apertura del capullo (0 a 1)
            bloomSpeed: 0.02 + Math.random() * 0.02,
            isStemGrown: false
        });
    }
}

// Función principal de dibujo (Llamada en cada frame)
function drawTulip(f) {
    // 1. Dibujar Tallo
    ctx.beginPath();
    ctx.moveTo(f.x, canvas.height);
    const topY = canvas.height - f.currentStemHeight;
    // Curva sutil orgánica
    ctx.quadraticCurveTo(f.x + 10, canvas.height - (f.currentStemHeight/2), f.x, topY);
    ctx.strokeStyle = colors.stem;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // 2. Dibujar Hojas (Solo si el tallo ha crecido un poco)
    if (f.currentStemHeight > 50) {
        ctx.fillStyle = colors.leaf;
        
        // Hoja izquierda
        ctx.beginPath();
        ctx.ellipse(f.x - 8, canvas.height - 60, 25 * (f.currentStemHeight/f.targetStemHeight), 8, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        // Hoja derecha
        ctx.beginPath();
        ctx.ellipse(f.x + 8, canvas.height - 80, 20 * (f.currentStemHeight/f.targetStemHeight), 7, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }

    // 3. Dibujar Capullo/Flor (Solo si el tallo terminó de crecer)
    if (f.isStemGrown) {
        const bp = f.bloomProgress; // Atajo (0 a 1)
        const bx = f.x;
        const by = topY - (5 * bp); // Se eleva ligeramente al abrirse

        // Efecto "3D" usando capas y degradados radiales sutiles
        
        // Pétalo de atrás (izq)
        ctx.fillStyle = colors.petalDeep;
        ctx.beginPath();
        ctx.ellipse(bx - (10 * bp), by - (10 * bp), 14 * bp, 25 * bp, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Pétalo de atrás (der)
        ctx.beginPath();
        ctx.ellipse(bx + (10 * bp), by - (10 * bp), 14 * bp, 25 * bp, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Pétalo central principal (más brillante)
        const gradient = ctx.createRadialGradient(bx, by-15, 0, bx, by-15, 30);
        gradient.addColorStop(0, colors.petalHighlight);
        gradient.addColorStop(1, colors.petalMain);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(bx, by - (15 * bp), 13 * bp, 30 * bp, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Bucle de animación
function animationLoop() {
    if (!isAnimating) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpiar pantalla
    let allFullyGrown = true;

    for (let f of garden) {
        // Manejar retraso individual
        if (f.delay > 0) {
            f.delay -= 1;
            allFullyGrown = false;
            continue;
        }

        // 1. Fase de crecimiento del tallo
        if (!f.isStemGrown) {
            if (f.currentStemHeight < f.targetStemHeight) {
                f.currentStemHeight += f.growthSpeed;
                allFullyGrown = false;
            } else {
                f.currentStemHeight = f.targetStemHeight;
                f.isStemGrown = true;
            }
        }
        
        // 2. Fase de floración (apertura)
        if (f.isStemGrown) {
            if (f.bloomProgress < 1) {
                f.bloomProgress += f.bloomSpeed;
                allFullyGrown = false;
            } else {
                f.bloomProgress = 1;
            }
        }

        drawTulip(f);
    }

    // Detener la animación si todo ha florecido
    if (allFullyGrown) {
        isAnimating = false;
    } else {
        requestAnimationFrame(animationLoop); // Siguiente frame
    }
}

// 4. INICIALIZACIÓN
window.onload = () => {
    createStars();
    // Mostrar la nota con retraso suave
    setTimeout(() => {
        document.getElementById('note').classList.add('visible');
    }, 800);
};

// Función llamada por el botón
function startFlowerAnimation() {
    if (isAnimating) return; // Evitar doble clic

    const btn = document.getElementById('bloomBtn');
    btn.disabled = true; // Desactivar botón durante la animación
    btn.innerText = "Nuestro amor florece...";

    prepareGarden(); // Configurar flores aleatorias
    isAnimating = true;
    animationLoop(); // Iniciar bucle
}
// Añade esta función a tu script.js

// Lógica del reproductor de música
function toggleMusic() {
    const music = document.getElementById('bg-music');
    const btn = document.getElementById('music-btn');

    if (music.paused) {
        music.play();
        btn.innerHTML = '⏸️ Pausar Canción';
        btn.classList.add('playing'); // Activa el efecto visual
    } else {
        music.pause();
        btn.innerHTML = '🎵 Reproducir Canción';
        btn.classList.remove('playing'); // Quita el efecto visual
    }
}