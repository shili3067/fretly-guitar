import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const modelUrl = import.meta.env.BASE_URL + 'anatomy/ecorche.meshopt.glb';
const muscleGroups = [
  ['transversus_abdominis', /transversus abdominis/],
  ['multifidus', /multifidus/],
  ['diaphragm', /diaphragm/],
  ['pelvic_floor', /levator ani|pelvic floor|bulbospongiosus|ischiocavernosus|coccygeus/],
  ['gluteus_maximus', /gluteus maximus/],
  ['gluteus_medius', /gluteus medius/],
  ['quadriceps', /rectus femoris|vastus/],
  ['hamstrings', /biceps femoris|semimembranosus|semitendinosus/],
  ['erector_spinae', /iliocostalis|longissimus|\bspinalis/],
  ['latissimus_dorsi', /latissimus dorsi/],
  ['trapezius', /trapezius/],
  ['pectoralis_major', /pectoralis major/],
  ['pectoralis_minor', /pectoralis minor/],
  ['serratus_anterior', /serratus anterior/],
  ['deltoids', /deltoid/],
  ['rectus_abdominis', /rectus abdominis/],
  ['obliques', /(?:internal|external) oblique/],
  ['biceps_brachii', /biceps brachii/],
  ['triceps_brachii', /triceps brachii/],
  ['iliopsoas', /iliopsoas|psoas|iliacus/],
  ['adductors', /adductor|pectineus|gracilis/],
  ['piriformis', /piriformis/],
  ['calves', /gastrocnemius|soleus/],
];

function releaseModel(model) {
  const materials = new Set();
  model.traverse(object => {
    if (!object.isMesh) return;
    object.geometry.dispose();
    materials.add(object.material);
  });
  materials.forEach(material => material.dispose());
}

