
import * as THREE from "three";

export class AmbientScene {
    private scene = new THREE.Scene();

    private camera = new THREE.PerspectiveCamera(
        42, 1, 0.1, 100
    );

    private renderer: THREE.WebGLRenderer;
    private object: THREE.Mesh;
    private material: THREE.MeshStandardMaterial;

    private frame = 0;
    private clock = new THREE.Clock();
    private observer: ResizeObserver;

    private reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    constructor(private canvas: HTMLCanvasElement) {

        // RENDERER
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true,
            powerPreference: "low-power"
        });

        this.renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 1.5)
        );

        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;
        this.renderer.setClearColor(0x000000, 0);

        // CAMERA
        this.camera.position.set(0, 0, 8.5);

        // LIGHTING

        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            1.2
        );
        this.scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(
            0xffffff,
            3.0
        );
        keyLight.position.set(-4, 5, 6);
        this.scene.add(keyLight);

        const limeLight = new THREE.PointLight(
            0xD5E600,
            35,
            12
        );
        limeLight.position.set(3, 2, -2);
        this.scene.add(limeLight);

        const orangeLight = new THREE.PointLight(
            0xE65328,
            28,
            10
        );
        orangeLight.position.set(-3, -2, 3);
        this.scene.add(orangeLight);

        const blueLight = new THREE.PointLight(
            0x2455E8,
            22,
            10
        );
        blueLight.position.set(2, -3, 4);
        this.scene.add(blueLight);

        // MATERIAL
        this.material = new THREE.MeshStandardMaterial({
            color: 0x2455E8,
            metalness: 0.48,
            roughness: 0.28,
            side: THREE.DoubleSide,
            flatShading: false
        });

        // GYROID
        const geometry = this.createGyroid();

        this.object = new THREE.Mesh(
            geometry,
            this.material
        );

        this.object.scale.setScalar(1.65);
        this.object.position.set(0, 0, 0);

        this.scene.add(this.object);

        // RESIZE OBSERVER
        this.observer = new ResizeObserver(
            () => this.resize()
        );

        this.observer.observe(document.body);

        this.resize();

        // START
        if (this.reducedMotion) {
            this.renderer.render(this.scene, this.camera);
        } else {
            this.animate();
        }
    }

    // --------------------------------------------------
    // GYROID FIELD
    // --------------------------------------------------

    private gyroid(
        x: number,
        y: number,
        z: number
    ): number {

        const k = 2.35;

        x *= k;
        y *= k;
        z *= k;

        return (
            Math.sin(x) * Math.cos(y) +
            Math.sin(y) * Math.cos(z) +
            Math.sin(z) * Math.cos(x)
        );
    }

    private field(
        x: number,
        y: number,
        z: number
    ): number {

        const surface = Math.abs(
            this.gyroid(x, y, z)
        );

        const thickness = 0.32;
        const radius = 1.55;

        const gyroidBoundary =
            surface - thickness;

        const sphereBoundary =
            Math.sqrt(
                x * x + y * y + z * z
            ) - radius;

        return Math.max(
            gyroidBoundary,
            sphereBoundary
        );
    }

    // --------------------------------------------------
    // MARCHING TETRAHEDRA
    // --------------------------------------------------

    private createGyroid(): THREE.BufferGeometry {

        const resolution = 26;
        const size = 3.4;
        const half = size / 2;
        const step = size / resolution;

        const positions: number[] = [];

        const corners = [
            [0, 0, 0],
            [1, 0, 0],
            [1, 1, 0],
            [0, 1, 0],
            [0, 0, 1],
            [1, 0, 1],
            [1, 1, 1],
            [0, 1, 1]
        ];

        const tetrahedra = [
            [0, 5, 1, 6],
            [0, 1, 2, 6],
            [0, 2, 3, 6],
            [0, 3, 7, 6],
            [0, 7, 4, 6],
            [0, 4, 5, 6]
        ];

        const edges = [
            [0, 1],
            [0, 2],
            [0, 3],
            [1, 2],
            [1, 3],
            [2, 3]
        ];

        const sample = (
            x: number,
            y: number,
            z: number
        ): number => {

            return this.field(
                x * step - half,
                y * step - half,
                z * step - half
            );
        };

        const interpolate = (
            a: THREE.Vector3,
            b: THREE.Vector3,
            va: number,
            vb: number
        ): THREE.Vector3 => {

            const denominator = va - vb;

            const t = Math.abs(denominator) < 0.000001
                ? 0.5
                : THREE.MathUtils.clamp(
                    va / denominator,
                    0,
                    1
                );

            return new THREE.Vector3(
                a.x + (b.x - a.x) * t,
                a.y + (b.y - a.y) * t,
                a.z + (b.z - a.z) * t
            );
        };

        const addTriangle = (
            a: THREE.Vector3,
            b: THREE.Vector3,
            c: THREE.Vector3
        ) => {

            const ab = new THREE.Vector3().subVectors(b, a);
            const ac = new THREE.Vector3().subVectors(c, a);

            const normal = new THREE.Vector3()
                .crossVectors(ab, ac);

            const center = new THREE.Vector3()
                .add(a)
                .add(b)
                .add(c)
                .multiplyScalar(1 / 3);

            const epsilon = 0.002;

            const gradient = new THREE.Vector3(
                this.field(
                    center.x + epsilon,
                    center.y,
                    center.z
                ) - this.field(
                    center.x - epsilon,
                    center.y,
                    center.z
                ),

                this.field(
                    center.x,
                    center.y + epsilon,
                    center.z
                ) - this.field(
                    center.x,
                    center.y - epsilon,
                    center.z
                ),

                this.field(
                    center.x,
                    center.y,
                    center.z + epsilon
                ) - this.field(
                    center.x,
                    center.y,
                    center.z - epsilon
                )
            );

            if (normal.dot(gradient) < 0) {
                positions.push(
                    a.x, a.y, a.z,
                    c.x, c.y, c.z,
                    b.x, b.y, b.z
                );
            } else {
                positions.push(
                    a.x, a.y, a.z,
                    b.x, b.y, b.z,
                    c.x, c.y, c.z
                );
            }
        };

        // --------------------------------------------------
        // GRID SCAN
        // --------------------------------------------------

        for (let x = 0; x < resolution; x++) {
            for (let y = 0; y < resolution; y++) {
                for (let z = 0; z < resolution; z++) {

                    const points: THREE.Vector3[] = [];
                    const values: number[] = [];

                    for (const corner of corners) {

                        const px = x + corner[0];
                        const py = y + corner[1];
                        const pz = z + corner[2];

                        points.push(
                            new THREE.Vector3(
                                px * step - half,
                                py * step - half,
                                pz * step - half
                            )
                        );

                        values.push(
                            sample(px, py, pz)
                        );
                    }

                    // PROCESS TETRAHEDRA
                    for (const tetra of tetrahedra) {

                        const intersections: THREE.Vector3[] = [];

                        for (const [ia, ib] of edges) {

                            const a = tetra[ia];
                            const b = tetra[ib];

                            const va = values[a];
                            const vb = values[b];

                            if ((va < 0) === (vb < 0)) {
                                continue;
                            }

                            intersections.push(
                                interpolate(
                                    points[a],
                                    points[b],
                                    va,
                                    vb
                                )
                            );
                        }

                        if (intersections.length < 3) {
                            continue;
                        }

                        // REMOVE DUPLICATES
                        const unique: THREE.Vector3[] = [];

                        for (const point of intersections) {

                            const duplicate = unique.some(
                                existing =>
                                    existing.distanceToSquared(point) <
                                    0.0000001
                            );

                            if (!duplicate) {
                                unique.push(point);
                            }
                        }

                        if (unique.length < 3) {
                            continue;
                        }

                        // ORDER POLYGON
                        const center = new THREE.Vector3();

                        for (const point of unique) {
                            center.add(point);
                        }

                        center.multiplyScalar(
                            1 / unique.length
                        );

                        const axis = new THREE.Vector3()
                            .subVectors(unique[0], center)
                            .normalize();

                        const normal = new THREE.Vector3()
                            .subVectors(unique[1], center)
                            .cross(
                                new THREE.Vector3()
                                    .subVectors(unique[2], center)
                            )
                            .normalize();

                        if (normal.lengthSq() < 0.000001) {
                            continue;
                        }

                        const tangent = new THREE.Vector3()
                            .crossVectors(normal, axis)
                            .normalize();

                        unique.sort((a, b) => {

                            const da = new THREE.Vector3()
                                .subVectors(a, center);

                            const db = new THREE.Vector3()
                                .subVectors(b, center);

                            const angleA = Math.atan2(
                                da.dot(tangent),
                                da.dot(axis)
                            );

                            const angleB = Math.atan2(
                                db.dot(tangent),
                                db.dot(axis)
                            );

                            return angleA - angleB;
                        });

                        // TRIANGULATE
                        for (
                            let i = 1;
                            i < unique.length - 1;
                            i++
                        ) {

                            addTriangle(
                                unique[0],
                                unique[i],
                                unique[i + 1]
                            );
                        }
                    }
                }
            }
        }

        // BUILD GEOMETRY
        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(
                positions,
                3
            )
        );

        geometry.computeVertexNormals();
        geometry.computeBoundingSphere();

        if (positions.length === 0) {
            console.error(
                "Gyroid generation failed: no triangles generated."
            );
        } else {
            console.info(
                `Gyroid generated: ${positions.length / 9} triangles`
            );
        }

        return geometry;
    }

    // --------------------------------------------------
    // RESIZE
    // --------------------------------------------------

    private resize(): void {

        const width = window.innerWidth;
        const height = window.innerHeight;

        if (!width || !height) {
            return;
        }

        const aspect = width / height;

        this.camera.aspect = aspect;

        this.camera.position.z =
            aspect < 0.8 ? 10 : 8.5;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(
            width,
            height,
            false
        );

        this.object.position.set(0, 0, 0);
        this.object.scale.setScalar(
            width < 600 ? 1.15 : 1.65
        );

        if (this.reducedMotion) {
            this.renderer.render(
                this.scene,
                this.camera
            );
        }
    }
    // --------------------------------------------------
    // ANIMATION
    // --------------------------------------------------

    private animate = (): void => {

        this.frame = requestAnimationFrame(
            this.animate
        );

        if (document.hidden) {
            return;
        }

        const time = this.clock.getElapsedTime();

        this.object.rotation.y = time * 0.10;

        this.object.rotation.x =
            Math.sin(time * 0.16) * 0.16;

        this.object.rotation.z =
            Math.sin(time * 0.11) * 0.06;

        this.renderer.render(
            this.scene,
            this.camera
        );
    };

    // --------------------------------------------------
    // CLEANUP
    // --------------------------------------------------

    dispose(): void {

        cancelAnimationFrame(this.frame);

        this.observer.disconnect();

        this.object.geometry.dispose();

        this.material.dispose();

        this.renderer.dispose();
    }
}
