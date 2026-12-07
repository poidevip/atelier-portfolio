import * as THREE from "three";

interface StreamParticle {
    path: THREE.Vector3[];
    phase: number;
    speed: number;
    size: number;
    color: THREE.Color;
}

export class AmbientScene {
    private scene = new THREE.Scene();

    private camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);

    private renderer: THREE.WebGLRenderer;
    private flowGroup = new THREE.Group();

    private lineMaterial!: THREE.ShaderMaterial;
    private particleMaterial!: THREE.ShaderMaterial;
    private trailMaterial!: THREE.ShaderMaterial;

    private particleGeometry!: THREE.BufferGeometry;
    private particlePositions!: Float32Array;
    private trailGeometry!: THREE.BufferGeometry;

    private particles: StreamParticle[] = [];

    private frame = 0;
    private lastTime = 0;
    private elapsed = 0;

    private pointer = new THREE.Vector2();
    private targetPointer = new THREE.Vector2();

    private resizeObserver: ResizeObserver;

    private reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    private readonly steps = 16000;
    private readonly stepSize = 0.005;
    private readonly particleCount = 110;
    private readonly trailLength = 28;
    private readonly trailSpacing = 2.2;

    private readonly copper = new THREE.Color("#C58B68");
    private readonly blue = new THREE.Color("#91A9AE");

    constructor(private canvas: HTMLCanvasElement) {
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: "low-power"
        });

        this.renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 1.5)
        );

        this.renderer.setClearColor(0x000000, 0);
        this.camera.position.set(0, 0, 14);

        this.createShaders();
        this.createFlow();

        this.scene.add(this.flowGroup);

        this.resizeObserver = new ResizeObserver(
            () => this.resize()
        );

        this.resizeObserver.observe(document.body);

        window.addEventListener(
            "pointermove",
            this.onPointerMove
        );

        document.addEventListener(
            "visibilitychange",
            this.onVisibilityChange
        );

        this.reducedMotion.addEventListener(
            "change",
            this.onMotionPreferenceChange
        );

        this.resize();
        this.renderer.render(this.scene, this.camera);
        this.start();
    }

    // ==========================================
    // LORENZ ATTRACTOR
    // ==========================================

    private field(p: THREE.Vector3): THREE.Vector3 {
        const sigma = 10;
        const rho = 28;
        const beta = 8 / 3;

        return new THREE.Vector3(
            sigma * (p.y - p.x),
            p.x * (rho - p.z) - p.y,
            p.x * p.y - beta * p.z
        );
    }

    private integrate(
        p: THREE.Vector3,
        h: number
    ): THREE.Vector3 {
        const k1 = this.field(p);

        const k2 = this.field(
            p.clone().addScaledVector(k1, h * 0.5)
        );

        const k3 = this.field(
            p.clone().addScaledVector(k2, h * 0.5)
        );

        const k4 = this.field(
            p.clone().addScaledVector(k3, h)
        );

        return p.clone().addScaledVector(
            k1.clone()
                .addScaledVector(k2, 2)
                .addScaledVector(k3, 2)
                .add(k4),
            h / 6
        );
    }

    // ==========================================
    // SHADERS
    // ==========================================

    private createShaders() {
        const deformation = `
            vec3 deform(vec3 p) {
                float t = uTime;

                float wave1 = sin(
                    p.y * 1.15 + p.z * 0.45 + t * 0.65
                );

                float wave2 = cos(
                    p.x * 0.85 - p.z * 0.6 - t * 0.42
                );

                float wave3 = sin(
                    (p.x + p.y) * 0.65 + t * 0.3
                );

                vec3 q = p;

                q.z += wave1 * 0.09;
                q.x += wave2 * 0.065;
                q.y += wave3 * 0.065;

                vec2 pointerPosition =
                    uPointer * vec2(4.0, 2.8);

                vec2 delta = p.xy - pointerPosition;

                float influence = exp(
                    -dot(delta, delta) * 0.13
                );

                q.z += influence * sin(
                    t * 1.2 + length(delta) * 1.5
                ) * 0.16;

                q.xy += normalize(delta + vec2(0.001))
                    * influence * 0.035;

                return q;
            }
        `;

        this.lineMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPointer: { value: new THREE.Vector2() }
            },

            vertexShader: `
                uniform float uTime;
                uniform vec2 uPointer;

                attribute vec3 color;

                varying vec3 vColor;
                varying float vAlpha;

                ${deformation}

                void main() {
                    vec3 transformed = deform(position);

                    vec4 mvPosition = modelViewMatrix *
                        vec4(transformed, 1.0);

                    gl_Position = projectionMatrix * mvPosition;

                    vColor = color;

                    vAlpha = 0.55 + 0.12 * sin(
                        uTime * 0.25 + length(position)
                    );
                }
            `,

            fragmentShader: `
                varying vec3 vColor;
                varying float vAlpha;

                void main() {
                    gl_FragColor = vec4(
                        vColor,
                        vAlpha * 0.48
                    );
                }
            `,

            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending
        });

        this.particleMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPointer: { value: new THREE.Vector2() }
            },

            vertexShader: `
                uniform float uTime;
                uniform vec2 uPointer;

                attribute vec3 aColor;
                attribute float aSize;

                varying vec3 vColor;

                ${deformation}

                void main() {
                    vec3 transformed = deform(position);

                    vec4 mvPosition = modelViewMatrix *
                        vec4(transformed, 1.0);

                    gl_Position = projectionMatrix * mvPosition;

                    gl_PointSize = clamp(
                        aSize * (65.0 / max(-mvPosition.z, 1.0)),
                        1.5,
                        4.0
                    );

                    vColor = aColor;
                }
            `,

            fragmentShader: `
                varying vec3 vColor;

                void main() {
                    vec2 p = gl_PointCoord - 0.5;

                    if (length(p) > 0.42) discard;

                    gl_FragColor = vec4(vColor, 0.95);
                }
            `,

            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.trailMaterial = new THREE.ShaderMaterial({
            uniforms: {},

            vertexShader: `
                attribute vec3 aColor;
                attribute float aAlpha;

                varying vec3 vColor;
                varying float vAlpha;

                void main() {
                    vec4 mvPosition = modelViewMatrix *
                        vec4(position, 1.0);

                    gl_Position = projectionMatrix * mvPosition;

                    gl_PointSize = clamp(
                        5.0 / max(-mvPosition.z, 1.0),
                        1.0,
                        3.5
                    );

                    vColor = aColor;
                    vAlpha = aAlpha;
                }
            `,

            fragmentShader: `
                varying vec3 vColor;
                varying float vAlpha;

                void main() {
                    vec2 uv = gl_PointCoord - 0.5;
                    float d = length(uv);

                    float glow = exp(-d * d * 32.0);
                    float core = exp(-d * d * 180.0);

                    float alpha = vAlpha * (
                        glow * 0.55 + core * 0.8
                    );

                    vec3 color = vColor * (
                        1.0 + core * 1.5
                    );

                    gl_FragColor = vec4(color, alpha);
                }
            `,

            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
    }

    // ==========================================
    // BUILD THE ATTRACTOR
    // ==========================================

    private createFlow() {
        const path: THREE.Vector3[] = [];

        let p = new THREE.Vector3(0.1, 0, 0);

        for (let i = 0; i < 4000; i++) {
            p = this.integrate(p, this.stepSize);
        }

        for (let i = 0; i < this.steps; i++) {
            p = this.integrate(p, this.stepSize);

            path.push(
                new THREE.Vector3(
                    p.x * 0.22,
                    p.y * 0.22,
                    (p.z - 25) * 0.22
                )
            );
        }

        const positions = new Float32Array(path.length * 3);
        const colors = new Float32Array(path.length * 3);

        for (let i = 0; i < path.length; i++) {
            const i3 = i * 3;
            const point = path[i];

            positions[i3] = point.x;
            positions[i3 + 1] = point.y;
            positions[i3 + 2] = point.z;

            const t = 0.5 + 0.5 * Math.sin(
                i / path.length * Math.PI * 2
            );

            const color = this.copper.clone().lerp(
                this.blue,
                t
            );

            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }

        const lineGeometry = new THREE.BufferGeometry();

        lineGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(positions, 3)
        );

        lineGeometry.setAttribute(
            "color",
            new THREE.BufferAttribute(colors, 3)
        );

        this.flowGroup.add(
            new THREE.Line(lineGeometry, this.lineMaterial)
        );

        const particleColors = new Float32Array(
            this.particleCount * 3
        );

        const particleSizes = new Float32Array(
            this.particleCount
        );

        for (let i = 0; i < this.particleCount; i++) {
            const color = this.copper.clone().lerp(
                this.blue,
                Math.random()
            );

            particleColors[i * 3] = color.r;
            particleColors[i * 3 + 1] = color.g;
            particleColors[i * 3 + 2] = color.b;

            particleSizes[i] = 0.8 + Math.random() * 0.5;

            this.particles.push({
                path,
                phase: Math.random(),
                speed: 0.055 + Math.random() * 0.045,
                size: particleSizes[i],
                color
            });
        }

        this.particlePositions = new Float32Array(
            this.particleCount * 3
        );

        this.particleGeometry = new THREE.BufferGeometry();

        this.particleGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(this.particlePositions, 3)
        );

        this.particleGeometry.setAttribute(
            "aColor",
            new THREE.BufferAttribute(particleColors, 3)
        );

        this.particleGeometry.setAttribute(
            "aSize",
            new THREE.BufferAttribute(particleSizes, 1)
        );

        this.flowGroup.add(
            new THREE.Points(
                this.particleGeometry,
                this.particleMaterial
            )
        );

        // Trail geometry is completed in Part 2.
        const totalTrailPoints =
            this.particleCount * this.trailLength;

        const trailPositions = new Float32Array(
            totalTrailPoints * 3
        );

        const trailColors = new Float32Array(
            totalTrailPoints * 3
        );

        const trailAlphas = new Float32Array(
            totalTrailPoints
        );

        this.trailGeometry = new THREE.BufferGeometry();

        this.trailGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(trailPositions, 3)
        );

        this.trailGeometry.setAttribute(
            "aColor",
            new THREE.BufferAttribute(trailColors, 3)
        );

        this.trailGeometry.setAttribute(
            "aAlpha",
            new THREE.BufferAttribute(trailAlphas, 1)
        );

        this.flowGroup.add(
            new THREE.Points(
                this.trailGeometry,
                this.trailMaterial
            )
        );

        this.updateParticles(0);
        this.updateTrails();
    }

    // ==========================================
    // PARTICLE ANIMATION
    // ==========================================

    private updateParticles(delta: number) {
        for (let i = 0; i < this.particles.length; i++) {
            const particle = this.particles[i];

            particle.phase = (
                particle.phase + particle.speed * delta
            ) % 1;

            const path = particle.path;

            const position = particle.phase *
                (path.length - 1);

            const index = Math.floor(position);

            const nextIndex = Math.min(
                index + 1,
                path.length - 1
            );

            const t = position - index;

            const point = path[index].clone().lerp(
                path[nextIndex],
                t
            );

            const i3 = i * 3;

            this.particlePositions[i3] = point.x;
            this.particlePositions[i3 + 1] = point.y;
            this.particlePositions[i3 + 2] = point.z;
        }

        this.particleGeometry.attributes.position.needsUpdate = true;
    }

    // ==========================================
    // GLOWING TRAILS
    // ==========================================

    private updateTrails() {
        const positions = this.trailGeometry.attributes.position
            .array as Float32Array;

        const colors = this.trailGeometry.attributes.aColor
            .array as Float32Array;

        const alphas = this.trailGeometry.attributes.aAlpha
            .array as Float32Array;

        const pathLength = this.particles[0].path.length - 1;

        for (let i = 0; i < this.particles.length; i++) {
            const particle = this.particles[i];
            const path = particle.path;

            const currentPosition =
                particle.phase * (path.length - 1);

            for (let j = 0; j < this.trailLength; j++) {
                const index = i * this.trailLength + j;
                const i3 = index * 3;

                let sample =
                    currentPosition - j * this.trailSpacing;

                sample = (
                    (sample % pathLength) + pathLength
                ) % pathLength;

                const pathIndex = Math.floor(sample);

                const nextIndex = Math.min(
                    pathIndex + 1,
                    path.length - 1
                );

                const t = sample - pathIndex;

                const point = path[pathIndex].clone().lerp(
                    path[nextIndex],
                    t
                );

                positions[i3] = point.x;
                positions[i3 + 1] = point.y;
                positions[i3 + 2] = point.z;

                colors[i3] = particle.color.r;
                colors[i3 + 1] = particle.color.g;
                colors[i3 + 2] = particle.color.b;

                const fade = 1 - j / this.trailLength;

                alphas[index] = Math.pow(fade, 2.2);
            }
        }

        this.trailGeometry.attributes.position.needsUpdate = true;
        this.trailGeometry.attributes.aColor.needsUpdate = true;
        this.trailGeometry.attributes.aAlpha.needsUpdate = true;
    }

    // ==========================================
    // INPUT
    // ==========================================

    private onPointerMove = (event: PointerEvent) => {
        this.targetPointer.x =
            (event.clientX / window.innerWidth - 0.5) * 2;

        this.targetPointer.y =
            -(event.clientY / window.innerHeight - 0.5) * 2;
    };

    // ==========================================
    // RESIZE
    // ==========================================

    private resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height, false);
    }

    // ==========================================
    // ANIMATION LOOP
    // ==========================================

    private animate = (now: number) => {
        if (document.hidden) return;

        this.frame = requestAnimationFrame(this.animate);

        const delta = this.lastTime === 0
            ? 0
            : Math.min((now - this.lastTime) / 1000, 0.033);

        this.lastTime = now;
        this.elapsed += delta;

        this.pointer.lerp(
            this.targetPointer,
            1 - Math.exp(-2.0 * delta)
        );

        this.updateParticles(delta);
        this.updateTrails();

        this.lineMaterial.uniforms.uTime.value = this.elapsed;
        this.particleMaterial.uniforms.uTime.value = this.elapsed;

        this.lineMaterial.uniforms.uPointer.value.copy(this.pointer);
        this.particleMaterial.uniforms.uPointer.value.copy(this.pointer);

        this.flowGroup.rotation.y =
            Math.sin(this.elapsed * 0.16) * 0.28;

        this.flowGroup.rotation.x =
            Math.cos(this.elapsed * 0.11) * 0.14;

        this.flowGroup.rotation.z =
            Math.sin(this.elapsed * 0.08) * 0.045;

        this.camera.position.x = this.pointer.x * 0.45;
        this.camera.position.y = this.pointer.y * 0.3;

        this.camera.lookAt(0, 0, 0);

        this.renderer.render(this.scene, this.camera);
    };

    // ==========================================
    // LIFECYCLE
    // ==========================================

    private start() {
        if (
            this.reducedMotion.matches ||
            document.hidden
        ) {
            this.renderer.render(this.scene, this.camera);
            return;
        }

        if (this.frame) return;

        this.lastTime = 0;
        this.frame = requestAnimationFrame(this.animate);
    }

    private stop() {
        cancelAnimationFrame(this.frame);

        this.frame = 0;
        this.lastTime = 0;
    }

    private onVisibilityChange = () => {
        if (document.hidden) {
            this.stop();
        } else {
            this.start();
        }
    };

    private onMotionPreferenceChange = () => {
        this.stop();
        this.start();
    };

    // ==========================================
    // CLEANUP
    // ==========================================

    dispose() {
        this.stop();

        this.resizeObserver.disconnect();

        window.removeEventListener(
            "pointermove",
            this.onPointerMove
        );

        document.removeEventListener(
            "visibilitychange",
            this.onVisibilityChange
        );

        this.reducedMotion.removeEventListener(
            "change",
            this.onMotionPreferenceChange
        );

        this.flowGroup.traverse((object) => {
            if (
                object instanceof THREE.Line ||
                object instanceof THREE.Points
            ) {
                object.geometry.dispose();
            }
        });

        this.lineMaterial.dispose();
        this.particleMaterial.dispose();
        this.trailMaterial.dispose();

        this.renderer.dispose();
    }
}