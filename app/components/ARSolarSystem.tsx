
"use client"

import { useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import * as THREE from "three"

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
    description:
      "The smallest planet and the closest planet to the Sun. Its surface is covered with craters.",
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
    description:
      "Venus has a thick atmosphere and is the hottest planet in our Solar System.",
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
    description:
      "Our home planet. Earth has liquid water on its surface and supports known life.",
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
    description:
      "The Red Planet has a rocky surface, giant volcanoes and ancient valleys.",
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
    description:
      "The largest planet. Jupiter is a gas giant famous for its Great Red Spot.",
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
    description:
      "A gas giant famous for its spectacular ring system made mostly of ice and rock.",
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
    description:
      "An ice giant that rotates on its side and has a cold blue-green atmosphere.",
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
    description:
      "The farthest planet from the Sun, known for its deep blue color and strong winds.",
  },
]

const TEXTURE_BASE =
  "https://raw.githubusercontent.com/JiayuanZhu/solar-system-viz/main/textures/"

const SOLAR_SYSTEM_SCALE = 0.030

function setTextureColorSpace(texture: THREE.Texture) {
  const modernColorSpace = (THREE as any).SRGBColorSpace

  if (modernColorSpace) {
    ;(texture as any).colorSpace = modernColorSpace
  }
}