export default function AnatomyModel({ layer, selected, view, zoom, onPick }) {
  const host = useRef(null);
  const sceneControls = useRef(null);
  const onPickRef = useRef(onPick);
  const [status, setStatus] = useState('loading');

  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  useEffect(() => {
    const surface = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setStatus('unavailable');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute('aria-label', '人体骨骼与肌肉三维模型');
    surface.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#111a27');
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x8296bc, 2.4));
    const key = new THREE.DirectionalLight(0xfff1d9, 2);
    key.position.set(2, 3, 4);
    scene.add(key);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.01, 50);
    camera.position.set(0, 0.95, 3.6);
    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.target.set(0, 0.93, 0);
    orbit.minDistance = 0.55;
    orbit.maxDistance = 9;
    orbit.update();

    const meshes = [];
    const highlight = new THREE.MeshStandardMaterial({ color: '#ffca66', roughness: 0.8 });
    let model;
    let disposed = false;
    let modelHeight = 1.8;
    let frameHeight = modelHeight;
    const modelCenter = new THREE.Vector3(0, 0.93, 0);
    let angle = 0;
    let magnification = 1;
    const render = () => renderer.render(scene, camera);
    function positionCamera() {
      const distance = (frameHeight * 0.57) / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect) * magnification);
      camera.position.copy(orbit.target).add(new THREE.Vector3(Math.sin(angle) * distance, 0, Math.cos(angle) * distance));
      orbit.update();
    }
    function resize() {
      const width = surface.clientWidth;
      const canvasHeight = surface.clientHeight;
      if (!width || !canvasHeight) return;
      camera.aspect = width / canvasHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(width, canvasHeight, false);
      positionCamera();
      render();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    orbit.addEventListener('change', render);

    const raycaster = new THREE.Raycaster();
    let press;
    function pointerDown(event) {
      press = event.isPrimary && event.button === 0 ? [event.clientX, event.clientY] : null;
    }
    function pointerUp(event) {
      const origin = press;
      press = null;
      if (!origin || Math.hypot(event.clientX - origin[0], event.clientY - origin[1]) > 5) return;
      const rect = surface.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((event.clientY - rect.top) / rect.height) * 2,
      ), camera);
      const hit = raycaster.intersectObjects(meshes.filter(mesh => mesh.visible), false)[0]?.object;
      if (hit) onPickRef.current({ name: hit.userData.name, id: hit.userData.courseMuscle });
    }
    surface.addEventListener('pointerdown', pointerDown);
    surface.addEventListener('pointerup', pointerUp);
    let isolated = false;
    sceneControls.current = {
      display(nextLayer, selection) {
        const isolate = nextLayer === 'selected' && Boolean(selection);
        const selectedBounds = new THREE.Box3();
        for (const mesh of meshes) {
          const matches = Boolean(selection && (selection.id ? mesh.userData.courseMuscle === selection.id : mesh.userData.name === selection.name));
          mesh.visible = isolate ? matches : nextLayer === 'all' || mesh.userData.layer === nextLayer;
          mesh.material = matches ? highlight : mesh.userData.originalMaterial;
          if (isolate && matches) selectedBounds.expandByObject(mesh);
        }
        if (isolate && !selectedBounds.isEmpty()) {
          const size = selectedBounds.getSize(new THREE.Vector3());
          frameHeight = Math.max(0.32, size.x, size.y, size.z);
          selectedBounds.getCenter(orbit.target);
          positionCamera();
        } else if (isolated) {
          frameHeight = modelHeight;
          orbit.target.copy(modelCenter);
          positionCamera();
        }
        isolated = isolate;
        render();
      },
      orient(viewAngle) { angle = viewAngle; positionCamera(); render(); },
      magnify(factor) {
        magnification = THREE.MathUtils.clamp(magnification * factor, 0.35, 5);
        const offset = camera.position.clone().sub(orbit.target);
        camera.position.copy(orbit.target).addScaledVector(offset, 1 / factor);
        orbit.update();
        render();
      },
      reset() { angle = 0; magnification = 1; positionCamera(); render(); },
    };
    resize();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl).then(({ scene: loaded }) => {
      if (disposed) { releaseModel(loaded); return; }
      model = loaded;
      scene.add(model);
      const bounds = new THREE.Box3().setFromObject(model);
      modelHeight = bounds.getSize(new THREE.Vector3()).y;
      frameHeight = modelHeight;
      bounds.getCenter(modelCenter);
      orbit.target.copy(modelCenter);
      model.traverse(mesh => {
        if (!mesh.isMesh) return;
        mesh.userData.originalMaterial = mesh.material;
        mesh.userData.courseMuscle = muscleGroups.find(([, pattern]) => pattern.test(mesh.userData.name.toLowerCase()))?.[0];
        meshes.push(mesh);
      });
      positionCamera();
      setStatus('ready');
    }).catch(() => { if (!disposed) setStatus('error'); });
    return () => {
      disposed = true;
      observer.disconnect();
      surface.removeEventListener('pointerdown', pointerDown);
      surface.removeEventListener('pointerup', pointerUp);
      orbit.dispose();
      if (model) {
        meshes.forEach(mesh => { mesh.material = mesh.userData.originalMaterial; });
        releaseModel(model);
      }
      highlight.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      sceneControls.current = null;
    };
  }, []);
  useEffect(() => { if (status === 'ready') sceneControls.current?.display(layer, selected); }, [status, layer, selected]);
  useEffect(() => {
    if (status !== 'ready') return;
    if (view.angle === null) sceneControls.current?.reset();
    else sceneControls.current?.orient(view.angle);
  }, [status, view]);
  useEffect(() => { if (zoom) sceneControls.current?.magnify(zoom.factor); }, [zoom]);

  return <div ref={host} className="anatomy-model" aria-busy={status === 'loading'}>
    {status !== 'ready' && <p role="status">{{
      loading: '正在加载解剖模型…',
      unavailable: '当前设备无法启动 3D 渲染，仍可查看肌肉档案。',
      error: '解剖模型加载失败，仍可查看肌肉档案。',
    }[status]}</p>}
  </div>;
}
