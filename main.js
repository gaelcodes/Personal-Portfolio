// ============================================
// 3D PORTFOLIO - THREE.JS SCENE & EFFECTS
// ============================================

let scene, camera, renderer, particles, shapes = [];
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
let scrollY = 0;
let animationId;

function init3DPortfolio() {
    initThreeJS();
    init3DCards();
    initScrollEffects();
}

// --------------------------------------------
// THREE.JS 3D BACKGROUND SCENE
// --------------------------------------------
function initThreeJS() {
    const canvas = document.getElementById('three-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c1208, 0.0008);

    // Camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 30;

    // Renderer
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0c1208, 1);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x4ade80, 0.3);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x64ffda, 1, 100);
    pointLight1.position.set(20, 20, 20);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x9d4edd, 0.8, 80);
    pointLight2.position.set(-20, -10, 10);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0x4ade80, 0.5, 60);
    pointLight3.position.set(0, 20, -20);
    scene.add(pointLight3);

    // Create 3D shapes
    createShapes();

    // Create floating particles
    createParticles();

    // Event listeners
    document.addEventListener('mousemove', onMouseMove);
    window.addEventListener('scroll', onScroll);
    window.addEventListener('resize', onWindowResize);

    // Start animation
    animate();
}

function createShapes() {
    const geometries = [
        new THREE.IcosahedronGeometry(3, 1),
        new THREE.OctahedronGeometry(2.5, 0),
        new THREE.TorusKnotGeometry(2, 0.6, 100, 16),
        new THREE.TorusGeometry(2.5, 0.8, 16, 100),
        new THREE.DodecahedronGeometry(2, 0),
        new THREE.TetrahedronGeometry(2.5, 0),
        new THREE.IcosahedronGeometry(4, 0),
        new THREE.OctahedronGeometry(3, 1),
        new THREE.TorusKnotGeometry(1.5, 0.4, 64, 8),
        new THREE.TorusGeometry(1.8, 0.5, 16, 50)
    ];

    const greenColors = [0x4ade80, 0x64ffda, 0x22c55e, 0x10b981, 0x14b8a6];
    const purpleAccents = [0x9d4edd, 0xa855f7, 0x7c3aed];

    for (let i = 0; i < 15; i++) {
        const geometry = geometries[i % geometries.length];
        
        // Mix of wireframe and solid materials
        const isWireframe = Math.random() > 0.4;
        const colorIndex = Math.random() > 0.8 
            ? Math.floor(Math.random() * purpleAccents.length) 
            : Math.floor(Math.random() * greenColors.length);
        
        const material = new THREE.MeshPhongMaterial({
            color: isWireframe ? greenColors[colorIndex] : (Math.random() > 0.8 ? purpleAccents[Math.floor(Math.random() * purpleAccents.length)] : greenColors[colorIndex]),
            wireframe: isWireframe,
            transparent: true,
            opacity: isWireframe ? 0.6 : 0.3,
            shininess: 100,
            emissive: greenColors[colorIndex],
            emissiveIntensity: 0.1
        });

        const mesh = new THREE.Mesh(geometry, material);

        // Random position spread across the scene
        mesh.position.x = (Math.random() - 0.5) * 80;
        mesh.position.y = (Math.random() - 0.5) * 80;
        mesh.position.z = (Math.random() - 0.5) * 40 - 10;

        // Random rotation
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;

        // Store animation properties
        mesh.userData = {
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.01,
                y: (Math.random() - 0.5) * 0.01,
                z: (Math.random() - 0.5) * 0.005
            },
            floatSpeed: 0.5 + Math.random() * 1,
            floatOffset: Math.random() * Math.PI * 2,
            floatAmplitude: 0.5 + Math.random() * 1.5,
            originalY: mesh.position.y
        };

        shapes.push(mesh);
        scene.add(mesh);
    }

    // Add some connecting lines between nearby shapes
    createConnections();
}

function createConnections() {
    const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.1
    });

    for (let i = 0; i < shapes.length; i++) {
        for (let j = i + 1; j < shapes.length; j++) {
            const distance = shapes[i].position.distanceTo(shapes[j].position);
            if (distance < 15 && Math.random() > 0.7) {
                const geometry = new THREE.BufferGeometry().setFromPoints([
                    shapes[i].position,
                    shapes[j].position
                ]);
                const line = new THREE.Line(geometry, lineMaterial);
                scene.add(line);
            }
        }
    }
}

function createParticles() {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1500;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 100;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.15,
        color: 0x64ffda,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });

    particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);
}

function onMouseMove(event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onScroll() {
    scrollY = window.pageYOffset;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    animationId = requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // Smooth camera follow mouse
    targetX += (mouseX * 3 - targetX) * 0.05;
    targetY += (mouseY * 2 - targetY) * 0.05;

    camera.position.x = targetX;
    camera.position.y = targetY;
    camera.lookAt(scene.position);

    // Rotate shapes and apply floating motion
    shapes.forEach((shape, index) => {
        shape.rotation.x += shape.userData.rotationSpeed.x;
        shape.rotation.y += shape.userData.rotationSpeed.y;
        shape.rotation.z += shape.userData.rotationSpeed.z;

        // Floating animation
        shape.position.y = shape.userData.originalY + 
            Math.sin(time * shape.userData.floatSpeed + shape.userData.floatOffset) * shape.userData.floatAmplitude;
    });

    // Rotate particles slowly
    if (particles) {
        particles.rotation.y = time * 0.02;
        particles.rotation.x = time * 0.01;
    }

    // Scroll-based rotation
    const scrollRotation = scrollY * 0.0005;
    scene.rotation.y = scrollRotation;

    renderer.render(scene, camera);
}

// --------------------------------------------
// 3D CARD TILT EFFECT
// --------------------------------------------
function init3DCards() {
    const tiltCards = document.querySelectorAll('.tilt-3d');
    
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });
}

// --------------------------------------------
// SCROLL-BASED 3D EFFECTS
// --------------------------------------------
function initScrollEffects() {
    // Parallax effect for hero content
    const hero = document.querySelector('.hero-content');
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            if (scrolled < window.innerHeight) {
                hero.style.transform = `translateZ(${scrolled * 0.1}px)`;
                hero.style.opacity = 1 - (scrolled / window.innerHeight);
            }
        });
    }

    // 3D depth effect on scroll for section containers
    const sectionContainers = document.querySelectorAll('.section .container');
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        sectionContainers.forEach((container, index) => {
            const rect = container.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
            if (isVisible) {
                const depth = (rect.top / window.innerHeight) * 20;
                container.style.transform = `translateZ(${Math.max(0, depth)}px)`;
                container.style.transition = 'transform 0.1s ease-out';
            }
        });
    });
}

// --------------------------------------------
// PERFORMANCE: Cleanup on page unload
// --------------------------------------------
window.addEventListener('beforeunload', () => {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    if (renderer) {
        renderer.dispose();
    }
});

// --------------------------------------------
// EXPORT FOR EXTERNAL USE
// --------------------------------------------
window.init3DPortfolio = init3DPortfolio;