function createPlanetLabel(name: string) {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 128

  const context = canvas.getContext("2d")

  if (!context) return null

  context.fillStyle = "rgba(3, 12, 30, 0.85)"
  context.beginPath()
  context.roundRect(12, 12, 488, 104, 22)
  context.fill()

  context.strokeStyle = "rgba(100, 190, 255, 0.8)"
  context.lineWidth = 4
  context.stroke()

  context.fillStyle = "#ffffff"
  context.font = "bold 48px Arial"
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.fillText(name.toUpperCase(), 256, 64)

  const texture = new THREE.CanvasTexture(canvas)
  setTextureColorSpace(texture)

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

export default function ARSolarSystem() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mindarRef = useRef<any>(null)
  const disposableRef = useRef<any[]>([])
  const planetMapRef = useRef<Map<string, THREE.Mesh>>(new Map())

  const pausedRef = useRef(false)
  const speedRef = useRef(1)
  const targetFoundRef = useRef(false)

  const [started, setStarted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [status, setStatus] = useState("Ready to start AR")

  const [selectedPlanet, setSelectedPlanet] =
    useState<PlanetInfo | null>(null)

  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  const disposeObjects = () => {
    disposableRef.current.forEach((item) => {
      item?.dispose?.()
    })

    disposableRef.current = []
    planetMapRef.current.clear()
  }

  // START AR
  const startAR = async () => {
    if (!containerRef.current || mindarRef.current || loading) {
      return
    }

    let mindar: any = null
    const resources: any[] = []

    try {
      setLoading(true)
      setError("")
      setSelectedPlanet(null)
      setPaused(false)
      setSpeed(1)

      pausedRef.current = false
      speedRef.current = 1
      targetFoundRef.current = false

      setStatus("Loading AR engine...")

      if (!window.isSecureContext) {
        throw new Error("Please use localhost or HTTPS.")
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera is not supported in this browser.")
      }

      const targetResponse = await fetch(
        "/targets/targets.mind",
        {
          method: "HEAD",
          cache: "no-store",
        }
      )

      if (!targetResponse.ok) {
        throw new Error(
          "targets.mind not found inside public/targets/"
        )
      }

      // Dynamically load MindAR in browser
      const { MindARThree } = await import(
        "mind-ar/dist/mindar-image-three.prod.js"
      )

      setStatus("Preparing Solar System...")

      mindar = new MindARThree({
        container: containerRef.current,
        imageTargetSrc: "/targets/targets.mind",
      })

      mindarRef.current = mindar

      const { renderer, scene, camera } = mindar

      // IMPORTANT: Transparent Three.js scene
      scene.background = null

      renderer.setClearColor(0x000000, 0)
      renderer.setClearAlpha(0)

      renderer.domElement.style.position = "absolute"
      renderer.domElement.style.top = "0"
      renderer.domElement.style.left = "0"
      renderer.domElement.style.width = "100%"
      renderer.domElement.style.height = "100%"
      renderer.domElement.style.zIndex = "2"
      renderer.domElement.style.background = "transparent"

      // IMAGE TARGET ANCHOR
      const anchor = mindar.addAnchor(0)

      const solarGroup = new THREE.Group()

      anchor.group.add(solarGroup)

      solarGroup.scale.setScalar(SOLAR_SYSTEM_SCALE)
      solarGroup.position.set(0, 0, 0)
      solarGroup.rotation.set(0, 0, 0)

      // Hide until target is detected
      solarGroup.visible = false

      anchor.onTargetFound = () => {
        solarGroup.visible = true
        targetFoundRef.current = true

        setStatus(
          "Target detected! Solar System is visible."
        )
      }

      anchor.onTargetLost = () => {
        solarGroup.visible = false
        targetFoundRef.current = false

        setSelectedPlanet(null)

        setStatus(
          "Target lost. Show the target image again."
        )
      }

      // LIGHTS
      const ambient = new THREE.AmbientLight("#ffffff", 1.3)
      scene.add(ambient)
      resources.push(ambient)

      const sunlight = new THREE.PointLight("#ffffff", 2.5)
      sunlight.position.set(0, 0, 0.15)
      scene.add(sunlight)
      resources.push(sunlight)

      // STARS
      const starPositions: number[] = []

      for (let i = 0; i < 1600; i++) {
        starPositions.push(
          (Math.random() - 0.5) * 180,
          (Math.random() - 0.5) * 150,
          -20
        )
      }

      const starGeometry = new THREE.BufferGeometry()

      starGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          starPositions,
          3
        )
      )

      const starMaterial = new THREE.PointsMaterial({
        color: "#ffffff",
        size: 0.5,
        sizeAttenuation: true,
      })

      const stars = new THREE.Points(
        starGeometry,
        starMaterial
      )

      solarGroup.add(stars)

      resources.push(starGeometry, starMaterial)

      // SUN
      const sunMaterial = new THREE.MeshBasicMaterial({
        color: "#ffae00",
      })

      const sunGeometry = new THREE.SphereGeometry(
        6,
        48,
        48
      )

      const sun = new THREE.Mesh(
        sunGeometry,
        sunMaterial
      )

      solarGroup.add(sun)

      resources.push(sunGeometry, sunMaterial)

      const loader = new THREE.TextureLoader()

      loader.load(
        TEXTURE_BASE + "2k_sun.jpg",
        (texture) => {
          if (!mindarRef.current) {
            texture.dispose()
            return
          }

          setTextureColorSpace(texture)

          sunMaterial.map = texture
          sunMaterial.color.set("#ffffff")
          sunMaterial.needsUpdate = true

          resources.push(texture)
        },
        undefined,
        () => console.warn("Sun texture could not load")
      )

      // SUN GLOW
      const sunGlowGeometry = new THREE.SphereGeometry(
        7.5,
        40,
        40
      )

      const sunGlowMaterial = new THREE.MeshBasicMaterial({
        color: "#ff6500",
        transparent: true,
        opacity: 0.28,
        side: THREE.BackSide,
        depthWrite: false,
      })

      const sunGlow = new THREE.Mesh(
        sunGlowGeometry,
        sunGlowMaterial
      )

      sun.add(sunGlow)

      resources.push(sunGlowGeometry, sunGlowMaterial)

      // ATMOSPHERE SETTINGS
      const atmosphereSettings: Record<
        string,
        { color: string; intensity: number }
      > = {
        Venus: { color: "#ff9c45", intensity: 2.1 },
        Earth: { color: "#229dff", intensity: 2.8 },
        Mars: { color: "#ff7654", intensity: 0.8 },
        Jupiter: { color: "#f2bd8b", intensity: 1.1 },
        Saturn: { color: "#f5d99b", intensity: 1.1 },
        Uranus: { color: "#72eaff", intensity: 1.8 },
        Neptune: { color: "#287bff", intensity: 2.7 },
      }

      const planetGroups: THREE.Group[] = []
      const planetMeshes: THREE.Mesh[] = []

      // CREATE 8 PLANETS
      PLANETS.forEach((data) => {
        // ORBIT PATH
        const orbitGeometry = new THREE.RingGeometry(
          data.distance - 0.045,
          data.distance + 0.045,
          160
        )

        const orbitMaterial = new THREE.MeshBasicMaterial({
          color: "#aabbd8",
          transparent: true,
          opacity: 0.48,
          side: THREE.DoubleSide,
          depthWrite: false,
        })

        const orbit = new THREE.Mesh(
          orbitGeometry,
          orbitMaterial
        )

        solarGroup.add(orbit)

        resources.push(orbitGeometry, orbitMaterial)

        // ORBIT PIVOT
        const group = new THREE.Group()

        solarGroup.add(group)
        planetGroups.push(group)

        // PLANET MATERIAL
        const material = new THREE.MeshStandardMaterial({
          color: data.color,
          roughness: 0.85,
          metalness: 0.02,
        })

        const geometry = new THREE.SphereGeometry(
          data.size,
          48,
          48
        )

        const planet = new THREE.Mesh(
          geometry,
          material
        )

        planet.position.x = data.distance
        planet.userData.planetName = data.name

        group.add(planet)

        planetMeshes.push(planet)
        planetMapRef.current.set(data.name, planet)

        resources.push(geometry, material)

        // PLANET TEXTURE
        loader.load(
          TEXTURE_BASE + data.texture,
          (texture) => {
            if (!mindarRef.current) {
              texture.dispose()
              return
            }

            setTextureColorSpace(texture)

            material.map = texture
            material.color.set("#ffffff")
            material.needsUpdate = true

            resources.push(texture)
          },
          undefined,
          () => console.warn(
            "Texture failed:",
            data.texture
          )
        )

        // PLANET LABEL
        const label = createPlanetLabel(data.name)

        if (label) {
          label.position.set(
            0,
            data.size * 1.65,
            0
          )

          planet.add(label)

          if (label.material.map) {
            resources.push(label.material.map)
          }

          resources.push(label.material)
        }

        // EARTH CLOUDS
        if (data.name === "Earth") {
          const cloudMaterial =
            new THREE.MeshStandardMaterial({
              transparent: true,
              opacity: 0.35,
              depthWrite: false,
            })

          const cloudGeometry = new THREE.SphereGeometry(
            data.size * 1.018,
            48,
            48
          )

          const clouds = new THREE.Mesh(
            cloudGeometry,
            cloudMaterial
          )

          planet.add(clouds)

          resources.push(
            cloudGeometry,
            cloudMaterial
          )

          loader.load(
            TEXTURE_BASE + "2k_earth_clouds.jpg",
            (texture) => {
              if (!mindarRef.current) {
                texture.dispose()
                return
              }

              setTextureColorSpace(texture)

              cloudMaterial.map = texture
              cloudMaterial.needsUpdate = true

              resources.push(texture)
            },
            undefined,
            () => console.warn(
              "Earth cloud texture failed"
            )
          )
        }

        // ATMOSPHERE
        const atmosphere = atmosphereSettings[data.name]

        if (atmosphere) {
          const atmosphereGeometry =
            new THREE.SphereGeometry(
              data.size * 1.12,
              40,
              40
            )

          const atmosphereMaterial =
            new THREE.ShaderMaterial({
              uniforms: {
                glowColor: {
                  value: new THREE.Color(
                    atmosphere.color
                  ),
                },
                glowIntensity: {
                  value: atmosphere.intensity,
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

                  float fresnel = pow(
                    1.0 - viewAngle,
                    2.5
                  );

                  gl_FragColor = vec4(
                    glowColor,
                    fresnel * glowIntensity
                  );
                }
              `,
              side: THREE.BackSide,
              blending: THREE.AdditiveBlending,
              transparent: true,
              depthWrite: false,
            })

          const atmosphereMesh = new THREE.Mesh(
            atmosphereGeometry,
            atmosphereMaterial
          )

          planet.add(atmosphereMesh)

          resources.push(
            atmosphereGeometry,
            atmosphereMaterial
          )
        }

        // SATURN RINGS
        if (data.name === "Saturn") {
          const ringGeometry = new THREE.RingGeometry(
            data.size * 1.25,
            data.size * 2.15,
            128
          )

          const ringMaterial =
            new THREE.MeshStandardMaterial({
              color: "#e8d4a7",
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.95,
              roughness: 0.95,
              depthWrite: false,
            })

          const ring = new THREE.Mesh(
            ringGeometry,
            ringMaterial
          )

          ring.rotation.y = -Math.PI / 3
          ring.rotation.x = 0.15

          planet.add(ring)

          resources.push(
            ringGeometry,
            ringMaterial
          )

          const outerGeometry = new THREE.RingGeometry(
            data.size * 2.15,
            data.size * 2.35,
            128
          )

          const outerMaterial = new THREE.MeshBasicMaterial({
            color: "#c5a979",
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
            depthWrite: false,
          })

          const outerRing = new THREE.Mesh(
            outerGeometry,
            outerMaterial
          )

          outerRing.rotation.copy(ring.rotation)

          planet.add(outerRing)

          resources.push(
            outerGeometry,
            outerMaterial
          )

          loader.load(
            TEXTURE_BASE + "2k_saturn_ring_alpha.png",
            (texture) => {
              if (!mindarRef.current) {
                texture.dispose()
                return
              }

              ringMaterial.alphaMap = texture
              ringMaterial.needsUpdate = true

              resources.push(texture)
            },
            undefined,
            () => console.warn(
              "Saturn ring texture failed"
            )
          )
        }
      })

      // START CAMERA AND AR TRACKING
      setStatus("Starting camera and AR tracking...")

      await mindar.start()

      // IMPORTANT: APPLY CAMERA VIDEO STYLING
      // MindAR creates the video element during start()
      const video =
        containerRef.current?.querySelector("video")

      if (video) {
        video.setAttribute("playsinline", "true")
        video.muted = true

        Object.assign(video.style, {
          position: "absolute",
          top: "0",
          left: "0",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: "1",
          display: "block",
        })
      } else {
        console.warn(
          "MindAR camera video element not found."
        )
      }

      // ENSURE TRANSPARENT CANVAS IS ABOVE VIDEO
      Object.assign(renderer.domElement.style, {
        position: "absolute",
        top: "0",
        left: "0",
        width: "100%",
        height: "100%",
        background: "transparent",
        zIndex: "2",
      })

      // PLANET CLICK / SELECTION
      const raycaster = new THREE.Raycaster()
      const pointer = new THREE.Vector2()

      const handleCanvasClick = (
        event: PointerEvent
      ) => {
        if (!targetFoundRef.current) return

        const rect =
          renderer.domElement.getBoundingClientRect()

        pointer.x =
          ((event.clientX - rect.left) /
            rect.width) * 2 - 1

        pointer.y =
          -((event.clientY - rect.top) /
            rect.height) * 2 + 1

        raycaster.setFromCamera(pointer, camera)

        const hits = raycaster.intersectObjects(
          planetMeshes,
          false
        )

        if (hits.length > 0) {
          const name =
            hits[0].object.userData.planetName

          const info = PLANETS.find(
            (planet) => planet.name === name
          )

          if (info) {
            setSelectedPlanet(info)
          }
        }
      }

      renderer.domElement.addEventListener(
        "pointerdown",
        handleCanvasClick
      )

      // ANIMATION
      renderer.setAnimationLoop(() => {
        if (!pausedRef.current) {
          const currentSpeed = speedRef.current

          sun.rotation.y += 0.002 * currentSpeed

          stars.rotation.z +=
            0.00015 * currentSpeed

          planetGroups.forEach((group, index) => {
            group.rotation.z +=
              PLANETS[index].orbitSpeed *
              0.0007 *
              currentSpeed
          })

          planetMeshes.forEach((planet, index) => {
            planet.rotation.y +=
              PLANETS[index].rotationSpeed *
              0.002 *
              currentSpeed
          })
        }

        renderer.render(scene, camera)
      })

      resources.push({
        dispose: () => {
          renderer.domElement.removeEventListener(
            "pointerdown",
            handleCanvasClick
          )
        },
      })

      disposableRef.current = resources

      setStarted(true)

      setStatus(
        "Camera active. Show your target image to the camera."
      )
    } catch (err: unknown) {
      console.error("AR ERROR:", err)

      setError(
        err instanceof Error
          ? `${err.name}: ${err.message}`
          : String(err)
      )

      setStatus("AR could not start")

      if (mindar) {
        try {
          mindar.renderer?.setAnimationLoop(null)
          await mindar.stop()
        } catch (cleanupError) {
          console.error(
            "AR cleanup error:",
            cleanupError
          )
        }
      }

      resources.forEach((item) => {
        item?.dispose?.()
      })

      mindarRef.current = null
      planetMapRef.current.clear()
      targetFoundRef.current = false

      setStarted(false)
    } finally {
      setLoading(false)
    }
  }

  // STOP AR
  const stopAR = async () => {
    const mindar = mindarRef.current

    targetFoundRef.current = false

    if (mindar) {
      try {
        mindar.renderer?.setAnimationLoop(null)
        await mindar.stop()
      } catch (err) {
        console.error("Stop AR error:", err)
      }
    }

    mindarRef.current = null

    disposeObjects()

    setStarted(false)
    setSelectedPlanet(null)
    setError("")
    setStatus("AR stopped")
  }

  // CLEANUP
  useEffect(() => {
    return () => {
      const mindar = mindarRef.current

      if (mindar) {
        mindar.renderer?.setAnimationLoop(null)

        mindar.stop().catch((err: unknown) => {
          console.error("AR cleanup:", err)
        })
      }

      disposeObjects()

      mindarRef.current = null
      targetFoundRef.current = false
    }
  }, [])

  const selectPlanet = (name: string) => {
    if (!targetFoundRef.current) return

    const info = PLANETS.find(
      (planet) => planet.name === name
    )

    if (info) {
      setSelectedPlanet(info)
    }
  }

  const resetControls = () => {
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
      {/* CAMERA AND TRANSPARENT 3D CANVAS */}
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: "transparent",
          zIndex: 1,
        }}
      />

      {/* HEADING */}
      <div
        style={{
          position: "absolute",
          top: 18,
          left: 0,
          width: "100%",
          textAlign: "center",
          zIndex: 5,
          pointerEvents: "none",
          textShadow: "0 0 18px #168cff",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(24px, 5vw, 42px)",
            letterSpacing: 4,
          }}
        >
          SOLAR SYSTEM AR
        </h1>

        <p
          style={{
            color: "#b8d8ff",
            fontSize: 12,
          }}
        >
          Explore the universe in augmented reality
        </p>
      </div>

      {/* START / STOP */}
      <div
        style={{
          position: "absolute",
          top: 105,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 20,
        }}
      >
        {!started ? (
          <button
            onClick={startAR}
            disabled={loading}
            style={buttonStyle("#087cff")}
          >
            {loading
              ? "Starting AR..."
              : "Start AR Camera"}
          </button>
        ) : (
          <button
            onClick={stopAR}
            style={buttonStyle("#dc2626")}
          >
            Stop AR
          </button>
        )}
      </div>

      {/* PLANET SELECTOR */}
      {started && (
        <div
          style={{
            position: "absolute",
            top: 165,
            left: 12,
            zIndex: 15,
            display: "flex",
            flexDirection: "column",
            gap: 5,
            padding: 9,
            borderRadius: 12,
            border: "1px solid #ffffff35",
            background: "rgba(3, 12, 30, 0.85)",
            maxHeight: "55vh",
            overflowY: "auto",
          }}
        >
          <span
            style={{
              fontSize: 9,
              color: "#8fcaff",
              letterSpacing: 1,
            }}
          >
            PLANETS
          </span>

          {PLANETS.map((planet) => (
            <button
              key={planet.name}
              onClick={() => selectPlanet(planet.name)}
              style={{
                padding: "7px 9px",
                minWidth: 90,
                textAlign: "left",
                borderRadius: 7,
                border: "1px solid #ffffff25",
                background:
                  selectedPlanet?.name === planet.name
                    ? "#174b78"
                    : "#ffffff10",
                color: "white",
                fontSize: 11,
                cursor: "pointer",
              }}
            >
              <span style={{ color: planet.color }}>
                ●{" "}
              </span>
              {planet.name}
            </button>
          ))}
        </div>
      )}

      {/* PLANET INFORMATION */}
      {selectedPlanet && started && (
        <div
          style={{
            position: "absolute",
            top: 165,
            right: 12,
            zIndex: 15,
            width: "min(290px, calc(100vw - 135px))",
            maxHeight: "55vh",
            overflowY: "auto",
            padding: 14,
            borderRadius: 14,
            border: "1px solid #5b9acb88",
            background: "rgba(5, 15, 32, 0.94)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                color: "#80c8ff",
                fontSize: 10,
              }}
            >
              PLANET INFORMATION
            </span>

            <button
              onClick={resetControls}
              style={{
                background: "transparent",
                color: "white",
                border: 0,
                fontSize: 22,
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>

          <h2
            style={{
              color: selectedPlanet.color,
              fontSize: 24,
              margin: "10px 0",
            }}
          >
            {selectedPlanet.name}
          </h2>

          <p
            style={{
              color: "#c4d0e2",
              fontSize: 12,
              lineHeight: 1.6,
            }}
          >
            {selectedPlanet.description}
          </p>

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
                padding: "7px 0",
                borderBottom: "1px solid #ffffff18",
              }}
            >
              <div
                style={{
                  color: "#8da8c8",
                  fontSize: 9,
                }}
              >
                {label}
              </div>

              <div
                style={{
                  color: "white",
                  fontSize: 12,
                }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ANIMATION CONTROLS */}
      {started && (
        <div
          style={{
            position: "absolute",
            bottom: 75,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: 9,
            borderRadius: 12,
            border: "1px solid #ffffff30",
            background: "rgba(3, 12, 30, 0.9)",
          }}
        >
          <button
            onClick={() => setPaused(!paused)}
            style={smallButtonStyle}
          >
            {paused ? "▶ Resume" : "Ⅱ Pause"}
          </button>

          <button
            onClick={() =>
              setSpeed(Math.max(0.25, speed / 2))
            }
            style={smallButtonStyle}
          >
            −
          </button>

          <span
            style={{
              color: "#80c8ff",
              fontSize: 11,
              minWidth: 30,
              textAlign: "center",
            }}
          >
            {speed}x
          </span>

          <button
            onClick={() =>
              setSpeed(Math.min(4, speed * 2))
            }
            style={smallButtonStyle}
          >
            +
          </button>

          <button
            onClick={() => {
              setPaused(false)
              setSpeed(1)
              resetControls()
            }}
            style={smallButtonStyle}
          >
            Reset
          </button>
        </div>
      )}

      {/* STATUS */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          width: "85%",
          maxWidth: 500,
          padding: 12,
          borderRadius: 10,
          background: "rgba(0,0,0,0.82)",
          border: "1px solid #ffffff30",
          color: "white",
          textAlign: "center",
          fontSize: 12,
          zIndex: 20,
        }}
      >
        {status}
      </div>

      {/* ERROR */}
      {error && (
        <div
          style={{
            position: "absolute",
            top: 155,
            left: "50%",
            transform: "translateX(-50%)",
            width: "85%",
            maxWidth: 600,
            padding: 12,
            borderRadius: 10,
            background: "#b91c1c",
            color: "white",
            textAlign: "center",
            fontSize: 12,
            zIndex: 30,
            overflowWrap: "anywhere",
          }}
        >
          <strong>AR Error: </strong>
          {error}
        </div>
      )}
    </div>
  )
}

function buttonStyle(
  background: string
): CSSProperties {
  return {
    padding: "13px 25px",
    background,
    color: "#fff",
    border: "none",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: "bold",
    cursor: "pointer",
    whiteSpace: "nowrap",
  }
}

const smallButtonStyle: CSSProperties = {
  padding: "8px 10px",
  borderRadius: 7,
  border: "1px solid #ffffff35",
  background: "#15334f",
  color: "white",
  fontSize: 10,
  cursor: "pointer",
  whiteSpace: "nowrap",
}
