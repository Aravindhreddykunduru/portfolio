import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FOV, T, mulberry, smooth, tl, type Layout } from './config'
import { cloudFrag, cloudVert, dustFrag, dustVert, energyFrag, energyVert } from './shaders'

const kOf = (size: { height: number }, dpr: number) => (size.height * dpr) / (2 * Math.tan((FOV * Math.PI) / 360))

/** Luminous AWS-inspired cloud, rotating rings, holographic platform, distant structures and particles. */
export default function AWSCloudScene({ L, mobile }: { L: Layout; mobile: boolean }) {
  const { size, viewport } = useThree()
  const dpr = viewport.dpr
  const rings = useRef<THREE.Group>(null)
  const ringMats = useRef<THREE.MeshBasicMaterial[]>([])
  const platform = useRef<THREE.Group>(null)
  const platMat = useRef<THREE.MeshBasicMaterial[]>([])
  const glow = useRef<THREE.Mesh>(null)
  const burst = useRef<THREE.Mesh>(null)

  const cloudGeo = useMemo(() => {
    const r = mulberry(11)
    const n = mobile ? 1500 : 3000
    const puffs = [[-2.5, -0.1, 1.5], [-1, 0.5, 2.05], [1, 0.35, 2.25], [2.7, -0.1, 1.4], [0, -0.35, 2.3]]
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n * 4)
    let i = 0
    while (i < n) {
      const p = puffs[(r() * puffs.length) | 0]
      const u = r(), v = r(), w = r()
      const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1), rad = Math.cbrt(w) * p[2]
      const x = p[0] + Math.sin(ph) * Math.cos(th) * rad
      const y = (p[1] + Math.cos(ph) * rad) * 0.78
      if (y < -1.05) continue
      pos.set([x, y, Math.sin(ph) * Math.sin(th) * rad * 0.8], i * 3)
      seed.set([r(), r(), r(), r()], i * 4)
      i++
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    return g
  }, [mobile])

  const dustGeo = useMemo(() => {
    const r = mulberry(5)
    const n = mobile ? 450 : 1100
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) {
      pos.set([(r() - 0.5) * 70, (r() - 0.5) * 40, -22 + r() * 30], i * 3)
      seed.set([r(), r(), r(), r()], i * 4)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    return g
  }, [mobile])

  // distant "energy lines": long thin grid strands at depth carrying slow pulses
  const energyGeo = useMemo(() => {
    const r = mulberry(21)
    const lines = mobile ? 12 : 26
    const seg = 40
    const pos: number[] = [], u: number[] = [], ph: number[] = []
    for (let l = 0; l < lines; l++) {
      const horizontal = r() > 0.5
      const z = -26 + r() * 10
      const off = (r() - 0.5) * 50
      const phase = r()
      for (let k = 0; k < seg; k++) {
        for (const kk of [k, k + 1]) {
          const a = (kk / seg - 0.5) * 90
          pos.push(horizontal ? a : off, horizontal ? off : a, z)
          u.push(kk / seg)
          ph.push(phase)
        }
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 1))
    g.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1))
    return g
  }, [mobile])

  const cm = useMemo(() => new THREE.ShaderMaterial({ vertexShader: cloudVert, fragmentShader: cloudFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uAct: { value: 0 }, uK: { value: 1 }, uSize: { value: 0.5 }, uFade: { value: 1 } } }), [])
  const dm = useMemo(() => new THREE.ShaderMaterial({ vertexShader: dustVert, fragmentShader: dustFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uK: { value: 1 }, uSize: { value: 0.1 }, uFade: { value: 0 } } }), [])
  const em = useMemo(() => new THREE.ShaderMaterial({ vertexShader: energyVert, fragmentShader: energyFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uFade: { value: 0 } } }), [])
  useEffect(() => () => { cloudGeo.dispose(); dustGeo.dispose(); energyGeo.dispose(); cm.dispose(); dm.dispose(); em.dispose() }, [cloudGeo, dustGeo, energyGeo, cm, dm, em])

  useFrame(() => {
    const t = tl.t
    const k = kOf(size, dpr)
    const s = L.s
    cm.uniforms.uTime.value = t
    cm.uniforms.uK.value = k
    cm.uniforms.uSize.value = (L.portrait ? 0.24 : 0.3) * s
    cm.uniforms.uAct.value = smooth(T.actStart, T.actEnd + 0.6, t)
    cm.uniforms.uFade.value = (0.35 + 0.65 * smooth(T.cloudIn - 0.4, T.cloudIn + 0.8, t)) * (1 - 0.55 * smooth(T.gather0, T.gather1, t)) * (1 - smooth(T.dissolve0, T.morph0 + 0.8, t))
    dm.uniforms.uTime.value = t
    dm.uniforms.uK.value = k
    dm.uniforms.uSize.value = 0.11
    dm.uniforms.uFade.value = smooth(0, 0.9, t) * (1 - 0.5 * smooth(T.morph0, T.morph1, t)) * (1 - smooth(T.hand0, T.hand1, t))
    em.uniforms.uTime.value = t
    em.uniforms.uFade.value = smooth(0.1, 1.4, t) * (1 - smooth(T.hand0, T.hand1, t))
    const act = smooth(T.actStart + 0.2, T.actEnd, t)
    const late = 1 - smooth(T.gather1, T.morph0 + 0.8, t)
    if (rings.current) {
      rings.current.rotation.z = t * 0.12
      rings.current.children.forEach((c, i) => {
        c.rotation.z = t * (0.25 + i * 0.12) * (i % 2 ? -1 : 1)
      })
    }
    ringMats.current.forEach((m, i) => {
      if (m) m.opacity = act * late * (0.55 - i * 0.1) * (1 - 0.5 * smooth(T.groupStart[0], T.groupStart[2], t))
    })
    platMat.current.forEach((m, i) => {
      if (m) m.opacity = smooth(0.1, 1.2, t) * (i === 3 ? 0.2 : 0.7 - i * 0.12) * (1 - smooth(T.gather0, T.morph0 + 0.6, t))
    })
    if (glow.current) {
      const m = glow.current.material as THREE.ShaderMaterial
      m.uniforms.uO.value = act * 0.8 * late * (0.85 + 0.15 * Math.sin(t * 1.6))
    }
    if (platform.current) platform.current.rotation.z = t * 0.05
    // activation shockwave: a fast expanding ring as the cloud ignites
    if (burst.current) {
      const p = smooth(T.actStart, T.actStart + 1.1, t)
      burst.current.scale.setScalar(0.3 + p * 16)
      ;(burst.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.9 * smooth(T.actStart - 0.05, T.actStart + 0.1, t)
    }
  })

  const cs = L.s * (L.portrait ? 0.85 : 1)
  return (
    <group>
      <points geometry={dustGeo} frustumCulled={false}>
        <primitive object={dm} attach="material" />
      </points>
      <lineSegments geometry={energyGeo} frustumCulled={false}>
        <primitive object={em} attach="material" />
      </lineSegments>

      {/* central glowing platform (tilted holographic disc) */}
      <group position={[L.cloud.x, L.cloud.y - 4.2 * cs, -1.5]} rotation={[-1.2, 0, 0]} scale={cs}>
        <group ref={platform}>
          {[5.6, 4.2, 2.8].map((r, i) => (
            <mesh key={r}>
              <ringGeometry args={[r, r + 0.07 + i * 0.01, 96]} />
              <meshBasicMaterial ref={(m) => { if (m) platMat.current[i] = m }} color={i === 1 ? '#4f8cff' : '#38d9ff'} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
          ))}
          <mesh>
            <circleGeometry args={[5.5, 64]} />
            <meshBasicMaterial ref={(m) => { if (m) platMat.current[3] = m }} color="#0b2a66" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      </group>

      <group position={[L.cloud.x, L.cloud.y, -0.6]} scale={cs}>
        <points geometry={cloudGeo} frustumCulled={false}>
          <primitive object={cm} attach="material" />
        </points>
        <mesh ref={burst} position={[0, 0, -0.3]}>
          <ringGeometry args={[0.92, 1, 96]} />
          <meshBasicMaterial color="#7fe7ff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh ref={glow} position={[0, 0, -0.5]}>
          <planeGeometry args={[13, 13]} />
          <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={{ uO: { value: 0 } }} vertexShader={'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'} fragmentShader={'varying vec2 vUv; uniform float uO; void main(){ float d=length(vUv-.5)*2.; float m=pow(max(0.,1.-d),2.6); gl_FragColor=vec4(vec3(.16,.46,1.)*m*1.2, m*uO); }'} />
        </mesh>
        <group ref={rings}>
          {[4.6, 5.5, 6.5].map((r, i) => (
            <group key={r} rotation={[1.0 + i * 0.28, i * 0.5 - 0.4, 0]}>
              <mesh>
                <ringGeometry args={[r, r + 0.05, 128]} />
                <meshBasicMaterial ref={(m) => { if (m) ringMats.current[i] = m }} color={i === 1 ? '#ff9a3d' : '#38d9ff'} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}
