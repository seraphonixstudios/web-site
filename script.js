// Seraphonix Studios - Complete Neural Sphere Interface
// 360° Positionable 3D Sphere with Functional Node Network

class SeraphonixSphere {
    constructor() {
        // Core Three.js components
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.sphereGroup = null;
        this.nodesContainer = null;
        
        // State
        this.nodes = [];
        this.nodeMeshes = [];
        this.connections = [];
        this.dataParticles = [];
        this.isDragging = false;
        this.isHoveringNode = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.rotationSpeed = { x: 0.002, y: 0.003 };
        this.targetRotationSpeed = { x: 0.002, y: 0.003 };
        this.zoom = this.isMobile ? 16 : 12;
        this.targetZoom = this.isMobile ? 16 : 12;
        
        // Raycasting
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        // Windows
        this.activeWindow = null;
        this.windowPositions = {};
        this.windowZIndex = 300;
        this.isAdmin = false;

// VPS / Neural-OS button handler - open in new tab ONCE
document.querySelectorAll('.quick-link[data-target="vps"], .nav-link-node[data-target="vps"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.open('/neural-os/', '_blank');
    });
});

        
        // Cart for store
        this.cart = [];
        // Mobile detection
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || (window.innerWidth < 768);
        this.starCount = this.isMobile ? 100 : 800;
        this.pixelRatio = this.isMobile ? Math.min(window.devicePixelRatio, 1.5) : Math.min(window.devicePixelRatio, 2);

// ===== DIAGNOSTIC LOGGING =====
window.SERAPHONIX_DEBUG = {
    log: function(type, msg, data) {
        console.log('[SERAPHONIX ' + type + ']', msg, data || '');
        // Store in sessionStorage for debugging
        const logs = JSON.parse(sessionStorage.getItem('seraphonix_logs') || '[]');
        logs.push({ time: new Date().toISOString(), type, msg, data });
        if (logs.length > 50) logs.shift();
        sessionStorage.setItem('seraphonix_logs', JSON.stringify(logs));
    },
    getLogs: function() {
        return JSON.parse(sessionStorage.getItem('seraphonix_logs') || '[]');
    }
};

// Wrap key functions with diagnostics
const originalInit = this.init.bind(this);
this.init = function() {
    window.SERAPHONIX_DEBUG.log('INFO', 'Initializing sphere...');
    try {
        originalInit();
        window.SERAPHONIX_DEBUG.log('INFO', 'Sphere initialized successfully');
    } catch (e) {
        window.SERAPHONIX_DEBUG.log('ERROR', 'Init failed: ' + e.message, e.stack);
        throw e;
    }
};

