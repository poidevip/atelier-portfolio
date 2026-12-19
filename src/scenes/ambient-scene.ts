import * as THREE from "three";

export class AmbientScene {
    private scene = new THREE.Scene();

    private camera = new THREE.OrthographicCamera(
        -8, 8, 5, -5, 0.1, 50
    );

    private renderer: THREE.WebGLRenderer;

    private geometry: THREE.BufferGeometry;
    private positions: Float32Array;
    private original: Float32Array;
    private colors: Float32Array;

    private material: THREE.MeshStandardMaterial;
    private surface: THREE.Mesh;

    private frame = 0;
    private clock = new THREE.Clock();
    private observer: ResizeObserver;

    private readonly segmentsX = 110;
    private readonly segmentsY = 70;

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

        this.renderer.outputColorSpace = THREE.SRGBColorSpace;

        this.camera.position.set(0, 0, 14);

        this.geometry = new THREE.PlaneGeometry(
            16, 10,
            this.segmentsX,
            this.segmentsY
        ).toNonIndexed();

        this.positions = this.geometry.attributes.position
            .array as Float32Array;

        this.original = new Float32Array(this.positions);

        this.colors = new Float32Array(this.positions.length);

        this.geometry.setAttribute(
            "color",
            new THREE.BufferAttribute(this.colors, 3)
        );

        this.material = new THREE.MeshStandardMaterial({
            vertexColors: true,
            flatShading: true,
            roughness: 1,
            metalness: 0,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.48,
            depthWrite: false
        });

        this.surface = new THREE.Mesh(
            this.geometry,
            this.material
        );

        this.surface.position.z = -1;
        this.scene.add(this.surface);

        // Hard white key light.
        const key = new THREE.DirectionalLight(
            "#FFFFFF",
            3.2
        );

        key.position.set(-5, 7, 8);
        this.scene.add(key);

        // Coloured secondary light.
        const fill = new THREE.DirectionalLight(
            "#D5E600",
            1.1
        );

        fill.position.set(5, -4, 4);
        this.scene.add(fill);

        this.scene.add(
            new THREE.AmbientLight("#FFFFFF", 0.35)
        );

        this.observer = new ResizeObserver(() => this.resize());

        this.observer.observe(document.body);

        this.resize();
        this.animate();
    }

    private wave(x: number, y: number, time: number): number {
        const a = Math.sin(x * 0.85 + time * 0.45);
        const b = Math.cos(y * 0.95 - time * 0.3);

        const c = Math.sin(
            (x + y) * 0.55 + time * 0.25
        );

        const d = Math.cos(
            Math.sqrt(x * x + y * y) * 0.8 - time * 0.2
        );

        return (
            a * b * 0.65 +
            c * 0.4 +
            d * 0.25
        );
    }

    private resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const aspect = width / height;

        this.camera.left = -5 * aspect;
        this.camera.right = 5 * aspect;
        this.camera.top = 5;
        this.camera.bottom = -5;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height, false);

        // Keep the surface covering the viewport.
        this.surface.scale.set(
            Math.max(1, aspect / 1.6),
            1,
            1
        );
    }

    private animate = () => {
        this.frame = requestAnimationFrame(this.animate);

        const time = this.clock.getElapsedTime();

        // Update each triangle vertex.
        for (let i = 0; i < this.positions.length; i += 9) {
            let averageHeight = 0;

            for (let j = 0; j < 9; j += 3) {
                const x = this.original[i + j];
                const y = this.original[i + j + 1];

                const height = this.wave(x, y, time) * 0.9;

                this.positions[i + j + 2] = height;
                averageHeight += height;
            }

            averageHeight /= 3;

            // Flat colour regions rather than gradients.
            const color =
                averageHeight > 0.45
                    ? new THREE.Color("#D5E600")
                    : averageHeight < -0.35
                        ? new THREE.Color("#E65328")
                        : new THREE.Color("#2455E8");

            for (let j = 0; j < 9; j += 3) {
                this.colors[i + j] = color.r;
                this.colors[i + j + 1] = color.g;
                this.colors[i + j + 2] = color.b;
            }
        }

        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.color.needsUpdate = true;

        this.geometry.computeVertexNormals();

        this.renderer.render(this.scene, this.camera);
    };

    dispose() {
        cancelAnimationFrame(this.frame);

        this.observer.disconnect();

        this.geometry.dispose();
        this.material.dispose();

        this.renderer.dispose();
    }
}
