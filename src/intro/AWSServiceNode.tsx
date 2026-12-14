import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { smooth, tl, type Flat, type Layout } from './config'
import { nodeState } from './motion'

const orbVert = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const orbFrag = `varying vec2 vUv; uniform vec3 uC; uniform float uA; void main(){ float d=length(vUv-.5)*2.; float m=pow(max(0.,1.-d),2.2); gl_FragColor=vec4(uC*(1.+m*1.5), m*uA); }`

/** One service: glowing node emerges from the cloud, flies to its slot, reveals its holographic panel. */
export default function AWSServiceNode({ s, L, map, color }: { s: Flat; L: Layout; map: THREE.Texture; color: string }) {
  const panel = useRef<THREE.Mesh>(null)
  const orb = useRef<THREE.Mesh>(null)
  const orbMat = useRef<THREE.ShaderMaterial>(null)
  useFrame(() => {
    const st = nodeState(s, L, tl.t)
    const p = panel.current
    if (p) {
      p.visible = st.opacity > 0.003
      p.position.set(st.x, st.y, st.z)
      p.scale.set(L.panelW * st.scale, L.panelH * st.scale, 1)
      const m = p.material as THREE.MeshBasicMaterial
      m.opacity = st.opacity
      const k = 1 + 0.35 * (1 - smooth(0.4, 1.2, st.appear * 1.2))
      m.color.setScalar(k * 1.08)
    }
    const o = orb.current
    if (o) {
      o.visible = st.orb > 0.003
      o.position.set(st.x, st.y, st.z + 0.2)
      const sc = 1.3 * L.s + 0.5
      o.scale.set(sc, sc, 1)
      if (orbMat.current) orbMat.current.uniforms.uA.value = st.orb
    }
  })
  return (
    <>
      <mesh ref={panel} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={map} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={orb} visible={false}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial ref={orbMat} vertexShader={orbVert} fragmentShader={orbFrag} transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={{ uC: { value: new THREE.Color(color) }, uA: { value: 0 } }} />
      </mesh>
    </>
  )
}
