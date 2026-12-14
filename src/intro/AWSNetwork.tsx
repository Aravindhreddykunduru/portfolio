import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { ALL, FOV, GROUPS, T, smooth, tl, type Layout } from './config'
import { nodeState } from './motion'
import { lineFrag, lineVert } from './shaders'

type Seg = { a: number; b: number; kind: 'cloud' | 'chain' | 'ring' }

const packVert = `attribute float aA; uniform float uK; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=max(2.,.34*uK/(-mv.z)); vA=aA; } `
const packFrag = `varying float vA; void main(){ float d=length(gl_PointCoord-.5); float m=smoothstep(.5,0.,d); gl_FragColor=vec4(vec3(.7,.95,1.)*1.4, m*vA); }`

/** Connection lines (cloud → service, within groups, and the final interconnected ring) plus packets travelling along them. */
export default function AWSNetwork({ L }: { L: Layout }) {
  const { size, viewport } = useThree()
  const { segs, geo, packGeo, mat, packMat } = useMemo(() => {
    const segs: Seg[] = []
    ALL.forEach((s) => segs.push({ a: -1, b: s.i, kind: 'cloud' }))
    ALL.forEach((s, i) => {
      const n = ALL[i + 1]
      if (n && n.g === s.g) segs.push({ a: s.i, b: n.i, kind: 'chain' })
    })
    ALL.forEach((s, i) => segs.push({ a: s.i, b: (i + 1) % ALL.length, kind: 'ring' }))
    ALL.forEach((s, i) => segs.push({ a: s.i, b: (i + 4) % ALL.length, kind: 'ring' }))
    const n = segs.length * 2
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage))
    geo.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage))
    const col = new Float32Array(n * 3)
    const c = new THREE.Color()
    segs.forEach((sg, i) => {
      const gi = ALL[sg.b].g
      c.set(GROUPS[gi].colors[sg.kind === 'ring' ? 1 : 0])
      col.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6)
    })
    geo.setAttribute('aC', new THREE.BufferAttribute(col, 3))
    const packGeo = new THREE.BufferGeometry()
    packGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ALL.length * 3), 3).setUsage(THREE.DynamicDrawUsage))
    packGeo.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(ALL.length), 1).setUsage(THREE.DynamicDrawUsage))
    const mat = new THREE.ShaderMaterial({ vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    const packMat = new THREE.ShaderMaterial({ vertexShader: packVert, fragmentShader: packFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 1 } } })
    return { segs, geo, packGeo, mat, packMat }
  }, [])
  useEffect(() => () => { geo.dispose(); packGeo.dispose(); mat.dispose(); packMat.dispose() }, [geo, packGeo, mat, packMat])

  useFrame(() => {
    const t = tl.t
    const pos = geo.getAttribute('position') as THREE.BufferAttribute
    const al = geo.getAttribute('aA') as THREE.BufferAttribute
    const st = ALL.map((s) => nodeState(s, L, t))
    const gather = smooth(T.gather0 + 0.3, T.gather1 + 0.5, t)
    segs.forEach((sg, i) => {
      const b = st[sg.b]
      let ax = L.cloud.x, ay = L.cloud.y, aOp = 1
      if (sg.a >= 0) { ax = st[sg.a].x; ay = st[sg.a].y; aOp = st[sg.a].opacity }
      let bx = b.x, by = b.y
      let alpha = 0
      if (sg.kind === 'cloud') {
        const p = Math.min(1, b.travel * 1.05)
        bx = ax + (b.x - ax) * p
        by = ay + (b.y - ay) * p
        alpha = smooth(0, 0.2, b.orb + b.appear) * b.opacity * 0.55 * (1 - 0.6 * gather)
        if (b.opacity < 0.003) alpha = 0
      } else if (sg.kind === 'chain') {
        alpha = Math.min(aOp, b.opacity) * (1 - gather) * 0.5
      } else {
        alpha = Math.min(aOp, b.opacity) * gather * 0.5
      }
      pos.setXYZ(i * 2, ax, ay, -0.2)
      pos.setXYZ(i * 2 + 1, bx, by, -0.2)
      al.setX(i * 2, alpha * 0.6)
      al.setX(i * 2 + 1, alpha)
    })
    pos.needsUpdate = true
    al.needsUpdate = true
    const pp = packGeo.getAttribute('position') as THREE.BufferAttribute
    const pa = packGeo.getAttribute('aA') as THREE.BufferAttribute
    ALL.forEach((_, i) => {
      const b = st[i]
      const f = (t * 0.45 + i * 0.173) % 1
      pp.setXYZ(i, L.cloud.x + (b.x - L.cloud.x) * f, L.cloud.y + (b.y - L.cloud.y) * f, 0)
      pa.setX(i, b.travel > 0.99 ? b.opacity * 0.9 * (1 - gather * 0.7) : 0)
    })
    pp.needsUpdate = true
    pa.needsUpdate = true
    packMat.uniforms.uK.value = (size.height * viewport.dpr) / (2 * Math.tan((FOV * Math.PI) / 360))
  })
  return (
    <group>
      <lineSegments geometry={geo} material={mat} frustumCulled={false} />
      <points geometry={packGeo} material={packMat} frustumCulled={false} />
    </group>
  )
}
