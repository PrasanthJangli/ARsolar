"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls"

type PlanetInfo = {
  name: string
  size: number
  distance: number
  color: string
  texture: string
  orbitSpeed: number
  rotationSpeed: number
  diameter: string
  distanceText: string
  orbitalPeriod: string
  dayLength: string
  moons: string
  description: string
}

const PLANETS: PlanetInfo[] = [
  {
    name: "Mercury",
    size: 1.2,
    distance: 9,
    color: "#aaa49b",
    texture: "2k_mercury.jpg",
    orbitSpeed: 1.6,
    rotationSpeed: 0.8,
    diameter: "4,879 km",
    distanceText: "57.9 million km",
    orbitalPeriod: "88 Earth days",
    dayLength: "58.6 Earth days",
    moons: "0",
    description: "The smallest planet and the closest planet to the Sun. Its surface is covered with craters.",
  },
  {
    name: "Venus",
    size: 1.8,
    distance: 15,
    color: "#e8b879",
    texture: "2k_venus_surface.jpg",
    orbitSpeed: 1.15,
    rotationSpeed: -0.25,
    diameter: "12,104 km",
    distanceText: "108.2 million km",
    orbitalPeriod: "225 Earth days",
    dayLength: "243 Earth days",
    moons: "0",
    description: "Venus has a thick atmosphere and is the hottest planet in our Solar System.",
  },
  {
    name: "Earth",
    size: 2.1,
    distance: 22,
    color: "#1677ff",
    texture: "2k_earth_daymap.jpg",
    orbitSpeed: 0.9,
    rotationSpeed: 1.5,
    diameter: "12,742 km",
    distanceText: "149.6 million km",
    orbitalPeriod: "365.25 days",
    dayLength: "24 hours",
    moons: "1",
    description: "Our home planet. Earth has liquid water on its surface and supports known life.",
  },
  {
    name: "Mars",
    size: 1.6,
    distance: 29,
    color: "#d95735",
    texture: "2k_mars.jpg",
    orbitSpeed: 0.72,
    rotationSpeed: 1.3,
    diameter: "6,779 km",
    distanceText: "227.9 million km",
    orbitalPeriod: "687 Earth days",
    dayLength: "24.6 hours",
    moons: "2",
    description: "The Red Planet has a rocky surface, giant volcanoes and ancient valleys.",
  },
  {
    name: "Jupiter",
    size: 4.2,
    distance: 39,
    color: "#d6a77a",
    texture: "2k_jupiter.jpg",
    orbitSpeed: 0.48,
    rotationSpeed: 2,
    diameter: "139,820 km",
    distanceText: "778.6 million km",
    orbitalPeriod: "11.86 Earth years",
    dayLength: "9.9 hours",
    moons: "95 confirmed",
    description: "The largest planet. Jupiter is a gas giant famous for its Great Red Spot.",
  },
  {
    name: "Saturn",
    size: 3.6,
    distance: 51,
    color: "#e6cc91",
    texture: "2k_saturn.jpg",
    orbitSpeed: 0.36,
    rotationSpeed: 1.7,
    diameter: "116,460 km",
    distanceText: "1.43 billion km",
    orbitalPeriod: "29.45 Earth years",
    dayLength: "About 10.7 hours",
    moons: "274 confirmed",
    description: "A gas giant famous for its spectacular ring system made mostly of ice and rock.",
  },
  {
    name: "Uranus",
    size: 2.7,
    distance: 63,
    color: "#80dce5",
    texture: "2k_uranus.jpg",
    orbitSpeed: 0.26,
    rotationSpeed: 1.2,
    diameter: "50,724 km",
    distanceText: "2.87 billion km",
    orbitalPeriod: "84 Earth years",
    dayLength: "About 17.2 hours",
    moons: "28 known",
    description: "An ice giant that rotates on its side and has a cold blue-green atmosphere.",
  },
  {
    name: "Neptune",
    size: 2.7,
    distance: 75,
    color: "#3159e8",
    texture: "2k_neptune.jpg",
    orbitSpeed: 0.2,
    rotationSpeed: 1.1,
    diameter: "49,244 km",
    distanceText: "4.5 billion km",
    orbitalPeriod: "165 Earth years",
    dayLength: "About 16 hours",
    moons: "16 known",
    description: "The farthest planet from the Sun, known for its deep blue color and strong winds.",
  },
]

