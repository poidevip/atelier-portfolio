import * as THREE from "three";
import { mergeVertices } from
    "three/addons/utils/BufferGeometryUtils.js";

export class MeshDemo {
    private scene = new THREE.Scene();

    private camera = new THREE.PerspectiveCamera(
        40, 1, 0.1, 100
    );

    private renderer: THREE.WebGLRenderer;

    private geometry!: THREE.BufferGeometry;
    private original!: Float32Array;
    private smoothed!: Float32Array;

    private mesh!: THREE.Mesh;
    private wire!: THREE.LineSegments;

    private frame = 0;
    private resizeObserver: ResizeObserver;

    private timer = new THREE.Timer();

    constructor(
        private canvas: HTMLCanvasElement,
        private slider: HTMLInputElement
    ) {
        this.timer.connect(document);

        this.scene.background =
            new THREE.Color("#171917");

        this.camera.position.set(0, 0, 5);

        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false
        });

        this.renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

        this.createMesh();

        this.resizeObserver = new ResizeObserver(
            () => this.resize()
        );

        this.resizeObserver.observe(canvas);

        this.slider.addEventListener(
            "input",
            this.onSliderChange
        );

        this.resize();
        this.animate();
    }

    private createMesh() {
        const rawGeometry = new THREE.IcosahedronGeometry(1.5, 3);

        const indexed = mergeVertices(rawGeometry);

        rawGeometry.dispose();

        indexed.computeVertexNormals();

        const positions =
            indexed.attributes.position.array;

        const vertexCount = positions.length / 3;

        const neighbors: Set<number>[] =
            Array.from(
                { length: vertexCount },
                () => new Set<number>()
            );

        const indices = indexed.index!;

        for (let i = 0; i < indices.count; i += 3) {
            const a = indices.getX(i);
            const b = indices.getX(i + 1);
            const c = indices.getX(i + 2);

            neighbors[a].add(b);
            neighbors[a].add(c);

            neighbors[b].add(a);
            neighbors[b].add(c);

            neighbors[c].add(a);
            neighbors[c].add(b);
        }

        this.original = new Float32Array(positions);

        // Introduce deterministic geometric irregularity.
        for (let i = 0; i < vertexCount; i++) {
            const x = positions[i * 3];
            const y = positions[i * 3 + 1];
            const z = positions[i * 3 + 2];

            const noise =
                1 +
                0.12 * Math.sin(x * 7 + y * 4) *
                Math.cos(z * 6 + x * 3);

            this.original[i * 3] *= noise;
            this.original[i * 3 + 1] *= noise;
            this.original[i * 3 + 2] *= noise;
        }

        // Compute several iterations of Laplacian smoothing.
        let current = new Float32Array(this.original);

        for (let iteration = 0; iteration < 12; iteration++) {
            const next = new Float32Array(current);

            for (let i = 0; i < vertexCount; i++) {
                const adjacent = [...neighbors[i]];

                if (adjacent.length === 0) continue;

                for (let axis = 0; axis < 3; axis++) {
                    let average = 0;

                    for (const neighbor of adjacent) {
                        average += current[neighbor * 3 + axis];
                    }

                    average /= adjacent.length;

                    const value = current[i * 3 + axis];

                    next[i * 3 + axis] =
                        value + 0.35 * (average - value);
                }
            }

            current = next;
        }

        this.smoothed = current;

        this.geometry = new THREE.BufferGeometry();

        this.geometry.setAttribute(
            "position",
            new THREE.BufferAttribute(
                new Float32Array(this.original),
                3
            )
        );

        this.geometry.setIndex(indexed.index!.clone());

        this.geometry.computeVertexNormals();

        const material = new THREE.MeshStandardMaterial({
            color: "#C58B68",
            roughness: 0.65,
            metalness: 0.3,
            flatShading: false
        });

        this.mesh = new THREE.Mesh(
            this.geometry,
            material
        );

        this.wire = new THREE.LineSegments(
            new THREE.WireframeGeometry(this.geometry),
            new THREE.LineBasicMaterial({
                color: "#E7D2C2",
                transparent: true,
                opacity: 0.2
            })
        );

        this.scene.add(this.mesh);
        this.scene.add(this.wire);

        this.scene.add(
            new THREE.AmbientLight("#FFFFFF", 1.5)
        );

        const light = new THREE.PointLight(
            "#D58B62", 65
        );

        light.position.set(3, 3, 4);

        this.scene.add(light);
    }

    private onSliderChange = () => {
        const amount =
            Number(this.slider.value) / 100;

        const positions =
            this.geometry.attributes.position
                .array as Float32Array;

        for (let i = 0; i < positions.length; i++) {
            positions[i] =
                THREE.MathUtils.lerp(
                    this.original[i],
                    this.smoothed[i],
                    amount
                );
        }

        this.geometry.attributes.position.needsUpdate = true;

        this.geometry.computeVertexNormals();

        this.wire.geometry.dispose();

        this.wire.geometry =
            new THREE.WireframeGeometry(this.geometry);

        const output = document.querySelector(
            "#smoothing-value"
        );

        if (output) {
            output.textContent = `${Math.round(amount * 100)}%`;
        }
    };

    private resize() {
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;

        if (!width || !height) return;

        this.camera.aspect = width / height;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height, false);
    }

    private animate = () => {
        this.frame = requestAnimationFrame(this.animate);

        this.timer.update();

        const time = this.timer.getElapsed();

        this.mesh.rotation.y = time * 0.12;
        this.wire.rotation.y = time * 0.12;

        this.renderer.render(this.scene, this.camera);
    };

    dispose() {
        cancelAnimationFrame(this.frame);

        this.resizeObserver.disconnect();

        this.slider.removeEventListener(
            "input",
            this.onSliderChange
        );

        this.geometry.dispose();

        const disposeMaterial = (
            material: THREE.Material | THREE.Material[]
        ) => {
            if (Array.isArray(material)) {
                material.forEach((m) => m.dispose());
            } else {
                material.dispose();
            }
        };

        disposeMaterial(this.mesh.material);
        disposeMaterial(this.wire.material);
        this.wire.geometry.dispose();

        this.renderer.dispose();
    }
}
