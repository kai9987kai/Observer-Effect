import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';

// --- CONFIG ---
const QUANTUM_COLORS = [0x00ffff, 0xff00ff, 0xffff00, 0x00ff00];

// --- ENGINE STATE ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
scene.fog = new THREE.FogExp2(0x050505, 0.1);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const canvas = document.querySelector('#game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// --- CONTROLS ---
const controls = new PointerLockControls(camera, document.body);
const instructions = document.querySelector('#instructions');

document.addEventListener('click', () => {
    controls.lock();
});

controls.addEventListener('lock', () => {
    instructions.style.display = 'none';
});

controls.addEventListener('unlock', () => {
    instructions.style.display = 'block';
});

scene.add(controls.getObject());

// Movement state
const moveState = { forward: false, backward: false, left: false, right: false };
document.addEventListener('keydown', (e) => {
    switch (e.code) {
        case 'KeyW': moveState.forward = true; break;
        case 'KeyS': moveState.backward = true; break;
        case 'KeyA': moveState.left = true; break;
        case 'KeyD': moveState.right = true; break;
    }
});
document.addEventListener('keyup', (e) => {
    switch (e.code) {
        case 'KeyW': moveState.forward = false; break;
        case 'KeyS': moveState.backward = false; break;
        case 'KeyA': moveState.left = false; break;
        case 'KeyD': moveState.right = false; break;
    }
});

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 1);
camera.add(pointLight); // Headlamp

// --- AUDIO SYSTEM ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playObservedSound() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
}

// --- BLINK & FOCUS MECHANIC ---
let isBlinking = false;
let focusStamina = 100;
const focusBar = document.querySelector('#focus-bar');
const focusHUD = document.querySelector('#focus-hud');
const uiOverlay = document.querySelector('#ui-overlay');

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isBlinking) {
        blink();
    }
});

function blink() {
    isBlinking = true;
    uiOverlay.style.background = 'black';
    focusStamina = Math.min(100, focusStamina + 20); // Blinking recovers a bit of focus
    setTimeout(() => {
        uiOverlay.style.background = 'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.4) 100%)';
        isBlinking = false;
    }, 150);
}

function updateFocus(delta, anyObserved) {
    if (anyObserved && !isBlinking) {
        focusStamina -= delta * 15; // Drain while observing
    } else {
        focusStamina += delta * 10; // Recover while not observing
    }
    focusStamina = Math.max(0, Math.min(100, focusStamina));
    focusBar.style.width = `${focusStamina}%`;

    if (focusStamina < 30) {
        focusHUD.classList.add('focus-low');
        if (focusStamina === 0 && !isBlinking) blink(); // Forced blink
    } else {
        focusHUD.classList.remove('focus-low');
    }
}

// --- QUANTUM SYSTEM ---
const quantumObjects = [];
const frustum = new THREE.Frustum();
const cameraViewProjectionMatrix = new THREE.Matrix4();

class QuantumObject {
    constructor(mesh, fluxBehavior, options = {}) {
        this.mesh = mesh;
        this.fluxBehavior = fluxBehavior;
        this.isObserved = false;
        this.entangledWith = options.entangledWith || []; // Array of other QuantumObjects
        this.superpositionStates = options.superpositionStates || null; // Array of positions

        const outlineGeo = mesh.geometry.clone();
        const outlineMat = new THREE.MeshBasicMaterial({
            color: mesh.material.color,
            side: THREE.BackSide,
            transparent: true,
            opacity: 0.5
        });
        this.outline = new THREE.Mesh(outlineGeo, outlineMat);
        this.outline.scale.multiplyScalar(1.02);
        mesh.add(this.outline);
    }

    checkObservation() {
        if (isBlinking || focusStamina <= 0) return false;
        camera.updateMatrixWorld();
        cameraViewProjectionMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(cameraViewProjectionMatrix);

        // Base observation
        let observed = frustum.intersectsObject(this.mesh);

        // Entanglement observation: if any entangled partner is seen, this is "observed"
        if (!observed) {
            for (const partner of this.entangledWith) {
                if (frustum.intersectsObject(partner.mesh)) {
                    observed = true;
                    break;
                }
            }
        }

        return observed;
    }

