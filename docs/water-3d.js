// The box in space, with three.js: drag to turn it, scroll to come closer
const MOST = 250; // molecules
const canvas = $('water');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 1, 10000);
camera.position.set(190, 150, 530).multiplyScalar(world.box / 280);
let seen = world.box; // the side of the box the camera is placed for
const orbit = new THREE.OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.dampingFactor = 0.05;

scene.add(new THREE.AmbientLight(0xffffff, 0.65));
const sun = new THREE.DirectionalLight(0xffffff, 0.5);
sun.position.set(1, 1.4, 1);
scene.add(sun);

const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial());
scene.add(edges);
const many = (shape, material, most) => {
    const mesh = new THREE.InstancedMesh(shape, material, most);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
};
const balls = [0, 1].map(kind => many(new THREE.SphereGeometry(RADIUS[kind], 18, 14), new THREE.MeshLambertMaterial(), MOST * (kind ? 2 : 1)));
const rods = many(new THREE.CylinderGeometry(0.9, 0.9, 1, 6), new THREE.MeshBasicMaterial(), MOST * 12); // the hydrogen bonds

const colours = () => {
    balls[0].material.color.set(C.second);
    balls[1].material.color.set(C.thumb);
    rods.material.color.set(C.accent);
    edges.material.color.set(C.muted);
};
colours();
const before = onTheme;
onTheme = () => { before(); colours(); draw(); };

new ResizeObserver(() => requestAnimationFrame(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // On an upright screen the box has to fit in the width
    camera.fov = 2 * Math.atan(Math.tan(Math.PI / 8) / Math.min(1, w / h)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
})).observe(canvas);

const place = new THREE.Matrix4(), middle = new THREE.Vector3(), along = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(1, 1, 1);
const UP = new THREE.Vector3(0, 1, 0);

// A rod from an atom towards another, or towards its closest image
function rod(from, to) {
    const { box, wrap } = world, d = [0, 1, 2].map(c => at[to + c] - at[from + c]), near = d.map(v => wrap ? v - box * Math.round(v / box) : v);
    along.set(...near);
    size.y = along.length();
    middle.set(at[from], at[from + 1], at[from + 2]).addScaledVector(along, 0.5);
    turn.setFromUnitVectors(UP, along.normalize());
    rods.setMatrixAt(rods.count++, place.compose(middle, turn, size));
    return near.some((v, c) => v !== d[c]);
}

function draw() {
    const { n, box } = world;
    edges.scale.set(box, box, box);
    camera.position.sub(orbit.target).multiplyScalar(box / seen).add(orbit.target);
    seen = box;
    balls[0].count = n;
    balls[1].count = 2 * n;
    place.identity();
    for (let a = 0; a < 3 * n; a++) {
        const kind = a % 3 ? 1 : 0, m = Math.floor(a / 3);
        place.setPosition(at[3 * a], at[3 * a + 1], at[3 * a + 2]);
        balls[kind].setMatrixAt(kind ? 2 * m + a % 3 - 1 : m, place);
    }
    rods.count = 0;
    if ($('show').checked) for (const [a, b] of bonds) {
        if (rods.count > MOST * 12 - 2) break;
        if (rod(a, b)) rod(b, a); // through a side: from both its ends
    }
    for (const mesh of [...balls, rods]) mesh.instanceMatrix.needsUpdate = true;
    orbit.update();
    renderer.render(scene, camera);
}
