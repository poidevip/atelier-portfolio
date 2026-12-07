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

    private camera = new THREE.PerspectiveCamera(
        45, 1, 0.1, 100
    );

    private renderer: THREE.WebGLRenderer;
    private flowGroup = new THREE.Group();

    private lineMaterial!: THREE.ShaderMaterial;
    private particleMaterial!: THREE.ShaderMaterial;

    private particleGeometry!: THREE.BufferGeometry;
    private particlePositions!: Float32Array;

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

    private readonly streamlineCount = 190;
    private readonly steps = 190;
    private readonly stepSize = 0.035;
    private readonly particlesPerStream = 8;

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

    // ------------------------------------------
    // MATHEMATICAL VECTOR FIELD
    // ------------------------------------------

    private field(p: THREE.Vector3): THREE.Vector3 {
        const A = 1.0;
        const B = 0.8;
        const C = 0.65;

        return new THREE.Vector3(
            A * Math.sin(p.z) + C * Math.cos(p.y),
            B * Math.sin(p.x) + A * Math.cos(p.z),
            C * Math.sin(p.y) + B * Math.cos(p.x)
        ).normalize();
    }

    // Fourth-order Runge-Kutta integration.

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

    // ------------------------------------------
    // SHADERS
    // ------------------------------------------

    private createShaders() {
        const deformation = `
        vec3 deform(vec3 p) {
        float t = uTime;

        // Slow, organic oscillation.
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

        q.z += wave1 * 0.11;
        q.x += wave2 * 0.09;
        q.y += wave3 * 0.08;

        // Mouse creates a subtle local disturbance.
        vec2 pointerPosition = uPointer * vec2(4.0, 2.8);

        vec2 delta = p.xy - pointerPosition;

        float influence = exp(
          -dot(delta, delta) * 0.13
        );

        q.z += influence * sin(
          t * 1.8 + length(delta) * 1.5
        ) * 0.32;

        q.xy += normalize(delta + vec2(0.001))
          * influence * 0.13;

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

          vAlpha = 0.55 + 0.35 * sin(
            uTime * 0.7 + length(position) * 1.5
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
            blending: THREE.AdditiveBlending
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

          gl_PointSize = aSize *
            (100.0 / max(-mvPosition.z, 1.0));

          vColor = aColor;
        }
      `,

            fragmentShader: `
        varying vec3 vColor;

        void main() {
          vec2 centered = gl_PointCoord - 0.5;

          float distanceToCenter = length(centered);

          float glow = exp(
            -distanceToCenter * distanceToCenter * 35.0
          );

          float core = smoothstep(
            0.18, 0.0, distanceToCenter
          );

          float alpha = glow * 0.65 + core * 0.4;

          gl_FragColor = vec4(
            vColor,
            alpha
          );
        }
      `,

            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
    }

    // ------------------------------------------
    // GENERATE STREAMLINES
    // ------------------------------------------

    private createFlow() {
        this.createShaders();

        const linePositions: number[] = [];
        const lineColors: number[] = [];

        const paths: THREE.Vector3[][] = [];

        for (
            let strand = 0;
            strand < this.streamlineCount;
            strand++
        ) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            const radius = 2.6 + Math.random() * 1.9;

            let p = new THREE.Vector3(
                radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.sin(phi) * Math.sin(theta),
                radius * Math.cos(phi)
            );

            const path: THREE.Vector3[] = [];

            for (let i = 0; i < this.steps; i++) {
                path.push(p.clone());

                p = this.integrate(p, this.stepSize);
            }

            paths.push(path);

            const baseColor = this.copper.clone().lerp(
                this.blue,
                (strand / this.streamlineCount) * 0.8
            );

            // Build connected line segments.
            for (let i = 0; i < path.length - 1; i++) {
                const a = path[i];
                const b = path[i + 1];

                linePositions.push(
                    a.x, a.y, a.z,
                    b.x, b.y, b.z
                );

                const brightness = 0.35 + 0.65 *
                    Math.sin(Math.PI * i / this.steps);

                const color = baseColor.clone()
                    .multiplyScalar(brightness);

                lineColors.push(
                    color.r, color.g, color.b,
                    color.r, color.g, color.b
                );
            }

            // Place moving particles along each path.
            for (
                let j = 0;
                j < this.particlesPerStream;
                j++
            ) {
                this.particles.push({
                    path,
                    phase: Math.random(),
                    speed: 0.025 + Math.random() * 0.065,
                    size: 2.5 + Math.random() * 2.5,
                    color: baseColor.clone().lerp(
                        new THREE.Color("#F1D4BD"),
                        Math.random() * 0.65
                    )
                });
            }
        }

        // Create the streamline geometry.
        const lineGeometry = new THREE.BufferGeometry();

        lineGeometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(
                linePositions, 3
            )
        );

        lineGeometry.setAttribute(
            "color",
            new THREE.Float32BufferAttribute(
                lineColors, 3
            )
        );

        this.flowGroup.add(
            new THREE.LineSegments(
                lineGeometry,
                this.lineMaterial
            )
        );

        // Create particle geometry.
        const count = this.particles.length;

        this.particlePositions = new Float32Array(
            count * 3
        );

        const particleColors = new Float32Array(
            count * 3
        );

        const particleSizes = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const particle = this.particles[i];
            const i3 = i * 3;

            particleColors[i3] = particle.color.r;
            particleColors[i3 + 1] = particle.color.g;
            particleColors[i3 + 2] = particle.color.b;

            particleSizes[i] = particle.size;
        }

        this.particleGeometry = new THREE.BufferGeometry();

        this.particleGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(
                this.particlePositions, 3
            )
        );

        this.particleGeometry.setAttribute(
            "aColor",
            new THREE.BufferAttribute(
                particleColors, 3
            )
        );

        this.particleGeometry.setAttribute(
            "aSize",
            new THREE.BufferAttribute(
                particleSizes, 1
            )
        );

        this.flowGroup.add(
            new THREE.Points(
                this.particleGeometry,
                this.particleMaterial
            )
        );

        this.updateParticles(0);
    }

    // ------------------------------------------
    // PARTICLE ANIMATION
    // ------------------------------------------

    private updateParticles(delta: number) {
        for (
            let i = 0;
            i < this.particles.length;
            i++
        ) {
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

    // ------------------------------------------
    // INPUT AND RENDERING
    // ------------------------------------------

    private onPointerMove = (event: PointerEvent) => {
        this.targetPointer.x =
            (event.clientX / window.innerWidth - 0.5) * 2;

        this.targetPointer.y =
            -(event.clientY / window.innerHeight - 0.5) * 2;
    };

    private resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height, false);
    }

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

        // Animate the actual particles.
        this.updateParticles(delta);

        // Share shader uniforms.
        this.lineMaterial.uniforms.uTime.value =
            this.elapsed;

        this.particleMaterial.uniforms.uTime.value =
            this.elapsed;

        this.lineMaterial.uniforms.uPointer.value.copy(
            this.pointer
        );

        this.particleMaterial.uniforms.uPointer.value.copy(
            this.pointer
        );

        // Slow, continuous sculpture movement.
        this.flowGroup.rotation.y =
            Math.sin(this.elapsed * 0.12) * 0.22;

        this.flowGroup.rotation.x =
            Math.cos(this.elapsed * 0.09) * 0.12;

        // Camera parallax.
        this.camera.position.x = this.pointer.x * 0.35;
        this.camera.position.y = this.pointer.y * 0.25;

        this.camera.lookAt(0, 0, 0);

        this.renderer.render(this.scene, this.camera);
    };

    // ------------------------------------------
    // LIFECYCLE
    // ------------------------------------------

    private start() {
        if (this.reducedMotion.matches || document.hidden) {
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
                object instanceof THREE.LineSegments ||
                object instanceof THREE.Points
            ) {
                object.geometry.dispose();
            }
        });

        this.lineMaterial.dispose();
        this.particleMaterial.dispose();

        this.renderer.dispose();
    }
}