    update(time, delta) {
        const wasObserved = this.isObserved;
        this.isObserved = this.checkObservation();

        if (!this.isObserved) {
            this.fluxBehavior(this.mesh, time, delta);
            this.outline.material.opacity = 0.1;
            this.mesh.material.transparent = true;
            this.mesh.material.opacity = 0.3;
        } else {
            this.mesh.material.opacity = 1.0;
            this.outline.material.opacity = 0.8;

            if (!wasObserved) {
                playObservedSound();
                this.outline.scale.set(1.1, 1.1, 1.1);
                setTimeout(() => this.outline.scale.set(1.02, 1.02, 1.02), 50);

                // Superposition Collapse
                if (this.superpositionStates) {
                    const nextState = this.superpositionStates[Math.floor(Math.random() * this.superpositionStates.length)];
                    this.mesh.position.copy(nextState);
                }
            }
        }
    }
}

// --- WORLD BUILDING ---
const labyrinthSize = 70;
const wallHeight = 5;

// Floor
const floorGeo = new THREE.PlaneGeometry(labyrinthSize * 2, labyrinthSize * 2);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.9 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// Grid
const grid = new THREE.GridHelper(labyrinthSize * 2, 40, 0x222222, 0x111111);
scene.add(grid);

// Labyrinth Walls (Stable)
const wallMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 });
const createWall = (x, z, w, h, d, color = 0x111111) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({ color });
    const wall = new THREE.Mesh(geo, mat);
    wall.position.set(x, h / 2, z);
    scene.add(wall);
    return wall;
};

// Perimeter
createWall(0, labyrinthSize, labyrinthSize * 2, wallHeight, 1);
createWall(0, -labyrinthSize, labyrinthSize * 2, wallHeight, 1);
createWall(labyrinthSize, 0, 1, wallHeight, labyrinthSize * 2);
createWall(-labyrinthSize, 0, 1, wallHeight, labyrinthSize * 2);

// Quantum Puzzles
// 1. The Shifting Hallway
for (let i = 0; i < 5; i++) {
    const mesh = createWall(-20, -40 + i * 15, 8, wallHeight, 1, 0x00ffff);
    const speed = 2 + i;
    const qObj = new QuantumObject(mesh, (m, t, d) => {
        m.position.x = Math.sin(t * speed) * 10 - 20;
    });
    quantumObjects.push(qObj);
}

// 4. The Entangled Twins
const twinA_Mesh = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), new THREE.MeshStandardMaterial({ color: 0xffffff }));
twinA_Mesh.position.set(-45, 2, -45);
scene.add(twinA_Mesh);

const twinB_Mesh = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), new THREE.MeshStandardMaterial({ color: 0xffffff }));
twinB_Mesh.position.set(-45, 2, -35);
scene.add(twinB_Mesh);

const twinA = new QuantumObject(twinA_Mesh, (m, t, d) => { m.position.y = Math.sin(t * 3) * 2 + 2; });
const twinB = new QuantumObject(twinB_Mesh, (m, t, d) => { m.position.y = Math.cos(t * 3) * 2 + 2; });

twinA.entangledWith = [twinB];
twinB.entangledWith = [twinA];
quantumObjects.push(twinA, twinB);

// 5. Superposition Obelisks
for (let i = 0; i < 3; i++) {
    const geo = new THREE.ConeGeometry(2, 6, 4);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xff4444 }));
    mesh.position.set(45, 3, 30 + i * 15);
    scene.add(mesh);

    const states = [
        new THREE.Vector3(45, 3, 30 + i * 15),
        new THREE.Vector3(35, 3, 30 + i * 15),
        new THREE.Vector3(55, 3, 30 + i * 15)
    ];

    quantumObjects.push(new QuantumObject(mesh, (m, t, d) => {
        m.rotation.y += d * 10;
        m.position.x += Math.sin(t * 10) * 0.1;
    }, { superpositionStates: states }));
}

// --- GAME LOOP ---
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
let prevTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() / 1000;
    const delta = Math.min((performance.now() - prevTime) / 1000, 0.1);

    let anyObserved = false;
    quantumObjects.forEach(obj => {
        obj.update(time, delta);
        if (obj.isObserved) anyObserved = true;
    });

    if (controls.isLocked) {
        updateFocus(delta, anyObserved);

        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;

        direction.z = Number(moveState.forward) - Number(moveState.backward);
        direction.x = Number(moveState.right) - Number(moveState.left);
        direction.normalize();

        if (moveState.forward || moveState.backward) velocity.z -= direction.z * 400.0 * delta;
        if (moveState.left || moveState.right) velocity.x -= direction.x * 400.0 * delta;

        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta);

        // Keep on floor
        camera.position.y = 1.7;
    }

    renderer.render(scene, camera);
    prevTime = performance.now();
}

// Handle resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