const TEXTURE_BASE =
  "https://raw.githubusercontent.com/JiayuanZhu/solar-system-viz/main/textures/"

// ATMOSPHERE SHADER
function addAtmosphere(
  planet: THREE.Mesh,
  radius: number,
  color: string,
  intensity = 2
) {
  const geometry = new THREE.SphereGeometry(radius * 1.12, 64, 64)

  const material = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: {
        value: new THREE.Color(color),
      },
      glowIntensity: {
        value: intensity,
      },
    },

    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;

      void main() {
        vNormal = normalize(normalMatrix * normal);

        vec4 viewPosition =
          modelViewMatrix * vec4(position, 1.0);

        vViewPosition = -viewPosition.xyz;

        gl_Position =
          projectionMatrix * viewPosition;
      }
    `,

    fragmentShader: `
      uniform vec3 glowColor;
      uniform float glowIntensity;

      varying vec3 vNormal;
      varying vec3 vViewPosition;

      void main() {
        float viewAngle = max(
          dot(
            normalize(vNormal),
            normalize(vViewPosition)
          ),
          0.0
        );

        float fresnel = pow(1.0 - viewAngle, 2.5);

        float alpha = fresnel * glowIntensity;

        gl_FragColor = vec4(glowColor, alpha);
      }
    `,

    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })

  const atmosphere = new THREE.Mesh(geometry, material)

  planet.add(atmosphere)
}

// 3D PLANET NAME LABEL
function createPlanetLabel(name: string) {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 128

  const context = canvas.getContext("2d")

  if (!context) return null

  // Background
  context.fillStyle = "rgba(3, 12, 30, 0.78)"
  context.beginPath()
  context.roundRect(12, 12, 488, 104, 22)
  context.fill()

  // Border
  context.strokeStyle = "rgba(100, 190, 255, 0.8)"
  context.lineWidth = 4
  context.stroke()

  // Planet name
  context.fillStyle = "#ffffff"
  context.font = "bold 48px Arial"
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.fillText(name.toUpperCase(), 256, 64)

  const texture = new THREE.CanvasTexture(canvas)
  texture.encoding = THREE.sRGBEncoding

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })

  const sprite = new THREE.Sprite(material)

  sprite.scale.set(7, 1.75, 1)
  sprite.renderOrder = 10

  return sprite
}

export default function SolarSystem() {
  const mountRef = useRef<HTMLDivElement>(null)

  const [selectedPlanet, setSelectedPlanet] =
    useState<PlanetInfo | null>(null)

  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)

  const selectedMeshRef =
    useRef<THREE.Mesh | null>(null)

  const planetMeshMap =
    useRef<Map<string, THREE.Mesh>>(new Map())

  const pausedRef = useRef(false)
  const speedRef = useRef(1)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    // SCENE
    const scene = new THREE.Scene()
    scene.background = new THREE.Color("#02030c")

    // CAMERA
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      600
    )

    camera.position.set(0, 85, 160)

    // RENDERER
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    })

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    )

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2)
    )

    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.35

    container.appendChild(renderer.domElement)

    // ORBIT CONTROLS
    const controls = new OrbitControls(
      camera,
      renderer.domElement
    )

    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.minDistance = 8
    controls.maxDistance = 230

    // TEXTURES
    const textureLoader = new THREE.TextureLoader()
    const loadedTextures: THREE.Texture[] = []

    const loadTexture = (
      file: string,
      callback: (texture: THREE.Texture) => void
    ) => {
      textureLoader.load(
        TEXTURE_BASE + file,
        (texture) => {
          texture.encoding = THREE.sRGBEncoding
          loadedTextures.push(texture)
          callback(texture)
        },
        undefined,
        () => {
          console.warn("Texture failed:", file)
        }
      )
    }

    // STARS
    const starGeometry = new THREE.BufferGeometry()
    const starPositions: number[] = []

    for (let i = 0; i < 9000; i++) {
      starPositions.push(
        (Math.random() - 0.5) * 500,
        (Math.random() - 0.5) * 500,
        (Math.random() - 0.5) * 500
      )
    }

    starGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        starPositions,
        3
      )
    )

    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: "#ffffff",
        size: 0.2,
        sizeAttenuation: true,
      })
    )

    scene.add(stars)

    // SUN
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: "#ffae00",
    })

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(6, 64, 64),
      sunMaterial
    )

    scene.add(sun)

    loadTexture("2k_sun.jpg", (texture) => {
      sunMaterial.map = texture
      sunMaterial.color.set("#ffffff")
      sunMaterial.needsUpdate = true
    })

    // SUN GLOW
    const sunGlow = new THREE.Mesh(
      new THREE.SphereGeometry(7.5, 64, 64),
      new THREE.MeshBasicMaterial({
        color: "#ff6500",
        transparent: true,
        opacity: 0.28,
        side: THREE.BackSide,
        depthWrite: false,
      })
    )

    sun.add(sunGlow)

    // LIGHTING
    const sunlight = new THREE.PointLight(
      "#ffffff",
      2500,
      280
    )

    scene.add(sunlight)

    scene.add(
      new THREE.AmbientLight("#ffffff", 0.65)
    )

    const planetGroups: THREE.Group[] = []
    const planetMeshes: THREE.Mesh[] = []

    // CREATE PLANETS
    PLANETS.forEach((data) => {
      // ORBIT PATH
      const orbit = new THREE.Mesh(
        new THREE.RingGeometry(
          data.distance - 0.045,
          data.distance + 0.045,
          200
        ),
        new THREE.MeshBasicMaterial({
          color: "#68718b",
          transparent: true,
          opacity: 0.4,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )

      orbit.rotation.x = -Math.PI / 2
      scene.add(orbit)

      // ORBIT GROUP
      const group = new THREE.Group()
      scene.add(group)

      // PLANET MATERIAL
      const material = new THREE.MeshStandardMaterial({
        color: data.color,
        roughness: 0.85,
        metalness: 0.02,
      })

      // PLANET
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(
          data.size,
          64,
          64
        ),
        material
      )

      planet.position.x = data.distance
      planet.userData.planetName = data.name

      group.add(planet)

      // PLANET TEXTURE
      loadTexture(data.texture, (texture) => {
        material.map = texture
        material.color.set("#ffffff")
        material.needsUpdate = true
      })

      // 3D NAME LABEL
      const label = createPlanetLabel(data.name)

      if (label) {
        label.position.set(
          0,
          data.size * 1.65,
          0
        )

        planet.add(label)
      }

      // EARTH CLOUDS
      if (data.name === "Earth") {
        const cloudMaterial =
          new THREE.MeshStandardMaterial({
            transparent: true,
            opacity: 0.35,
            depthWrite: false,
          })

        const clouds = new THREE.Mesh(
          new THREE.SphereGeometry(
            data.size * 1.018,
            64,
            64
          ),
          cloudMaterial
        )

        planet.add(clouds)

        loadTexture(
          "2k_earth_clouds.jpg",
          (texture) => {
            cloudMaterial.map = texture
            cloudMaterial.needsUpdate = true
          }
        )
      }

      // ENHANCED ATMOSPHERES
      const atmosphereSettings: Record<
        string,
        { color: string; intensity: number }
      > = {
        Venus: {
          color: "#ff9c45",
          intensity: 2.1,
        },
        Earth: {
          color: "#229dff",
          intensity: 2.8,
        },
        Mars: {
          color: "#ff7654",
          intensity: 0.8,
        },
        Jupiter: {
          color: "#f2bd8b",
          intensity: 1.1,
        },
        Saturn: {
          color: "#f5d99b",
          intensity: 1.1,
        },
        Uranus: {
          color: "#72eaff",
          intensity: 1.8,
        },
        Neptune: {
          color: "#287bff",
          intensity: 2.7,
        },
      }

      const atmosphereSetting =
        atmosphereSettings[data.name]

      if (atmosphereSetting) {
        addAtmosphere(
          planet,
          data.size,
          atmosphereSetting.color,
          atmosphereSetting.intensity
        )
      }

      // SATURN REALISTIC RINGS
      if (data.name === "Saturn") {
        const ringGeometry = new THREE.RingGeometry(
          data.size * 1.25,
          data.size * 2.15,
          192
        )

        const ringMaterial =
          new THREE.MeshStandardMaterial({
            color: "#e8d4a7",
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.95,
            roughness: 0.95,
            metalness: 0,
            depthWrite: false,
          })

        const ring = new THREE.Mesh(
          ringGeometry,
          ringMaterial
        )

        ring.rotation.x = -Math.PI / 2.25
        ring.rotation.z = 0.16

        planet.add(ring)

        loadTexture(
          "2k_saturn_ring_alpha.png",
          (texture) => {
            ringMaterial.alphaMap = texture
            ringMaterial.needsUpdate = true
          }
        )

        // Additional outer ring for visibility
        const outerRing = new THREE.Mesh(
          new THREE.RingGeometry(
            data.size * 2.15,
            data.size * 2.35,
            192
          ),
          new THREE.MeshBasicMaterial({
            color: "#c5a979",
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        )

        outerRing.rotation.copy(ring.rotation)
        planet.add(outerRing)
      }

      planetGroups.push(group)
      planetMeshes.push(planet)

      planetMeshMap.current.set(
        data.name,
        planet
      )
    })

    // RAYCASTING
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()

    const handleClick = (event: MouseEvent) => {
      const rect =
        renderer.domElement.getBoundingClientRect()

      mouse.x =
        ((event.clientX - rect.left) /
          rect.width) *
          2 -
        1

      mouse.y =
        -((event.clientY - rect.top) /
          rect.height) *
          2 +
        1

      raycaster.setFromCamera(mouse, camera)

      const intersects =
        raycaster.intersectObjects(
          planetMeshes,
          false
        )

      if (intersects.length > 0) {
        const clicked =
          intersects[0].object as THREE.Mesh

        const name =
          clicked.userData.planetName as string

        const info = PLANETS.find(
          (p) => p.name === name
        )

        if (info) {
          selectedMeshRef.current = clicked
          setSelectedPlanet(info)
        }
      }
    }

    // HOVER
    const handlePointerMove = (
      event: MouseEvent
    ) => {
      const rect =
        renderer.domElement.getBoundingClientRect()

      mouse.x =
        ((event.clientX - rect.left) /
          rect.width) *
          2 -
        1

      mouse.y =
        -((event.clientY - rect.top) /
          rect.height) *
          2 +
        1

      raycaster.setFromCamera(mouse, camera)

      const intersects =
        raycaster.intersectObjects(
          planetMeshes,
          false
        )

      renderer.domElement.style.cursor =
        intersects.length > 0
          ? "pointer"
          : "grab"
    }

    renderer.domElement.addEventListener(
      "click",
      handleClick
    )

    renderer.domElement.addEventListener(
      "pointermove",
      handlePointerMove
    )

    // ANIMATION
    const clock = new THREE.Clock()
    let animationId = 0

    const targetPosition = new THREE.Vector3()
    const targetDifference = new THREE.Vector3()

    function animate() {
      animationId = requestAnimationFrame(animate)

      const delta = Math.min(
        clock.getDelta(),
        0.05
      )

      const currentSpeed = speedRef.current

      if (!pausedRef.current) {
        sun.rotation.y +=
          delta * 0.2 * currentSpeed

        stars.rotation.y += delta * 0.004

        planetGroups.forEach((group, index) => {
          group.rotation.y +=
            PLANETS[index].orbitSpeed *
            delta *
            0.45 *
            currentSpeed
        })

        planetMeshes.forEach((planet, index) => {
          planet.rotation.y +=
            PLANETS[index].rotationSpeed *
            delta *
            currentSpeed
        })
      }

      // FOLLOW SELECTED PLANET
      if (selectedMeshRef.current) {
        selectedMeshRef.current.getWorldPosition(
          targetPosition
        )

        targetDifference.subVectors(
          targetPosition,
          controls.target
        )

        camera.position.addScaledVector(
          targetDifference,
          0.07
        )

        controls.target.lerp(
          targetPosition,
          0.07
        )
      }

      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    // RESPONSIVE
    const handleResize = () => {
      camera.aspect =
        container.clientWidth /
        container.clientHeight

      camera.updateProjectionMatrix()

      renderer.setSize(
        container.clientWidth,
        container.clientHeight
      )
    }

    window.addEventListener(
      "resize",
      handleResize
    )

    // CLEANUP
    return () => {
      cancelAnimationFrame(animationId)

      window.removeEventListener(
        "resize",
        handleResize
      )

      renderer.domElement.removeEventListener(
        "click",
        handleClick
      )

      renderer.domElement.removeEventListener(
        "pointermove",
        handlePointerMove
      )

      controls.dispose()

      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points
        ) {
          object.geometry.dispose()

          const material = object.material

          if (Array.isArray(material)) {
            material.forEach((mat) => {
              mat.dispose()
            })
          } else {
            material.dispose()
          }
        }

        if (object instanceof THREE.Sprite) {
          const material = object.material
          if (material.map) material.map.dispose()
          material.dispose()
        }
      })

      loadedTextures.forEach((texture) => {
        texture.dispose()
      })

      planetMeshMap.current.clear()
      selectedMeshRef.current = null

      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  // SELECT PLANET
  const selectPlanet = (name: string) => {
    const mesh = planetMeshMap.current.get(name)

    const info = PLANETS.find(
      (p) => p.name === name
    )

    if (mesh && info) {
      selectedMeshRef.current = mesh
      setSelectedPlanet(info)
    }
  }

  // RESET VIEW
  const resetView = () => {
    selectedMeshRef.current = null
    setSelectedPlanet(null)
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        overflow: "hidden",
        background: "#02030c",
        color: "white",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* THREE JS CANVAS */}
      <div
        ref={mountRef}
        style={{
          width: "100%",
          height: "100%",
          cursor: "grab",
        }}
      />

      {/* HEADING */}
      <div
        style={{
          position: "absolute",
          top: 25,
          left: 0,
          width: "100%",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(30px, 5vw, 65px)",
            fontWeight: 900,
            letterSpacing: "8px",
            color: "#ffffff",
            textShadow:
              "0 3px 0 #777, 0 6px 0 #444, 0 0 30px #168cff",
          }}
        >
          SOLAR SYSTEM
        </h1>

        <p
          style={{
            color: "#aab8d6",
            letterSpacing: "5px",
            fontSize: 12,
            marginTop: 10,
          }}
        >
          INTERACTIVE UNIVERSE EXPLORER
        </p>
      </div>

      {/* PLANET SELECTOR */}
      <div
        style={{
          position: "absolute",
          top: 145,
          left: 18,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: 12,
          border: "1px solid #ffffff25",
          borderRadius: 14,
          background: "#07101dcc",
          backdropFilter: "blur(12px)",
          maxHeight: "65vh",
          overflowY: "auto",
        }}
      >
        <p
          style={{
            margin: "0 0 5px",
            fontSize: 10,
            color: "#8fa6c9",
            letterSpacing: 2,
          }}
        >
          EXPLORE PLANETS
        </p>

        {PLANETS.map((planet) => (
          <button
            key={planet.name}
            onClick={() =>
              selectPlanet(planet.name)
            }
            style={{
              border: "1px solid",
              borderColor:
                selectedPlanet?.name === planet.name
                  ? "#45aaff"
                  : "#ffffff20",
              background:
                selectedPlanet?.name === planet.name
                  ? "#174b78"
                  : "#ffffff08",
              color: "#ffffff",
              borderRadius: 8,
              padding: "9px 12px",
              cursor: "pointer",
              textAlign: "left",
              fontSize: 12,
              minWidth: 110,
            }}
          >
            <span
              style={{
                color: planet.color,
                marginRight: 8,
              }}
            >
              ●
            </span>
            {planet.name}
          </button>
        ))}
      </div>

      {/* INFORMATION PANEL */}
      {selectedPlanet && (
        <div
          style={{
            position: "absolute",
            top: 145,
            right: 20,
            width: "min(310px, calc(100vw - 40px))",
            maxHeight: "65vh",
            overflowY: "auto",
            padding: 22,
            borderRadius: 18,
            border: "1px solid #5b9acb55",
            background: "rgba(5, 15, 32, 0.91)",
            backdropFilter: "blur(18px)",
            boxShadow: "0 10px 45px #0009",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                color: "#80c8ff",
                fontSize: 10,
                letterSpacing: 3,
              }}
            >
              PLANET INFORMATION
            </span>

            <button
              onClick={resetView}
              aria-label="Close information"
              style={{
                background: "transparent",
                color: "white",
                border: "none",
                fontSize: 23,
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>

          <h2
            style={{
              fontSize: 30,
              margin: "14px 0",
              color: selectedPlanet.color,
            }}
          >
            {selectedPlanet.name}
          </h2>

          <p
            style={{
              color: "#c4d0e2",
              fontSize: 13,
              lineHeight: 1.7,
            }}
          >
            {selectedPlanet.description}
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              marginTop: 18,
            }}
          >
            {[
              ["DIAMETER", selectedPlanet.diameter],
              ["FROM SUN", selectedPlanet.distanceText],
              ["ORBITAL PERIOD", selectedPlanet.orbitalPeriod],
              ["DAY LENGTH", selectedPlanet.dayLength],
              ["KNOWN MOONS", selectedPlanet.moons],
            ].map(([label, value]) => (
              <div
                key={label}
                style={{
                  padding: 11,
                  borderRadius: 9,
                  background: "#ffffff0c",
                  border: "1px solid #ffffff15",
                }}
              >
                <div
                  style={{
                    fontSize: 9,
                    color: "#8da8c8",
                    letterSpacing: 1,
                    marginBottom: 7,
                  }}
                >
                  {label}
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: "#ffffff",
                    fontWeight: 600,
                  }}
                >
                  {value}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={resetView}
            style={{
              marginTop: 18,
              width: "100%",
              padding: 12,
              borderRadius: 9,
              border: "1px solid #459ee9",
              background: "#123b61",
              color: "white",
              cursor: "pointer",
            }}
          >
            Reset View
          </button>
        </div>
      )}

      {/* ANIMATION CONTROLS */}
      <div
        style={{
          position: "absolute",
          bottom: 55,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: 12,
          borderRadius: 14,
          border: "1px solid #ffffff25",
          background: "#07101ddd",
          backdropFilter: "blur(12px)",
        }}
      >
        <button
          onClick={() => setPaused(!paused)}
          style={controlButton}
        >
          {paused ? "▶ Resume" : "Ⅱ Pause"}
        </button>

        <button
          onClick={() =>
            setSpeed(Math.max(0.25, speed / 2))
          }
          style={controlButton}
        >
          − Speed
        </button>

        <span
          style={{
            color: "#80c8ff",
            fontSize: 12,
            minWidth: 35,
            textAlign: "center",
          }}
        >
          {speed}x
        </span>

        <button
          onClick={() =>
            setSpeed(Math.min(4, speed * 2))
          }
          style={controlButton}
        >
          + Speed
        </button>

        <button
          onClick={() => {
            setSpeed(1)
            setPaused(false)
            resetView()
          }}
          style={controlButton}
        >
          Reset
        </button>
      </div>

      {/* INSTRUCTIONS */}
      <div
        style={{
          position: "absolute",
          bottom: 17,
          width: "100%",
          textAlign: "center",
          color: "#aab8d6",
          fontSize: 10,
          letterSpacing: 1.5,
          pointerEvents: "none",
        }}
      >
        CLICK PLANET TO EXPLORE • DRAG TO ROTATE • SCROLL TO ZOOM
      </div>
    </div>
  )
}

const controlButton: React.CSSProperties = {
  padding: "9px 12px",
  borderRadius: 8,
  border: "1px solid #ffffff30",
  background: "#15334f",
  color: "#ffffff",
  fontSize: 11,
  cursor: "pointer",
  whiteSpace: "nowrap",
}