import {
  type AnimationClip,
  type Camera,
  Group,
  OrthographicCamera,
  PerspectiveCamera,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface CharacterInstance {
  /** Place this root in the world and use it as the animation mixer root. */
  readonly root: Group;
  readonly animations: readonly AnimationClip[];
  readonly cameras: readonly Camera[];
}

/** Restore static lens shift on each mounted instance, including shared glTF cameras. */
function restoreFraming(camera: PerspectiveCamera | OrthographicCamera): void {
  const framing: unknown = camera.userData['youzhiProjection'];
  if (framing === undefined) return; // Standard GLB without calibrated framing.
  if (
    typeof framing !== 'object' ||
    framing === null ||
    !('version' in framing) ||
    framing.version !== 1 ||
    !('offsetX' in framing) ||
    !('offsetY' in framing) ||
    typeof framing.offsetX !== 'number' ||
    typeof framing.offsetY !== 'number' ||
    !Number.isFinite(framing.offsetX) ||
    !Number.isFinite(framing.offsetY)
  ) {
    throw new Error('YZ-GLB-003 · Invalid camera projection metadata');
  }
  const { offsetX, offsetY } = framing;
  if (offsetX === 0 && offsetY === 0) return;

  // setViewOffset updates both projection matrices and survives a later
  // updateProjectionMatrix(). Preserve the authored aspect when it sets width/height.
  const width = camera instanceof PerspectiveCamera ? camera.aspect : 1;
  camera.setViewOffset(width, 1, offsetX * width, offsetY, width, 1);
  if (
    !camera.projectionMatrix.elements.every(Number.isFinite) ||
    !camera.projectionMatrixInverse.elements.every(Number.isFinite)
  ) {
    throw new Error('YZ-GLB-003 · Invalid shifted camera frustum');
  }
}

/** FR-AST-016. Load the default scene of a standard, +Z-facing glTF 2.0 character. */
export async function loadCharacterGlb(data: ArrayBuffer): Promise<CharacterInstance> {
  const header = new DataView(data);
  if (
    header.byteLength < 20 ||
    header.getUint32(0) !== 0x676c5446 || // glTF
    header.getUint32(4, true) !== 2 ||
    header.getUint32(8, true) !== header.byteLength
  ) {
    throw new Error('YZ-GLB-001 · Expected a complete GLB 2.0 file');
  }
  const { scene, animations } = await new GLTFLoader().parseAsync(data, '');
  if (!(scene instanceof Group)) {
    throw new Error('YZ-GLB-002 · Missing default scene');
  }

  // The frame belongs between world placement and all authored nodes. Never
  // rotate vertices, joints, animation tracks or camera axes a second time.
  const root = new Group();
  const frame = new Group();
  frame.quaternion.set(0, 1, 0, 0); // Y half-turn: (x, y, z) -> (-x, y, -z)
  frame.add(scene);
  root.add(frame);
  root.updateMatrixWorld(true);

  // A glTF camera can have multiple node instances. Use the actual mounted ones.
  const cameras: Camera[] = [];
  scene.traverse((node) => {
    if (node instanceof PerspectiveCamera || node instanceof OrthographicCamera) {
      restoreFraming(node);
      cameras.push(node);
    }
  });
  return { root, animations, cameras };
}
