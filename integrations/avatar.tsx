import React, { Suspense, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { AnimationMixer, LoopOnce } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { media } from '../app/catalog';
const manifest = SB_TAKES;
function Performance({
  take,
  video,
  id
}) {
  const {
    scene,
    animations
  } = useLoader(GLTFLoader, (process.env.NEXT_PUBLIC_BASE_PATH || '') + take.path);
  const {
    camera,
    gl
  } = useThree();
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  useEffect(() => {
    const control = new OrbitControls(camera, gl.domElement);
    control.target.set(0, 1.35, 0);
    control.minDistance = .6;
    control.maxDistance = 5;
    control.update();
    const anim = animations.find(a => a.name === take.action);
    if (!anim || Math.abs(anim.duration - media[id].seconds) > .1) throw Error('Mismatched capture');
    const action = mixer.clipAction(anim);
    action.setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    return () => {
      control.dispose();
      mixer.stopAllAction();
      mixer.uncacheRoot(scene);
    };
  }, [camera, gl, take, animations, mixer, scene, id]);
  useFrame(() => mixer.setTime(Math.min(video.currentTime, media[id].seconds - .05)));
  return <primitive object={scene} />;
}
class Boundary extends React.Component {
  state = {
    failed: false
  };
  static getDerivedStateFromError() {
    return {
      failed: true
    };
  }
  render() {
    return this.state.failed ? <p role="alert">Capture unavailable. Switch back to video.</p> : this.props.children;
  }
}
window.sbAvatar = {
  ids: Object.keys(manifest).map(Number),
  mount(el, id, video) {
    const root = createRoot(el);
    root.render(<Boundary><Canvas camera={{
        position: [0, 1.35, 2.05],
        fov: 36
      }}><ambientLight intensity={1.4} /><directionalLight position={[2, 3, 4]} intensity={2} /><Suspense fallback={null}><Performance id={id} take={manifest[id]} video={video} /></Suspense></Canvas></Boundary>);
    return () => queueMicrotask(() => root.unmount());
  }
};
