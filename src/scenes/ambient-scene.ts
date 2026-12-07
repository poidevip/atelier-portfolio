import * as THREE from "three";

export class AmbientScene {
    private scene = new THREE.Scene();

    private camera = new THREE.PerspectiveCamera(
        55, 1, 0.1, 100
    );

    private renderer: THREE.WebGLRenderer;

    private particles!: THREE.Points;
    private geometry!: THREE.BufferGeometry;

    private positions!: Float32Array;
    private velocities!: Float32Array;

    private frame = 0;
    private lastTime = 0;

    private pointer = new THREE.Vector2();
    private targetPointer = new THREE.Vector2();

    private resizeObserver: ResizeObserver;

    private reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    private readonly count =
        window.innerWidth < 768 ? 1200 : 3200;
    private readonly bounds = 20;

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

        this.camera.position.set(0, 0, 15);

        this.createParticles();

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
        this.start();
    }

    private createParticles() {
        this.positions = new Float32Array(this.count * 3);
        this.velocities = new Float32Array(this.count * 3);

        const colors = new Float32Array(this.count * 3);

        const copper = new THREE.Color("#C58B68");
        const blue = new THREE.Color("#91A9AE");

        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;

            this.positions[i3] =
                (Math.random() - 0.5) * 16;

            this.positions[i3 + 1] =
                (Math.random() - 0.5) * 10;

            this.positions[i3 + 2] =
                (Math.random() - 0.5) * 5;

            this.velocities[i3] = 0;
            this.velocities[i3 + 1] = 0;
            this.velocities[i3 + 2] = 0;

            // Blend between copper and muted blue.
            const color = copper.clone().lerp(
                blue,
                Math.random() * 0.65
            );

            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }

        this.geometry = new THREE.BufferGeometry();

        this.geometry.setAttribute(
            "position",
            new THREE.BufferAttribute(this.positions, 3)
        );

        this.geometry.setAttribute(
            "color",
            new THREE.BufferAttribute(colors, 3)
        );

        const material = new THREE.PointsMaterial({
            size: 0.045,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(
            this.geometry,
            material
        );

        this.scene.add(this.particles);

        const grid = new THREE.GridHelper(
            30,
            40,
            0xC58B68,
            0x45443E
        );

        grid.position.y = -4.5;

        const gridMaterial = grid.material as THREE.Material;

        gridMaterial.transparent = true;
        gridMaterial.opacity = 0.12;
        gridMaterial.depthWrite = false;

        this.scene.add(grid);
    }

    // A divergence-free rotational field with a
    // small spatially varying perturbation.
    private vectorField(
        x: number,
        y: number,
        z: number
    ): THREE.Vector3 {
        const alpha = 0.35;
        const beta = 0.25;

        return new THREE.Vector3(
            -y + alpha * Math.sin(z),
            x + alpha * Math.cos(z),
            beta * Math.sin(x + y)
        );
    }

    private updateParticles(delta: number) {
        const speed = 0.16;

        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;

            const x = this.positions[i3];
            const y = this.positions[i3 + 1];
            const z = this.positions[i3 + 2];

            const field = this.vectorField(x, y, z);

            // Smoothly approach the local field velocity.
            const damping = 1 - Math.exp(-2.5 * delta);

            this.velocities[i3] +=
                (field.x * speed - this.velocities[i3]) * damping;

            this.velocities[i3 + 1] +=
                (field.y * speed - this.velocities[i3 + 1]) * damping;

            this.velocities[i3 + 2] +=
                (field.z * speed - this.velocities[i3 + 2]) * damping;

            this.positions[i3] +=
                this.velocities[i3] * delta;

            this.positions[i3 + 1] +=
                this.velocities[i3 + 1] * delta;

            this.positions[i3 + 2] +=
                this.velocities[i3 + 2] * delta;

            // Wrap particles around the simulation volume.
            for (let axis = 0; axis < 3; axis++) {
                const index = i3 + axis;
                const limit = this.bounds;

                if (this.positions[index] > limit) {
                    this.positions[index] = -limit;
                } else if (this.positions[index] < -limit) {
                    this.positions[index] = limit;
                }
            }
        }

        this.geometry.attributes.position.needsUpdate = true;
    }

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

        if (!this.reducedMotion.matches) {
            this.updateParticles(delta);
        }

        // Subtle camera parallax.
        this.pointer.lerp(this.targetPointer, 0.025);

        this.camera.position.x = this.pointer.x * 0.35;
        this.camera.position.y = this.pointer.y * 0.25;

        this.camera.lookAt(0, 0, 0);

        this.renderer.render(this.scene, this.camera);
    };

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

        this.geometry.dispose();

        (this.particles.material as THREE.Material).dispose();

        this.renderer.dispose();
    }
}