const originalOpenWindow = this.openWindow.bind(this);
this.openWindow = function(nodeId) {
    window.SERAPHONIX_DEBUG.log('INFO', 'Opening window: ' + nodeId);
    try {
        originalOpenWindow(nodeId);
    } catch (e) {
        window.SERAPHONIX_DEBUG.log('ERROR', 'Open window failed: ' + e.message);
    }
};

        
        // Node definitions
        this.nodeData = [
            { 
                id: 'central', 
                name: 'SERAPHONIX', 
                color: 0x00D4FF, 
                size: this.isMobile ? 1.5 : 1.2, 
                isCentral: true,
                description: 'Main hub and introduction'
            },
            { 
                id: 'navigation', 
                name: 'NAVIGATION', 
                color: 0x7000FF, 
                size: this.isMobile ? 0.7 : 0.5,
                description: 'Network map and quick links'
            },
            { 
                id: 'lore', 
                name: 'LORE', 
                color: 0xFF006E, 
                size: 0.5,
                description: 'Origin story and mythology'
            },
            { 
                id: 'brand', 
                name: 'BRAND', 
                color: 0xFFB800, 
                size: 0.5,
                description: 'Identity, colors, typography'
            },
            { 
                id: 'genesis', 
                name: 'GENESIS', 
                color: 0xFF006E, 
                size: 0.5,
                description: 'AI Image Generation Engine'
            },
            { 
                id: 'store', 
                name: 'STORE', 
                color: 0x00FF88, 
                size: 0.5,
                description: 'Atlantiplex Digital Marketplace'
            },
            { 
                id: 'vps', 
                name: 'VPS', 
                color: 0xFF3333, 
                size: 0.5,
                description: 'Server management (Admin)',
                adminOnly: true
            }
        ];
        
        this.init();
    }
    
    init() {
        // Mobile detection
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
        if (this.isMobile) {
            this.zoom = 18;
            console.log('Seraphonix: Mobile mode enabled');
        }
        
        // Auto-hide loading screen after 5 seconds
        setTimeout(() => {
            const ls = document.getElementById('loading-screen');
            if (ls) {
                ls.classList.add('hidden');
                setTimeout(() => { if (ls.parentNode) ls.remove(); }, 600);
            }
        }, 5000);

        this.setupScene();
        this.createSphere();
        this.createNodes();
        this.createConnections();
        this.createDataParticles();
        this.setupLighting();
        this.setupEvents();
        this.setupUI();
        this.startAnimationLoop();
        this.startClock();
        
        // Auto-open central node after loading
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
            setTimeout(() => this.openWindow('central'), 500);
        }, 3000);
    }
    
    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050508);
        this.scene.fog = new THREE.FogExp2(0x050508, 0.02);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = this.zoom;
        
        // Get canvas
        const canvas = document.getElementById('sphere-canvas');
        if (!canvas) {
            console.error('Canvas element not found!');
            return;
        }
        
        // Renderer
        this.renderer = window.__sphereRenderer = new THREE.WebGLRenderer({ powerPreference: this.isMobile ? 'low-power' : 'high-performance',
            canvas: canvas,
            antialias: !this.isMobile,
            alpha: false,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(this.isMobile ? 1 : Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x050508);
        
        // Starfield background
        this.createStarfield();
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsCount = this.isMobile ? 100 : 2000;
        const posArray = new Float32Array(starsCount * 3);
        const colorArray = new Float32Array(starsCount * 3);
        
        for (let i = 0; i < starsCount; i++) {
            const i3 = i * 3;
            // Position
            posArray[i3] = (Math.random() - 0.5) * 200;
            posArray[i3 + 1] = (Math.random() - 0.5) * 200;
            posArray[i3 + 2] = (Math.random() - 0.5) * 200;
            
            // Color (cyan/blue/white)
            const colorType = Math.random();
            if (colorType < 0.3) {
                colorArray[i3] = 0;
                colorArray[i3 + 1] = 0.83;
                colorArray[i3 + 2] = 1;
            } else if (colorType < 0.6) {
                colorArray[i3] = 0.44;
                colorArray[i3 + 1] = 0;
                colorArray[i3 + 2] = 1;
            } else {
                colorArray[i3] = 1;
                colorArray[i3 + 1] = 1;
                colorArray[i3 + 2] = 1;
            }
        }
        
        starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        starsGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
        
        const starsMaterial = new THREE.PointsMaterial({
            size: 0.15,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });
        
        const starsMesh = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starsMesh);
    }
    
    createSphere() {
        // Main sphere group - everything rotates together
        this.sphereGroup = new THREE.Group();
        this.scene.add(this.sphereGroup);
        
        // Create the Seraph visual elements
        this.createSeraphWings();
        this.createSeraphEyes();
        this.createLightRays();
        
        // Outer wireframe sphere - the "aura"
        const outerGeo = new THREE.IcosahedronGeometry(4, 2);
        const outerWireframe = new THREE.WireframeGeometry(outerGeo);
        const outerMaterial = new THREE.LineBasicMaterial({
            color: 0x00D4FF,
            transparent: true,
            opacity: 0.08
        });
        const outerSphere = new THREE.LineSegments(outerWireframe, outerMaterial);
        this.sphereGroup.add(outerSphere);
        
        // Inner sanctum sphere
        const innerGeo = new THREE.IcosahedronGeometry(2.5, 1);
        const innerWireframe = new THREE.WireframeGeometry(innerGeo);
        const innerMaterial = new THREE.LineBasicMaterial({
            color: 0xFFB800,
            transparent: true,
            opacity: 0.1
        });
        const innerSphere = new THREE.LineSegments(innerWireframe, innerMaterial);
        this.sphereGroup.add(innerSphere);
        
        // Ethereal glow shell
        const glowGeo = new THREE.IcosahedronGeometry(4.2, 1);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00D4FF,
            transparent: true,
            opacity: 0.015,
            side: THREE.BackSide
        });
        const glowSphere = new THREE.Mesh(glowGeo, glowMaterial);
        this.sphereGroup.add(glowSphere);
        
        // Nodes container - rotates with sphere
        this.nodesContainer = new THREE.Group();
        this.sphereGroup.add(this.nodesContainer);
        
        // Sacred rings (orbital paths)
        this.createSacredRings();
    }
    
    createSeraphWings() {
        // Six wings representing the six pillars
        const wingConfigs = [
            { color: 0x00D4FF, angle: 0, name: 'Design' },      // Cyan - Design
            { color: 0x7000FF, angle: 60, name: 'Development' }, // Violet - Development  
            { color: 0xFF006E, angle: 120, name: 'AI' },        // Pink - AI
            { color: 0x00FF88, angle: 180, name: 'Infrastructure' }, // Green - Infrastructure
            { color: 0xFFB800, angle: 240, name: 'Commerce' },  // Gold - Commerce
            { color: 0xFF3333, angle: 300, name: 'Story' }      // Red - Story
        ];
        
        this.seraphWings = [];
        
        wingConfigs.forEach((config, index) => {
            // Create wing geometry - flowing light beams
            const wingGroup = new THREE.Group();
            
            // Main wing beam
            const wingGeo = new THREE.CylinderGeometry(0.02, 0.08, 6, 8);
            const wingMat = new THREE.MeshBasicMaterial({
                color: config.color,
                transparent: true,
                opacity: 0.3
            });
            const wing = new THREE.Mesh(wingGeo, wingMat);
            
            // Position wing radiating from center
            const angleRad = (config.angle * Math.PI) / 180;
            wing.position.x = Math.cos(angleRad) * 3;
            wing.position.y = Math.sin(angleRad) * 0.5;
            wing.position.z = Math.sin(angleRad) * 3;
            
            // Rotate to point outward
            wing.lookAt(0, 0, 0);
            wing.rotateX(Math.PI / 2);
            
            // Wing glow
            const glowGeo = new THREE.CylinderGeometry(0.05, 0.15, 6, 8);
            const glowMat = new THREE.MeshBasicMaterial({
                color: config.color,
                transparent: true,
                opacity: 0.1
            });
            const wingGlow = new THREE.Mesh(glowGeo, glowMat);
            wingGlow.position.copy(wing.position);
            wingGlow.rotation.copy(wing.rotation);
            
            // Wing tip light
            const tipGeo = new THREE.SphereGeometry(0.15, 16, 16);
            const tipMat = new THREE.MeshBasicMaterial({
                color: config.color,
                transparent: true,
                opacity: 0.6
            });
            const wingTip = new THREE.Mesh(tipGeo, tipMat);
            wingTip.position.x = Math.cos(angleRad) * 6;
            wingTip.position.y = Math.sin(angleRad) * 0.5;
            wingTip.position.z = Math.sin(angleRad) * 6;
            
            wingGroup.add(wing);
            wingGroup.add(wingGlow);
            wingGroup.add(wingTip);
            
            wingGroup.userData = {
                name: config.name,
                angle: config.angle,
                pulsePhase: index * 0.5
            };
            
            this.sphereGroup.add(wingGroup);
            this.seraphWings.push(wingGroup);
        });
    }
    
    createSeraphEyes() {
        // Many-eyed being - orbiting points of light
        const eyeCount = 12;
        this.seraphEyes = [];
        
        for (let i = 0; i < eyeCount; i++) {
            const eyeGeo = new THREE.SphereGeometry(0.08, 16, 16);
            const eyeMat = new THREE.MeshBasicMaterial({
                color: 0xFFFFFF,
                transparent: true,
                opacity: 0.8
            });
            const eye = new THREE.Mesh(eyeGeo, eyeMat);
            
            // Position in orbital paths around the sphere
            const angle = (i / eyeCount) * Math.PI * 2;
            const radius = 5 + Math.random() * 1.5;
            const height = (Math.random() - 0.5) * 3;
            
            eye.position.x = Math.cos(angle) * radius;
            eye.position.y = height;
            eye.position.z = Math.sin(angle) * radius;
            
            eye.userData = {
                basePosition: eye.position.clone(),
                orbitAngle: angle,
                orbitRadius: radius,
                orbitSpeed: 0.002 + Math.random() * 0.003,
                pulsePhase: Math.random() * Math.PI * 2
            };
            
            // Eye glow
            const eyeGlowGeo = new THREE.SphereGeometry(0.2, 16, 16);
            const eyeGlowMat = new THREE.MeshBasicMaterial({
                color: 0xFFFFFF,
                transparent: true,
                opacity: 0.2
            });
            const eyeGlow = new THREE.Mesh(eyeGlowGeo, eyeGlowMat);
            eye.add(eyeGlow);
            
            this.sphereGroup.add(eye);
            this.seraphEyes.push(eye);
        }
    }
    
    createLightRays() {
        // Rays of creation emanating from center
        const rayCount = 24;
        this.lightRays = [];
        
        for (let i = 0; i < rayCount; i++) {
            const rayGeo = new THREE.CylinderGeometry(0.005, 0.02, 8, 4);
            const rayMat = new THREE.MeshBasicMaterial({
                color: 0x00D4FF,
                transparent: true,
                opacity: 0.15
            });
            const ray = new THREE.Mesh(rayGeo, rayMat);
            
            // Random direction from center
            const phi = Math.random() * Math.PI * 2;
            const theta = Math.random() * Math.PI;
            
            ray.position.x = Math.sin(theta) * Math.cos(phi) * 4;
            ray.position.y = Math.sin(theta) * Math.sin(phi) * 4;
            ray.position.z = Math.cos(theta) * 4;
            
            ray.lookAt(0, 0, 0);
            ray.rotateX(Math.PI / 2);
            
            ray.userData = {
                pulsePhase: Math.random() * Math.PI * 2,
                baseOpacity: 0.15
            };
            
            this.sphereGroup.add(ray);
            this.lightRays.push(ray);
        }
    }
    
    createSacredRings() {
        this.orbitalRings = [];
        const ringConfigs = [
            { radius: 5.5, color: 0x7000FF, speed: 0.002, rotation: { x: 0.5, y: 0.3 } },
            { radius: 6.5, color: 0xFF006E, speed: -0.0015, rotation: { x: 1.2, y: 0.7 } },
            { radius: 7.5, color: 0x00FF88, speed: 0.001, rotation: { x: 0.8, y: 1.2 } }
        ];
        
        ringConfigs.forEach(config => {
            const ringGeo = new THREE.TorusGeometry(config.radius, 0.02, 16, 100);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: config.color,
                transparent: true,
                opacity: 0.2
            });
            const ring = new THREE.Mesh(ringGeo, ringMaterial);
            ring.rotation.x = config.rotation.x;
            ring.rotation.y = config.rotation.y;
            ring.userData = { rotationSpeed: config.speed };
            this.scene.add(ring);
            this.orbitalRings.push(ring);
        });
    }
    
    createNodes() {
        this.nodeData.forEach((node, index) => {
            let position;
            
            if (node.isCentral) {
                position = new THREE.Vector3(0, 0, 0);
            } else {
                // Distribute nodes in a spherical pattern
                const phi = Math.acos(-1 + (2 * index) / this.nodeData.length);
                const theta = Math.sqrt(this.nodeData.length * Math.PI) * phi;
                const radius = 2.8;
                
                position = new THREE.Vector3(
                    radius * Math.cos(theta) * Math.sin(phi),
                    radius * Math.sin(theta) * Math.sin(phi),
                    radius * Math.cos(phi)
                );
            }
            
            // Create node with fire
            const nodeGroup = new THREE.Group();
            nodeGroup.position.copy(position);
            
            // Main sphere (the node)
            const geometry = new THREE.SphereGeometry(node.size, 32, 32);
            const material = new THREE.MeshPhongMaterial({
                color: node.color,
                emissive: node.color,
                emissiveIntensity: 0.4,
                shininess: 100,
                specular: 0xffffff
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            nodeGroup.add(mesh);
            
            // Single glow aura
            const glowGeo = new THREE.SphereGeometry(node.size * 2, 32, 32);
            const glowMat = new THREE.MeshBasicMaterial({
                color: node.color,
                transparent: true,
                opacity: node.isCentral ? 0.2 : 0.1,
                blending: THREE.AdditiveBlending
            });
            const glow = new THREE.Mesh(glowGeo, glowMat);
            nodeGroup.add(glow);
            
            // Store references
            mesh.userData = {
                id: node.id,
                originalScale: node.size,
                isCentral: node.isCentral || false,
                adminOnly: node.adminOnly || false,
                pulsePhase: Math.random() * Math.PI * 2,
                originalPosition: position.clone(),
                nodeGroup: nodeGroup,
                mainMesh: mesh,
                glowMesh: glow
            };
            
            this.nodesContainer.add(nodeGroup);
            this.nodeMeshes.push(mesh);
            
            // Create fire particles
            this.createNodeFire(nodeGroup, node.color, node.isCentral);
            
            // Create label
            this.createNodeLabel(node);
        });
    }
    
    createNodeFire(nodeGroup, color, isCentral) {
        const particleCount = isCentral ? 20 : 8;
        
        const particleGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 0.6 + Math.random() * 0.4;
            
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 0.3;
            positions[i * 3 + 2] = Math.sin(angle) * radius;
            
            // Fire colors
            const fireType = Math.random();
            if (fireType < 0.5) {
                colors[i * 3] = 1.0;
                colors[i * 3 + 1] = 0.6;
                colors[i * 3 + 2] = 0.0;
            } else {
                colors[i * 3] = 1.0;
                colors[i * 3 + 1] = 0.9;
                colors[i * 3 + 2] = 0.2;
            }
        }
        
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const particleMat = new THREE.PointsMaterial({
            size: 0.06,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending
        });
        
        const fireSystem = new THREE.Points(particleGeo, particleMat);
        nodeGroup.add(fireSystem);
        
        nodeGroup.userData.fire = {
            system: fireSystem,
            positions: positions,
            velocities: Array(particleCount).fill().map(() => ({
                y: 0.008 + Math.random() * 0.008,
                x: (Math.random() - 0.5) * 0.003,
                z: (Math.random() - 0.5) * 0.003
            })),
            basePositions: [...positions]
        };
    }
    
    createNodeLabel(node) {
        const label = document.createElement('div');
        label.className = 'node-label';
        label.textContent = node.name;
        label.id = `label-${node.id}`;
        if (node.adminOnly) {
            label.classList.add('admin-label');
        }
        document.getElementById('node-labels').appendChild(label);
        
        this.nodes.push({
            id: node.id,
            mesh: this.nodeMeshes[this.nodeMeshes.length - 1],
            label: label,
            data: node
        });
    }
    
    createConnections() {
        const centralNode = this.nodeMeshes[0];
        
        // Connect central to all other nodes
        for (let i = 1; i < this.nodeMeshes.length; i++) {
            this.createConnectionLine(centralNode, this.nodeMeshes[i], 0x00D4FF, 0.15);
        }
        
        // Create some inter-node connections
        for (let i = 1; i < this.nodeMeshes.length - 1; i++) {
            for (let j = i + 1; j < this.nodeMeshes.length; j++) {
                if (Math.random() > 0.6) {
                    this.createConnectionLine(
                        this.nodeMeshes[i], 
                        this.nodeMeshes[j], 
                        0x7000FF, 
                        0.06
                    );
                }
            }
        }
    }
    
    createConnectionLine(nodeA, nodeB, color, opacity) {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(6);
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: opacity
        });
        
        const line = new THREE.Line(geometry, material);
        this.nodesContainer.add(line);
        
        this.connections.push({
            line: line,
            startNode: nodeA,
            endNode: nodeB
        });
    }
    
    createDataParticles() {
        const particleGeo = new THREE.SphereGeometry(0.06, 8, 8);
        
        for (let i = 0; i < 20; i++) {
            const particleMat = new THREE.MeshBasicMaterial({
                color: 0x00D4FF,
                transparent: true,
                opacity: 0.9
            });
            
            const particle = new THREE.Mesh(particleGeo, particleMat);
            
            // Assign to random connection
            const connectionIndex = Math.floor(Math.random() * this.connections.length);
            const connection = this.connections[connectionIndex];
            
            if (connection) {
                particle.userData = {
                    connection: connection,
                    progress: Math.random(),
                    speed: 0.003 + Math.random() * 0.005
                };
                
                this.nodesContainer.add(particle);
                this.dataParticles.push(particle);
            }
        }
    }
    
    setupLighting() {
        const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
        this.scene.add(ambientLight);
        
        const pointLight1 = new THREE.PointLight(0x00D4FF, 1.5, 50);
        pointLight1.position.set(10, 10, 10);
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x7000FF, 1.5, 50);
        pointLight2.position.set(-10, -10, 10);
        this.scene.add(pointLight2);
        
        const pointLight3 = new THREE.PointLight(0xFF006E, 1, 50);
        pointLight3.position.set(0, 10, -10);
        this.scene.add(pointLight3);
    }
    
    setupEvents() {
        const canvas = document.getElementById('sphere-canvas');
        
        // MOBILE: Add touch event handlers
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            this.setupTouchEvents(canvas);
        }

        
        // Window resize
        window.addEventListener('resize', () => this.onResize(), false);
        
        // Mouse events
        canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                this.isDragging = true;
                this.previousMousePosition = { x: e.clientX, y: e.clientY };
                canvas.style.cursor = 'grabbing';
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            // Update mouse for raycasting
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            
            // Handle rotation
            if (this.isDragging) {
                const deltaX = e.clientX - this.previousMousePosition.x;
                const deltaY = e.clientY - this.previousMousePosition.y;
                
                // Rotate the entire sphere group
                this.sphereGroup.rotation.y += deltaX * 0.008;
                this.sphereGroup.rotation.x += deltaY * 0.008;
                
                this.previousMousePosition = { x: e.clientX, y: e.clientY };
            }
            
            // Check node hover
            this.checkNodeIntersection();
        });
        
        document.addEventListener('mouseup', () => {
            this.isDragging = false;
            canvas.style.cursor = 'grab';
        });
        
        // Click to open windows
        canvas.addEventListener('click', (e) => {
            if (!this.isDragging) {
                this.handleNodeClick();
            }
        });
        
        // Double click to reset
        canvas.addEventListener('dblclick', () => {
            this.resetView();
        });
        
        // Zoom slider
        document.getElementById('zoom-slider')?.addEventListener('input', (e) => {
            const value = e.target.value;
            this.targetZoom = 50 / (value / 100) + 2;
        });
        
        // Speed slider
        document.getElementById('speed-slider')?.addEventListener('input', (e) => {
            const value = e.target.value;
            this.targetRotationSpeed.x = value / 5000;
            this.targetRotationSpeed.y = value / 5000;
        });
        
        // Reset button
        document.getElementById('reset-view')?.addEventListener('click', () => {
            this.resetView();
        });
        
        // Admin button
        document.getElementById('admin-btn')?.addEventListener('click', () => {
            this.showVPSAuth();
        });
    }
    
    checkNodeIntersection() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.nodeMeshes);
        const canvas = document.getElementById('sphere-canvas');
        
        // Reset all nodes
        this.nodeMeshes.forEach(mesh => {
            if (!mesh.userData.isHovered) {
                const nodeGroup = mesh.userData.nodeGroup;
                if (nodeGroup) {
                    nodeGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
                }
            }
        });
        
        // Hide all labels
        document.querySelectorAll('.node-label').forEach(label => {
            label.classList.remove('visible');
        });
        
        this.isHoveringNode = false;
        
        // Handle intersection
        if (intersects.length > 0) {
            const mesh = intersects[0].object;
            this.isHoveringNode = true;
            
            // Scale up node
            const nodeGroup = mesh.userData.nodeGroup;
            if (nodeGroup) {
                nodeGroup.scale.lerp(new THREE.Vector3(1.3, 1.3, 1.3), 0.2);
            }
            mesh.userData.isHovered = true;
            
            // Show label
            const node = this.nodes.find(n => n.mesh === mesh);
            if (node) {
                node.label.classList.add('visible');
            }
            
            canvas.style.cursor = 'pointer';
        } else {
            canvas.style.cursor = this.isDragging ? 'grabbing' : 'grab';
            
            this.nodeMeshes.forEach(mesh => {
                mesh.userData.isHovered = false;
            });
        }
    }
    
    handleNodeClick() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.nodeMeshes);
        
        if (intersects.length > 0) {
            const mesh = intersects[0].object;
            const nodeId = mesh.userData.id;
            
            // Check admin access
            if (mesh.userData.adminOnly && !this.isAdmin) {
                this.showVPSAuth();
                return;
            }
            
            this.openWindow(nodeId);
            
            // Click pulse
            const nodeGroup = mesh.userData.nodeGroup;
            if (nodeGroup) {
                nodeGroup.scale.setScalar(1.3);
                setTimeout(() => {
                    nodeGroup.scale.setScalar(1.0);
                }, 200);
            }
        }
    }
    
    resetView() {
        gsap.to(this.sphereGroup.rotation, {
            x: 0,
            y: 0,
            z: 0,
            duration: 1,
            ease: 'power2.out'
        });
        
        this.targetZoom = 12;
        document.getElementById('zoom-slider').value = 100;
    }
    
    updateConnections() {
        this.connections.forEach(conn => {
            const positions = conn.line.geometry.attributes.position.array;
            positions[0] = conn.startNode.position.x;
            positions[1] = conn.startNode.position.y;
            positions[2] = conn.startNode.position.z;
            positions[3] = conn.endNode.position.x;
            positions[4] = conn.endNode.position.y;
            positions[5] = conn.endNode.position.z;
            conn.line.geometry.attributes.position.needsUpdate = true;
        });
    }
    
    updateNodeLabels() {
        this.nodes.forEach(node => {
            // Hide admin nodes if not admin
            if (node.data.adminOnly && !this.isAdmin) {
                node.label.style.display = 'none';
                return;
            }
            node.label.style.display = 'block';
            
            // Get world position
            const vector = new THREE.Vector3();
            node.mesh.getWorldPosition(vector);
            
            // Check if behind sphere
            const cameraDirection = new THREE.Vector3();
            this.camera.getWorldDirection(cameraDirection);
            const nodeDirection = vector.clone().sub(this.camera.position).normalize();
            const dot = cameraDirection.dot(nodeDirection);
            const isBehind = dot < -0.2;
            
            // Project to screen
            vector.project(this.camera);
            
            const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-(vector.y * 0.5) + 0.5) * window.innerHeight;
            
            node.label.style.left = `${x}px`;
            node.label.style.top = `${y + 35}px`;
            node.label.style.opacity = isBehind ? '0.15' : '1';
            node.label.style.zIndex = isBehind ? '1' : '60';
        });
    }
    
    updateDataParticles() {
        this.dataParticles.forEach(particle => {
            const data = particle.userData;
            data.progress += data.speed;
            
            if (data.progress >= 1) {
                data.progress = 0;
            }
            
            const startPos = data.connection.startNode.position;
            const endPos = data.connection.endNode.position;
            
            particle.position.lerpVectors(startPos, endPos, data.progress);
            
            // Fade effect
            particle.material.opacity = Math.sin(data.progress * Math.PI) * 0.8;
        });
    }
    
    startAnimationLoop() {
        const animate = () => {
            requestAnimationFrame(animate);
            
            // Smooth rotation speed transition
            this.rotationSpeed.x += (this.targetRotationSpeed.x - this.rotationSpeed.x) * 0.05;
            this.rotationSpeed.y += (this.targetRotationSpeed.y - this.rotationSpeed.y) * 0.05;
            
            // Auto-rotate sphere
            this.sphereGroup.rotation.y += this.rotationSpeed.y;
            this.sphereGroup.rotation.x += this.rotationSpeed.x * 0.5;
            
            // Rotate sacred rings independently
            this.orbitalRings.forEach(ring => {
                ring.rotation.x += ring.userData.rotationSpeed;
                ring.rotation.y += ring.userData.rotationSpeed * 0.5;
            });
            
            // Counter-rotate nodes for dynamic effect
            this.nodesContainer.rotation.y -= this.rotationSpeed.y * 0.3;
            
            // Seraph wing animation - perpetually in motion
            const time = Date.now() * 0.001;
            
            // Animate Seraph wings (gentle pulsing)
            if (this.seraphWings) {
                this.seraphWings.forEach((wingGroup, index) => {
                    const pulse = Math.sin(time * 0.5 + wingGroup.userData.pulsePhase) * 0.08 + 1;
                    wingGroup.scale.setScalar(pulse);
                    
                    // Gentle wing flutter
                    wingGroup.rotation.z = Math.sin(time + index) * 0.03;
                });
            }
            
            // Animate Seraph eyes - orbit and blink
            if (this.seraphEyes) {
                this.seraphEyes.forEach(eye => {
                    const data = eye.userData;
                    
                    // Orbit around center
                    data.orbitAngle += data.orbitSpeed;
                    eye.position.x = Math.cos(data.orbitAngle) * data.orbitRadius;
                    eye.position.z = Math.sin(data.orbitAngle) * data.orbitRadius;
                    
                    // Vertical drift
                    eye.position.y = data.basePosition.y + Math.sin(time + data.pulsePhase) * 0.3;
                    
                    // Blink/pulse
                    const eyePulse = Math.sin(time * 2 + data.pulsePhase) * 0.2 + 0.8;
                    eye.material.opacity = eyePulse;
                    eye.children[0].material.opacity = eyePulse * 0.2;
                });
            }
            
            // Animate light rays - breathing effect
            if (this.lightRays) {
                this.lightRays.forEach((ray, index) => {
                    const pulse = Math.sin(time * 0.3 + ray.userData.pulsePhase) * 0.1 + 1;
                    ray.material.opacity = ray.userData.baseOpacity * pulse;
                });
            }
            
            // Node glow pulse
            this.nodeMeshes.forEach((mesh) => {
                const pulseData = mesh.userData;
                const glowMesh = pulseData.glowMesh;
                
                if (glowMesh) {
                    // Gentle glow breathing
                    const pulse = Math.sin(time + pulseData.pulsePhase) * 0.1 + 1;
                    glowMesh.scale.setScalar(pulse);
                }
                
                // Fire animation
                const nodeGroup = pulseData.nodeGroup;
                if (nodeGroup && nodeGroup.userData.fire) {
                    const fire = nodeGroup.userData.fire;
                    const positions = fire.system.geometry.attributes.position.array;
                    
                    for (let i = 0; i < fire.velocities.length; i++) {
                        const vel = fire.velocities[i];
                        
                        // Move fire upward
                        positions[i * 3 + 1] += vel.y;
                        positions[i * 3] += vel.x + Math.sin(time + i) * 0.002;
                        positions[i * 3 + 2] += vel.z + Math.cos(time + i) * 0.002;
                        
                        // Reset if too high
                        if (positions[i * 3 + 1] > 0.8) {
                            positions[i * 3 + 1] = -0.4;
                            positions[i * 3] = fire.basePositions[i * 3];
                            positions[i * 3 + 2] = fire.basePositions[i * 3 + 2];
                        }
                    }
                    
                    fire.system.geometry.attributes.position.needsUpdate = true;
                }
            });
            
            // Update zoom
            this.zoom += (this.targetZoom - this.zoom) * 0.1;
            this.camera.position.z = this.zoom;
            
            // Update connections
            this.updateConnections();
            
            // Update particles
            this.updateDataParticles();
            
            // Update labels
            this.updateNodeLabels();
            
            
            
            // Update HUD
            this.updateHUD();
            
            // Render
            if (this.renderer && this.scene && this.camera) {
                this.renderer.render(this.scene, this.camera);
            }
        };
        
        animate();
    }
    
    updateHUD() {
        document.getElementById('coord-x').textContent = this.sphereGroup.rotation.x.toFixed(2);
        document.getElementById('coord-y').textContent = this.sphereGroup.rotation.y.toFixed(2);
        document.getElementById('coord-z').textContent = this.sphereGroup.rotation.z.toFixed(2);
    }
    
    startClock() {
        const updateClock = () => {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            document.getElementById('clock').textContent = timeString;
        };
        updateClock();
        setInterval(updateClock, 1000);
    }
    
    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    // Window Management
    setupUI() {
        // Window controls
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const windowEl = e.target.closest('.content-window');
                const nodeId = windowEl.dataset.node;
                this.closeWindow(nodeId);
            });
        });
        
        document.querySelectorAll('.minimize-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const windowEl = e.target.closest('.content-window');
                windowEl.classList.toggle('minimized');
            });
        });
        
        document.querySelectorAll('.maximize-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const windowEl = e.target.closest('.content-window');
                windowEl.classList.toggle('maximized');
            });
        });
        
        // Window dragging
        let draggedWindow = null;
        let dragOffset = { x: 0, y: 0 };
        
        document.querySelectorAll('.window-header').forEach(header => {
            header.addEventListener('mousedown', (e) => {
                if (e.target.closest('.window-controls')) return;
                
                draggedWindow = header.closest('.content-window');
                this.focusWindow(draggedWindow);
                
                const rect = draggedWindow.getBoundingClientRect();
                dragOffset.x = e.clientX - rect.left;
                dragOffset.y = e.clientY - rect.top;
            });
        });
        
        document.addEventListener('mousemove', (e) => {
            if (draggedWindow && !draggedWindow.classList.contains('maximized')) {
                draggedWindow.style.left = `${e.clientX - dragOffset.x}px`;
                draggedWindow.style.top = `${e.clientY - dragOffset.y}px`;
                
                const nodeId = draggedWindow.dataset.node;
                this.windowPositions[nodeId] = {
                    x: e.clientX - dragOffset.x,
                    y: e.clientY - dragOffset.y
                };
            }
        });
        
        document.addEventListener('mouseup', () => {
            draggedWindow = null;
        });
        
        // Quick links
        document.querySelectorAll('.quick-link, .nav-item, .nav-link-node').forEach(link => {
            link.addEventListener('click', (e) => {
                const target = link.dataset.target;
                if (target) {
                    if (target === 'vps' && !this.isAdmin) {
                        this.showVPSAuth();
                        return;
                    }
                    this.openWindow(target);
                }
            });
        });
        
        // Lore navigation
        this.setupLoreNavigation();
        
        // Brand tabs
        this.setupBrandTabs();
        
        // Store categories
        this.setupStoreCategories();
        
        // Store add to cart
        this.setupStoreCart();
        
        // Admin authentication
        this.setupAdminAuth();
        
        // Waitlist form
        this.setupWaitlistForm();
    }
    
    openWindow(nodeId) {
        const windowEl = document.getElementById(`window-${nodeId}`);
        if (!windowEl) return;
        
        if (windowEl.classList.contains('active')) {
            this.focusWindow(windowEl);
            return;
        }
        
        // Position window
        if (!this.windowPositions[nodeId]) {
            const offset = Object.keys(this.windowPositions).length * 40;
            this.windowPositions[nodeId] = {
                x: 80 + offset,
                y: 60 + offset
            };
        }
        
        windowEl.style.left = `${this.windowPositions[nodeId].x}px`;
        windowEl.style.top = `${this.windowPositions[nodeId].y}px`;
        
        windowEl.classList.add('active');
        this.focusWindow(windowEl);
    }
    
    closeWindow(nodeId) {
        const windowEl = document.getElementById(`window-${nodeId}`);
        if (windowEl) {
            windowEl.classList.remove('active', 'maximized');
            delete this.windowPositions[nodeId];
        }
    }
    
    focusWindow(windowEl) {
        this.windowZIndex++;
        windowEl.style.zIndex = this.windowZIndex;
        this.activeWindow = windowEl;
    }
    
    showVPSAuth() {
        const vpsWindow = document.getElementById('window-vps');
        vpsWindow.classList.add('active');
        this.focusWindow(vpsWindow);
        
        if (!this.isAdmin) {
            document.getElementById('vps-auth').classList.remove('hidden');
            document.getElementById('admin-password').focus();
        }
    }
    
    setupLoreNavigation() {
        let currentChapter = 1;
        const totalChapters = 3;
        
        const updateChapter = (newChapter) => {
            document.querySelector(`.chapter[data-chapter="${currentChapter}"]`)?.classList.remove('active');
            currentChapter = newChapter;
            document.querySelector(`.chapter[data-chapter="${currentChapter}"]`)?.classList.add('active');
            
            document.querySelector('.prev-btn').disabled = currentChapter === 1;
            document.querySelector('.next-btn').disabled = currentChapter === totalChapters;
            
            document.querySelectorAll('.chapter-dots .dot').forEach((dot, idx) => {
                dot.classList.toggle('active', idx + 1 === currentChapter);
            });
        };
        
        document.querySelector('.next-btn')?.addEventListener('click', () => {
            if (currentChapter < totalChapters) {
                updateChapter(currentChapter + 1);
            }
        });
        
        document.querySelector('.prev-btn')?.addEventListener('click', () => {
            if (currentChapter > 1) {
                updateChapter(currentChapter - 1);
            }
        });
        
        document.querySelectorAll('.chapter-dots .dot').forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                updateChapter(idx + 1);
            });
        });
    }
    
    setupBrandTabs() {
        document.querySelectorAll('.brand-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                
                document.querySelectorAll('.brand-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                document.querySelectorAll('.brand-panel').forEach(p => p.classList.remove('active'));
                document.querySelector(`.brand-panel[data-panel="${tabName}"]`)?.classList.add('active');
            });
        });
    }
    
    setupStoreCategories() {
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                document.querySelectorAll('.product-card').forEach(card => {
                    if (category === 'all' || card.dataset.category === category) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }
    
    setupStoreCart() {
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                const name = card.querySelector('.product-name').textContent;
                const price = parseInt(card.dataset.price);
                
                this.cart.push({ name, price });
                this.updateCartDisplay();
                
                // Visual feedback
                btn.textContent = 'Added!';
                btn.style.background = 'var(--green)';
                btn.style.color = 'var(--bg-dark)';
                
                setTimeout(() => {
                    btn.textContent = 'Add to Cart';
                    btn.style.background = 'transparent';
                    btn.style.color = 'var(--green)';
                }, 1500);
            });
        });
    }
    
    updateCartDisplay() {
        const count = this.cart.length;
        const total = this.cart.reduce((sum, item) => sum + item.price, 0);
        
        document.querySelector('.cart-count').textContent = `${count} item${count !== 1 ? 's' : ''}`;
        document.querySelector('.cart-total').textContent = `$${total}.00`;
    }
    
    setupAdminAuth() {
        document.getElementById('auth-submit')?.addEventListener('click', () => {
            this.authenticateAdmin();
        });
        
        document.getElementById('admin-password')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.authenticateAdmin();
            }
        });
    }
    
    authenticateAdmin() {
        const password = document.getElementById('admin-password').value;
        const errorEl = document.getElementById('auth-error');
        
        if (password === 'seraphadmin' || password === 'admin') {
            this.isAdmin = true;
            document.getElementById('vps-auth').classList.add('hidden');
            document.getElementById('admin-password').value = '';
            errorEl.classList.remove('visible');
            
            this.showNotification('🔐 ADMIN ACCESS GRANTED', 'success');
            
            // Refresh node labels to show VPS
            this.updateNodeLabels();
            
            
        } else {
            errorEl.classList.add('visible');
            setTimeout(() => errorEl.classList.remove('visible'), 3000);
        }
    }
    
    setupWaitlistForm() {
        document.querySelector('.waitlist-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.querySelector('.email-input').value;
            
            if (email) {
                this.showNotification('✓ Added to waitlist: ' + email, 'success');
                document.querySelector('.email-input').value = '';
            }
        });
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 16px 24px;
            background: ${type === 'success' ? 'rgba(0, 255, 136, 0.2)' : 'rgba(0, 212, 255, 0.2)'};
            border: 1px solid ${type === 'success' ? 'var(--green)' : 'var(--cyan)'};
            color: #fff;
            border-radius: 10px;
            font-family: 'Orbitron', sans-serif;
            font-size: 0.8125rem;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            backdrop-filter: blur(10px);
            max-width: 300px;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new SeraphonixSphere();
});

