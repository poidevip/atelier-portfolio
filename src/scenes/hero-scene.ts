import * as THREE from "three";

export class HeroScene {
  private scene = new THREE.Scene();

  private camera = new THREE.PerspectiveCamera(
    42, 1, 0.1, 100
  );

  private renderer: THREE.WebGLRenderer;

  private surface!: THREE.Mesh;
  private wireframe!: THREE.LineSegments;
  private particles!: THREE.Points;

  private frame = 0;
  private clock = new THREE.Clock();

  private pointer = new THREE.Vector2();
  private targetRotation = new THREE.Vector2();

  private resizeObserver: ResizeObserver;

  constructor(
    private canvas: HTMLCanvasElement
  ) {
    this.scene.background =
      new THREE.Color("#111210");

    this.camera.position.set(0, 0, 8);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2)
    );

    this.renderer.outputColorSpace =
      THREE.SRGBColorSpace;

    this.renderer.toneMapping =
      THREE.ACESFilmicToneMapping;

    this.createSurface();
    this.createLighting();

    this.resizeObserver = new ResizeObserver(
      () => this.resize()
    );

    this.resizeObserver.observe(canvas);

    window.addEventListener(
      "pointermove",
      this.onPointerMove
    );

    document.addEventListener(
      "visibilitychange",
      this.onVisibilityChange
    );

    this.resize();
    this.animate();
  }

  private parametricPoint(
    u: number,
    v: number
  ): THREE.Vector3 {
    const R = 1.7;
    const A = 0.42;
    const B = 0.55;
    const C = 0.22;

    const radius =
      R + A * Math.cos(3 * u + 2 * v);

    const x = radius * Math.cos(u);
    const y = radius * Math.sin(u);

    const z =
      B * Math.sin(3 * u - 2 * v) +
      C * Math.sin(5 * u);

    // Slight experimental perturbation.
    const organic =
      0.06 * Math.sin(7 * u + 4 * v);

    return new THREE.Vector3(
      x + organic * Math.cos(u),
      y + organic * Math.sin(u),
      z
    );
  }

  private createGeometry(): THREE.BufferGeometry {
    const segmentsU = 180;
    const segmentsV = 90;

    const positions: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segmentsU; i++) {
      const u = (i / segmentsU) * Math.PI * 2;

      for (let j = 0; j <= segmentsV; j++) {
        const v = (j / segmentsV) * Math.PI * 2;

        const p = this.parametricPoint(u, v);

        positions.push(p.x, p.y, p.z);
      }
    }

    for (let i = 0; i < segmentsU; i++) {
      for (let j = 0; j < segmentsV; j++) {
        const a = i * (segmentsV + 1) + j;
        const b = a + segmentsV + 1;

        indices.push(
          a, b, a + 1,
          b, b + 1, a + 1
        );
      }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        positions, 3
      )
    );

    geometry.setIndex(indices);

    geometry.computeVertexNormals();

    return geometry;
  }

  private createSurface() {
    const geometry = this.createGeometry();

    const group = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
      color: "#B98261",
      roughness: 0.55,
      metalness: 0.55,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.76
    });

    this.surface = new THREE.Mesh(
      geometry,
      material
    );

    const edges = new THREE.WireframeGeometry(
      geometry
    );

    const lineMaterial = new THREE.LineBasicMaterial({
      color: "#E2B397",
      transparent: true,
      opacity: 0.28
    });

    this.wireframe = new THREE.LineSegments(
      edges,
      lineMaterial
    );

    const particlePositions =
      geometry.attributes.position.array.slice();

    const particleGeometry = new THREE.BufferGeometry();

    particleGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        particlePositions,
        3
      )
    );

    const particleMaterial = new THREE.PointsMaterial({
      color: "#F1DED0",
      size: 0.018,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true
    });

    this.particles = new THREE.Points(
      particleGeometry,
      particleMaterial
    );

    group.add(this.surface);
    group.add(this.wireframe);
    group.add(this.particles);

    this.scene.add(group);
  }

  private createLighting() {
    this.scene.add(
      new THREE.AmbientLight("#E6D8C8", 1.4)
    );

    const key = new THREE.PointLight(
      "#D58B62", 75
    );

    key.position.set(3, 4, 5);

    this.scene.add(key);

    const fill = new THREE.PointLight(
      "#8FAFC0", 25
    );

    fill.position.set(-4, -2, 1);

    this.scene.add(fill);
  }

  private onPointerMove = (event: PointerEvent) => {
    this.pointer.x =
      (event.clientX / window.innerWidth) * 2 - 1;

    this.pointer.y =
      (event.clientY / window.innerHeight) * 2 - 1;

    this.targetRotation.set(
      this.pointer.y * 0.12,
      this.pointer.x * 0.2
    );
  };

  private resize() {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;

    if (!width || !height) return;

    this.camera.aspect = width / height;

    this.camera.updateProjectionMatrix();

    this.renderer.setSize(
      width, height, false
    );
  }

  private onVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.frame);
    } else {
      this.clock.getDelta();
      this.animate();
    }
  };

  private animate = () => {
    if (document.hidden) return;

    this.frame = requestAnimationFrame(
      this.animate
    );

    const time = this.clock.getElapsedTime();

    const group = this.surface.parent;

    if (group) {
      group.rotation.y +=
        (this.targetRotation.y - group.rotation.y) * 0.025;

      group.rotation.x +=
        (this.targetRotation.x - group.rotation.x) * 0.025;

      group.rotation.z =
        Math.sin(time * 0.12) * 0.04;
    }

    this.renderer.render(
      this.scene,
      this.camera
    );
  };

  dispose() {
    cancelAnimationFrame(this.frame);

    this.resizeObserver.disconnect();

    window.removeEventListener(
      "pointermove",
      this.onPointerMove
    );

    document.removeEventListener(
      "visibilitychange",
      this.onVisibilityChange
    );

    this.scene.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.LineSegments ||
        object instanceof THREE.Points
      ) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(m => m.dispose());
      }
    });

    this.renderer.dispose();
  }
}
