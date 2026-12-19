
import * as THREE from "three";

export class AmbientScene {
    private scene = new THREE.Scene();

    private camera = new THREE.PerspectiveCamera(
        42,
        1,
        0.1,
        100
    );

    private renderer: THREE.WebGLRenderer;

    private object: THREE.LineSegments;
    private material: THREE.ShaderMaterial;

    private frame = 0;
    private clock = new THREE.Clock();

    private observer: ResizeObserver;

    private reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    constructor(private canvas: HTMLCanvasElement) {
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: "low-power"
        });

        this.renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 1.25)
        );

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight,
            false
        );

        this.camera.position.set(0, 0, 8.5);

        const geometry = this.createGyroid();

        const edges = new THREE.EdgesGeometry(
            geometry,
            12
        );

        geometry.dispose();

        this.material = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 }
            },

            vertexShader: `
                varying float vHeight;

                void main() {
                    vHeight = position.y;

                    gl_Position =
                        projectionMatrix *
                        modelViewMatrix *
                        vec4(position, 1.0);
                }
            `,

            fragmentShader: `
                varying float vHeight;

                uniform float uTime;

                void main() {
                    vec3 lime = vec3(0.84, 0.90, 0.0);
                    vec3 blue = vec3(0.14, 0.28, 0.91);
                    vec3 orange = vec3(0.90, 0.24, 0.12);

                    float phase =
                        sin(vHeight * 1.8 + uTime * 0.25);

                    vec3 color = mix(
                        blue,
                        lime,
                        smoothstep(-0.5, 0.7, phase)
                    );

                    float accent = smoothstep(
                        0.65,
                        0.95,
                        sin(vHeight * 3.0 + uTime * 0.18)
                    );

                    color = mix(color, orange, accent * 0.5);

                    gl_FragColor = vec4(color, 0.42);

                    #include <colorspace_fragment>
                }
            `,

            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending
        });

        this.object = new THREE.LineSegments(
            edges,
            this.material
        );

        this.object.scale.setScalar(1.65);

        this.scene.add(this.object);

        this.observer = new ResizeObserver(
            () => this.resize()
        );

        this.observer.observe(document.body);

        this.resize();

        if (this.reducedMotion) {
            this.renderer.render(this.scene, this.camera);
        } else {
            this.animate();
        }
    }

    // -----------------------------------------------
    // GYROID FIELD
    // -----------------------------------------------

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
        const thickness = 0.32;
        const radius = 1.55;

        const gyroid = Math.abs(
            this.gyroid(x, y, z)
        ) - thickness;

        const sphere =
            Math.sqrt(x * x + y * y + z * z) - radius;

        return Math.max(gyroid, sphere);
    }

    // -----------------------------------------------
    // MARCHING TETRAHEDRA
    // -----------------------------------------------

    private createGyroid(): THREE.BufferGeometry {
        const resolution = 24;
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

        const values = new Float32Array(
            (resolution + 1) ** 3
        );

        const index = (
            x: number,
            y: number,
            z: number
        ) => {
            return (
                x * (resolution + 1) * (resolution + 1) +
                y * (resolution + 1) +
                z
            );
        };

        // Sample the field only once per grid point.
        for (let x = 0; x <= resolution; x++) {
            for (let y = 0; y <= resolution; y++) {
                for (let z = 0; z <= resolution; z++) {
                    values[index(x, y, z)] = this.field(
                        x * step - half,
                        y * step - half,
                        z * step - half
                    );
                }
            }
        }

        const interpolate = (
            a: THREE.Vector3,
            b: THREE.Vector3,
            va: number,
            vb: number
        ) => {
            const t = va / (va - vb);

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
            positions.push(
                a.x, a.y, a.z,
                b.x, b.y, b.z,
                c.x, c.y, c.z
            );
        };

        for (let x = 0; x < resolution; x++) {
            for (let y = 0; y < resolution; y++) {
                for (let z = 0; z < resolution; z++) {

                    const points = corners.map(
                        ([cx, cy, cz]) => new THREE.Vector3(
                            (x + cx) * step - half,
                            (y + cy) * step - half,
                            (z + cz) * step - half
                        )
                    );

                    const cornerValues = corners.map(
                        ([cx, cy, cz]) =>
                            values[index(
                                x + cx,
                                y + cy,
                                z + cz
                            )]
                    );

                    for (const tetra of tetrahedra) {
                        const intersections: THREE.Vector3[] = [];

                        for (const [ia, ib] of edges) {
                            const a = tetra[ia];
                            const b = tetra[ib];

                            const va = cornerValues[a];
                            const vb = cornerValues[b];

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

                        const center = new THREE.Vector3();

                        for (const point of intersections) {
                            center.add(point);
                        }

                        center.multiplyScalar(
                            1 / intersections.length
                        );

                        const normal = new THREE.Vector3()
                            .subVectors(
                                intersections[1],
                                intersections[0]
                            )
                            .cross(
                                new THREE.Vector3().subVectors(
                                    intersections[2],
                                    intersections[0]
                                )
                            )
                            .normalize();

                        const axis = new THREE.Vector3()
                            .subVectors(
                                intersections[0],
                                center
                            )
                            .normalize();

                        const tangent = new THREE.Vector3()
                            .crossVectors(normal, axis)
                            .normalize();

                        intersections.sort((a, b) => {
                            const da = new THREE.Vector3()
                                .subVectors(a, center);

                            const db = new THREE.Vector3()
                                .subVectors(b, center);

                            return (
                                Math.atan2(
                                    da.dot(tangent),
                                    da.dot(axis)
                                ) -
                                Math.atan2(
                                    db.dot(tangent),
                                    db.dot(axis)
                                )
                            );
                        });

                        for (
                            let i = 1;
                            i < intersections.length - 1;
                            i++
                        ) {
                            addTriangle(
                                intersections[0],
                                intersections[i],
                                intersections[i + 1]
                            );
                        }
                    }
                }
            }
        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(
                positions,
                3
            )
        );

        geometry.computeBoundingSphere();

        return geometry;
    }

    // -----------------------------------------------
    // RESIZE
    // -----------------------------------------------

    private resize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        if (!width || !height) return;

        const aspect = width / height;

        this.camera.aspect = aspect;

        this.camera.position.z =
            aspect < 0.8 ? 9.5 : 8.5;

        this.object.position.x =
            aspect < 0.8 ? 0 : 2.1;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(
            width,
            height,
            false
        );

        if (this.reducedMotion) {
            this.renderer.render(
                this.scene,
                this.camera
            );
        }
    }

    // -----------------------------------------------
    // ANIMATION
    // -----------------------------------------------

    private animate = () => {
        this.frame = requestAnimationFrame(
            this.animate
        );

        if (document.hidden) return;

        const time = this.clock.getElapsedTime();

        this.object.rotation.y = time * 0.12;
        this.object.rotation.x =
            Math.sin(time * 0.15) * 0.18;

        this.material.uniforms.uTime.value = time;

        this.renderer.render(
            this.scene,
            this.camera
        );
    };

    // -----------------------------------------------
    // CLEANUP
    // -----------------------------------------------

    dispose() {
        cancelAnimationFrame(this.frame);

        this.observer.disconnect();

        this.object.geometry.dispose();
        this.material.dispose();

        this.renderer.dispose();
    }
}