// CSS Animations injection
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    
// Touch event handlers for mobile
setupTouchEvents(canvas) {
    let touchStartX = 0, touchStartY = 0, hasMoved = false;
    
    canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            const t = e.touches[0];
            touchStartX = t.clientX;
            touchStartY = t.clientY;
            hasMoved = false;
            this.isDragging = true;
            this.mouse.x = (t.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(t.clientY / window.innerHeight) * 2 + 1;
        }
    }, { passive: true });
    
    canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && this.isDragging) {
            e.preventDefault();
            const t = e.touches[0];
            const dx = t.clientX - touchStartX;
            const dy = t.clientY - touchStartY;
            if (Math.abs(dx) > 10 || Math.abs(dy) > 10) hasMoved = true;
            const sensitivity = this.isMobile ? 0.012 : 0.008;
            this.sphereGroup.rotation.y += dx * sensitivity;
            this.sphereGroup.rotation.x += dy * sensitivity;
            touchStartX = t.clientX;
            touchStartY = t.clientY;
            this.checkNodeIntersection();
        }
    }, { passive: false });
    
    canvas.addEventListener('touchend', (e) => {
        this.isDragging = false;
        this.checkNodeIntersection();
        if (!hasMoved) this.handleNodeClick();
        hasMoved = false;
    }, { passive: true });
}
}
`;
document.head.appendChild(styleSheet);
