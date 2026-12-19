import * as THREE from "three";

export class HeroScene {
  private scene = new THREE.Scene();

  private camera = new THREE.PerspectiveCamera(
    40, 1, 0.1, 100
  );

  private renderer: THREE.WebGLRenderer;

  private geometry: THREE.IcosahedronGeometry;
  private original: Float32Array;

  private mesh: THREE.Mesh;

  private frame = 0;
  private clock = new THREE.Clock();

  private observer: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement) {

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera.position.set(0, 0, 4.8);

    // Geometry
    this.geometry = new THREE.IcosahedronGeometry(1.35, 3);

    this.original = new Float32Array(
      this.geometry.attributes.position.array
    );

    const material = new THREE.MeshStandardMaterial({
      color: "#E65328",
      roughness: 0.75,
      metalness: 0.05,
      flatShading: true
    });

    this.mesh = new THREE.Mesh(
      this.geometry,
      material
    );

    this.scene.add(this.mesh);

    // Lighting
    const key = new THREE.DirectionalLight(
      "#E6E4D6",
      3.5
    );

    key.position.set(-3, 4, 5);

    this.scene.add(key);

    const fill = new THREE.DirectionalLight(
      "#2455E8",
      1.2
    );

    fill.position.set(4, -2, 3);

    this.scene.add(fill);

    this.scene.add(
      new THREE.AmbientLight("#FFFFFF", 0.3)
    );

    // Resize
    this.observer = new ResizeObserver(() => this.resize());

    this.observer.observe(canvas);

    this.resize();

    this.animate();
  }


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

    const time = this.clock.getElapsedTime();

    const positions = this.geometry.attributes.position
      .array as Float32Array;

    // Subtle radial deformation
    for (let i = 0; i < positions.length; i += 3) {

      const x = this.original[i];
      const y = this.original[i + 1];
      const z = this.original[i + 2];

      const length = Math.sqrt(x * x + y * y + z * z);

      const displacement =
        1 +
        0.07 * Math.sin(x * 3 + time * 0.6) *
        Math.cos(y * 3 + time * 0.4) +
        0.035 * Math.sin(z * 5 - time * 0.3);

      positions[i] = x / length * length * displacement;
      positions[i + 1] = y / length * length * displacement;
      positions[i + 2] = z / length * length * displacement;
    }

    this.geometry.attributes.position.needsUpdate = true;

    this.geometry.computeVertexNormals();

    this.mesh.rotation.y = time * 0.12;
    this.mesh.rotation.x = Math.sin(time * 0.2) * 0.12;

    this.renderer.render(this.scene, this.camera);
  };


  dispose() {
    cancelAnimationFrame(this.frame);

    this.observer.disconnect();

    this.geometry.dispose();

    const material = this.mesh.material as THREE.Material;
    material.dispose();

    this.renderer.dispose();
  }
}