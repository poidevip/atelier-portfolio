import * as THREE from "three";

export class AmbientScene {
    private scene = new THREE.Scene();

    private camera = new THREE.OrthographicCamera(
        -1, 1, 1, -1, 0, 2
    );

    private renderer: THREE.WebGLRenderer;
    private material!: THREE.ShaderMaterial;

    private frame = 0;
    private elapsed = 0;
    private lastTime = 0;

    private resizeObserver: ResizeObserver;

    private reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    private readonly uniforms = {
        uResolution: { value: new THREE.Vector2() },
        uTime: { value: 0 },
        uPower: { value: 8.0 },

        uCameraPos: {
            value: new THREE.Vector3()
        },

        uCamRight: {
            value: new THREE.Vector3()
        },

        uCamUp: {
            value: new THREE.Vector3()
        },

        uCamForward: {
            value: new THREE.Vector3()
        },

        uLightPos: {
            value: new THREE.Vector3()
        },

        uPaletteShift: { value: 0 }
    };

    constructor(private canvas: HTMLCanvasElement) {
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });

        // Deliberately render below native resolution.
        const isMobile = window.matchMedia(
            "(max-width: 760px)"
        ).matches;

        const dpr = window.devicePixelRatio || 1;

        const renderScale = isMobile ? 0.2 : 0.8;

        this.renderer.setPixelRatio(
            Math.min(dpr * renderScale, renderScale * 2)
        );

        this.renderer.setClearColor(0x000000, 0);

        this.camera.position.z = 1;

        this.createShader();

        this.resizeObserver = new ResizeObserver(
            () => this.resize()
        );

        this.resizeObserver.observe(document.body);

        window.addEventListener("resize", this.resize);

        document.addEventListener(
            "visibilitychange",
            this.onVisibilityChange
        );

        this.reducedMotion.addEventListener(
            "change",
            this.onMotionPreferenceChange
        );

        this.resize();

        this.updateCamera(0);

        this.renderer.render(this.scene, this.camera);

        this.start();
    }

    private createShader() {
        this.material = new THREE.ShaderMaterial({
            uniforms: this.uniforms,

            vertexShader: `
                varying vec2 vUv;

                void main() {
                    vUv = uv;

                    gl_Position = projectionMatrix *
                        modelViewMatrix *
                        vec4(position, 1.0);
                }
            `,

            fragmentShader: `
                precision highp float;

                varying vec2 vUv;

                uniform vec2 uResolution;
                uniform float uTime;
                uniform float uPower;
                uniform float uPaletteShift;

                uniform vec3 uCameraPos;
                uniform vec3 uCamRight;
                uniform vec3 uCamUp;
                uniform vec3 uCamForward;
                uniform vec3 uLightPos;

                const float MAX_DIST = 30.0;
                const float SURFACE_EPSILON = 0.0015;

                // COLOR PALETTE

                vec3 palette(float t) {
                    vec3 copper = vec3(
                        0.76, 0.39, 0.22
                    );

                    vec3 blue = vec3(
                        0.35, 0.51, 0.55
                    );

                    vec3 ivory = vec3(
                        0.88, 0.79, 0.64
                    );

                    float blend = 0.5 + 0.5 *
                        sin(t * 6.28318 + uPaletteShift);

                    vec3 base = mix(
                        copper,
                        blue,
                        blend
                    );

                    return mix(
                        base,
                        ivory,
                        pow(max(sin(t * 3.14159), 0.0), 5.0)
                        * 0.3
                    );
                }

                // MANDELBULB DISTANCE ESTIMATOR

                float mandelbulb(vec3 pos) {
                    const float LIMIT = 2.0;

                    vec3 z = pos;

                    float dr = 1.0;
                    float r = 0.0;

                    for (int i = 0; i < 10; i++) {
                        r = length(z);

                        if (r > LIMIT) {
                            break;
                        }

                        if (r < 0.00001) {
                            r = 0.00001;
                        }

                        float theta = acos(
                            clamp(z.z / r, -1.0, 1.0)
                        );

                        float phi = atan(z.y, z.x);

                        dr = pow(r, uPower - 1.0)
                            * uPower * dr + 1.0;

                        float zr = pow(r, uPower);

                        theta *= uPower;
                        phi *= uPower;

                        z = zr * vec3(
                            sin(theta) * cos(phi),
                            sin(phi) * sin(theta),
                            cos(theta)
                        );

                        z += pos;
                    }

                    return 0.5 * log(max(r, 0.00001))
                        * r / dr;
                }

                float map(vec3 p) {
                    return mandelbulb(p);
                }

                // SURFACE NORMAL

                vec3 getNormal(vec3 p) {
                    const float e = 0.0015;

                    vec2 h = vec2(e, -e);

                    return normalize(
                        h.xyy * map(p + h.xyy) +
                        h.yyx * map(p + h.yyx) +
                        h.yxy * map(p + h.yxy) +
                        h.xxx * map(p + h.xxx)
                    );
                }

                // AMBIENT OCCLUSION

                float ambientOcclusion(
                    vec3 p,
                    vec3 normal
                ) {
                    float ao = 0.0;
                    float weight = 1.0;

                    for (int i = 1; i <= 3; i++) {
                        float distance = 0.045 * float(i);

                        float d = map(
                            p + normal * distance
                        );

                        ao += max(distance - d, 0.0) * weight;

                        weight *= 0.65;
                    }

                    return clamp(
                        1.0 - ao * 2.0,
                        0.25,
                        1.0
                    );
                }

                // RAY MARCHING

                vec2 rayMarch(
                    vec3 origin,
                    vec3 direction
                ) {
                    float totalDistance = 0.0;
                    float iterations = 0.0;

                    for (int i = 0; i < 50; i++) {
                        vec3 p = origin +
                            direction * totalDistance;

                        float d = map(p);

                        iterations = float(i);

                        if (d < SURFACE_EPSILON) {
                            return vec2(
                                totalDistance,
                                iterations
                            );
                        }

                        totalDistance += d * 0.9;

                        if (totalDistance > MAX_DIST) {
                            break;
                        }
                    }

                    return vec2(-1.0, iterations);
                }

                // LIGHTING

                vec3 shade(
                    vec3 p,
                    vec3 rayDirection,
                    float iterations
                ) {
                    vec3 normal = getNormal(p);

                    vec3 lightDirection = normalize(
                        uLightPos - p
                    );

                    vec3 viewDirection = normalize(
                        -rayDirection
                    );

                    vec3 halfDirection = normalize(
                        lightDirection + viewDirection
                    );

                    float diffuse = max(
                        dot(normal, lightDirection),
                        0.0
                    );

                    float specular = pow(
                        max(
                            dot(normal, halfDirection),
                            0.0
                        ),
                        36.0
                    );

                    float fresnel = pow(
                        1.0 - max(
                            dot(normal, viewDirection),
                            0.0
                        ),
                        3.0
                    );

                    float ao = ambientOcclusion(
                        p,
                        normal
                    );

                    float paletteCoordinate =
                        iterations * 0.035 +
                        p.y * 0.09 +
                        p.x * 0.04;

                    vec3 baseColor = palette(
                        paletteCoordinate
                    );

                    vec3 lightColor = vec3(
                        1.0, 0.78, 0.58
                    );

                    vec3 fillColor = vec3(
                        0.38, 0.56, 0.63
                    );

                    vec3 color = baseColor * (
                        0.17 +
                        diffuse * lightColor * 0.95 +
                        fillColor * 0.16
                    );

                    color *= ao;

                    color += lightColor *
                        specular * 0.75;

                    color += baseColor *
                        fresnel * 0.28;

                    return color;
                }

                // MAIN

                void main() {
                    vec2 uv = (
                        vUv * uResolution -
                        0.5 * uResolution
                    ) / uResolution.y;

                    vec3 rayDirection = normalize(
                        uCamForward * 1.85 +
                        uCamRight * uv.x +
                        uCamUp * uv.y
                    );

                    vec3 origin = uCameraPos;

                    vec2 hit = rayMarch(
                        origin,
                        rayDirection
                    );

                    if (hit.x < 0.0) {
                        gl_FragColor = vec4(
                            0.0, 0.0, 0.0, 0.0
                        );

                        return;
                    }

                    vec3 p = origin +
                        rayDirection * hit.x;

                    vec3 color = shade(
                        p,
                        rayDirection,
                        hit.y
                    );

                    float distanceFade = exp(
                        -hit.x * 0.045
                    );

                    color *= distanceFade;

                    float vignette = 1.0 -
                        smoothstep(
                            0.35,
                            1.15,
                            length(uv)
                        );

                    color *= vignette;
                    color *= 0.9;

                    gl_FragColor = vec4(
                        color,
                        0.88
                    );
                }
            `,

            transparent: true,
            depthWrite: false,
            depthTest: false,
            blending: THREE.NormalBlending,
            toneMapped: false
        });

        const geometry = new THREE.PlaneGeometry(2, 2);

        const mesh = new THREE.Mesh(
            geometry,
            this.material
        );

        mesh.frustumCulled = false;

        this.scene.add(mesh);
    }

    private updateCamera(time: number) {
        const angle =
            time * 0.105 +
            Math.sin(time * 0.17) * 0.12;

        const elevation =
            0.16 +
            Math.sin(time * 0.23) * 0.13;

        const distance =
            4.25 +
            Math.sin(time * 0.19) * 0.18 +
            Math.sin(time * 0.075) * 0.12;

        const target = new THREE.Vector3(
            Math.sin(time * 0.11) * 0.08,
            Math.sin(time * 0.16) * 0.09,
            0
        );

        const cameraPosition = new THREE.Vector3(
            Math.sin(angle) *
            Math.cos(elevation) * distance,

            Math.sin(elevation) * distance,

            -Math.cos(angle) *
            Math.cos(elevation) * distance
        );

        cameraPosition.add(target);

        const forward = target.clone()
            .sub(cameraPosition)
            .normalize();

        const worldUp = new THREE.Vector3(0, 1, 0);

        const right = forward.clone()
            .cross(worldUp)
            .normalize();

        const up = right.clone()
            .cross(forward)
            .normalize();

        this.uniforms.uCameraPos.value.copy(
            cameraPosition
        );

        this.uniforms.uCamForward.value.copy(forward);
        this.uniforms.uCamRight.value.copy(right);
        this.uniforms.uCamUp.value.copy(up);

        const lightAngle = time * 0.31;

        this.uniforms.uLightPos.value.set(
            Math.cos(lightAngle) * 3.5,
            2.2 + Math.sin(time * 0.27) * 0.8,
            Math.sin(lightAngle) * 3.5
        );

        this.uniforms.uPower.value =
            8.0 +
            Math.sin(time * 0.24) * 0.12 +
            Math.sin(time * 0.09) * 0.06;

        this.uniforms.uPaletteShift.value =
            Math.sin(time * 0.13) * 0.35;
    }

    // RESIZE

    private resize = () => {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.renderer.setSize(width, height, false);

        this.uniforms.uResolution.value.set(
            width * this.renderer.getPixelRatio(),
            height * this.renderer.getPixelRatio()
        );
    };

    // ANIMATION LOOP

    private animate = (now: number) => {
        if (document.hidden) return;

        this.frame = requestAnimationFrame(
            this.animate
        );

        const delta = this.lastTime === 0
            ? 0
            : Math.min(
                (now - this.lastTime) / 1000,
                0.033
            );

        this.lastTime = now;
        this.elapsed += delta;

        this.uniforms.uTime.value = this.elapsed;

        this.updateCamera(this.elapsed);

        this.renderer.render(
            this.scene,
            this.camera
        );
    };

    // LIFECYCLE

    private start() {
        if (document.hidden) return;

        if (this.frame) return;

        if (this.reducedMotion.matches) {
            this.updateCamera(this.elapsed);

            this.renderer.render(
                this.scene,
                this.camera
            );

            return;
        }

        this.lastTime = 0;

        this.frame = requestAnimationFrame(
            this.animate
        );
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

    // CLEANUP

    dispose() {
        this.stop();

        this.resizeObserver.disconnect();

        window.removeEventListener(
            "resize",
            this.resize
        );

        document.removeEventListener(
            "visibilitychange",
            this.onVisibilityChange
        );

        this.reducedMotion.removeEventListener(
            "change",
            this.onMotionPreferenceChange
        );

        this.scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.geometry.dispose();
            }
        });

        this.material.dispose();
        this.renderer.dispose();
    }
}
