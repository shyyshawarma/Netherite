"use client";
import { useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { EffectComposer, HueSaturation, Bloom } from "@react-three/postprocessing";
import { ChartBarIcon, ExclamationTriangleIcon } from "@heroicons/react/24/solid";

function Model() {
  const { scene } = useGLTF("/models/mine.glb");
  return <primitive object={scene} scale={0.01} />;
}

function Controls() {
  const controlsRef = useRef();
  const { camera } = useThree();

  useEffect(() => {
    const savedPos = localStorage.getItem("cameraPosition");
    const savedRot = localStorage.getItem("cameraRotation");

    if (savedPos && savedRot) {
      const pos = JSON.parse(savedPos);
      const rot = JSON.parse(savedRot);

      camera.position.set(pos[0], pos[1], pos[2]);
      camera.rotation.set(rot[0], rot[1], rot[2]);

      controlsRef.current.update();
    }
  }, [camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan
      enableZoom
      enableRotate
      onChange={(e) => {
        const cam = e.target.object;
        localStorage.setItem("cameraPosition", JSON.stringify(cam.position.toArray()));
        localStorage.setItem("cameraRotation", JSON.stringify(cam.rotation.toArray()));
      }}
    />
  );
}

export default function Dashboard() {
  const [redGreenEffect, setRedGreenEffect] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: 1, type: "Warning", message: "Rockfall risk detected at mine site A" },
    { id: 2, type: "Info", message: "Piezo sensor detection at Site B" },
    { id: 3, type: "Warning", message: "Site B requires Audit" },
  ]);

  const [stats, setStats] = useState({
    activeSensors: 34,
    predictedEvents: 5,
    safeZones: 12,
    alertsToday: 8,
  });

  const [logs, setLogs] = useState([
    "[12:03:12] Sensor #21 activated in Mine Alpha",
    "[12:05:44] Prediction model updated: Sector 7 high risk",
    "[12:06:02] Alert sent to field operators",
  ]);

  // Simulate dynamic stats update every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        activeSensors: prev.activeSensors + Math.floor(Math.random() * 3), // random +0-2
        predictedEvents: prev.predictedEvents + Math.floor(Math.random() * 2),
        safeZones: prev.safeZones + Math.floor(Math.random() * 2),
        alertsToday: prev.alertsToday + Math.floor(Math.random() * 3),
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Simulate incoming logs every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const timestamp = now.toTimeString().split(" ")[0];
      const newLog = `[${timestamp}] Event at random site #${Math.floor(Math.random() * 50 + 1)}`;
      setLogs(prev => [newLog, ...prev.slice(0, 19)]); // keep only last 20 logs
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-screen h-screen flex bg-black text-white overflow-hidden font-mono">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-6 flex flex-col gap-6 border-r border-purple-600">
        <h2 className="text-2xl font-bold text-purple-400">Rockfall Dashboard</h2>
        <nav className="flex flex-col gap-3 mt-4">
          <button className="hover:bg-purple-800 rounded px-3 py-2 text-left">Home</button>
          <button className="hover:bg-purple-800 rounded px-3 py-2 text-left">Models</button>
          <button className="hover:bg-purple-800 rounded px-3 py-2 text-left">Sensors</button>
          <button className="hover:bg-purple-800 rounded px-3 py-2 text-left">Analytics</button>
          <button className="hover:bg-purple-800 rounded px-3 py-2 text-left">Logs</button>
        </nav>
        <div className="mt-auto">
          <button
            className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded w-full"
            onClick={() => setRedGreenEffect(prev => !prev)}
          >
            {redGreenEffect ? "Normal View" : "Risk Zones"}
          </button>
        </div>
      </aside>

      {/* Main Content 4-Quadrant Layout */}
      <main className="flex-1 p-6 grid grid-cols-2 grid-rows-2 gap-6">
        {/* Top Left - 3D Canvas */}
        <section className="relative border rounded overflow-hidden border-purple-600 shadow-lg">
          <Canvas camera={{ position: [-2.1, 0.6, 2.38], fov: 50 }}>
            <ambientLight intensity={redGreenEffect ? 1 : 0.5} />
            <directionalLight
              color={redGreenEffect ? "red" : "white"}
              position={[5, 5, 5]}
              intensity={redGreenEffect ? 5 : 1}
            />
            <Model />
            <Controls />
            {redGreenEffect && (
              <EffectComposer>
                <HueSaturation hue={-0.5} saturation={0.5} />
                <Bloom luminanceThreshold={0} luminanceSmoothing={0.9} height={300} />
              </EffectComposer>
            )}
          </Canvas>
        </section>

        {/* Top Right - Stats 2x2 */}
        <section className="grid grid-cols-2 grid-rows-2 gap-4">
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} className="bg-gradient-to-br from-purple-900 via-gray-800 to-black p-4 rounded-xl shadow-lg flex flex-col items-center justify-center text-center hover:scale-105 transition-transform">
              <ChartBarIcon className="h-6 w-6 text-purple-400 mb-2" />
              <h3 className="text-sm font-semibold text-white">{key.replace(/([A-Z])/g, " $1")}</h3>
              <p className="text-white text-xl">{value}</p>
            </div>
          ))}
        </section>

        {/* Bottom Left - Real-Time Alerts */}
        <section className="bg-gray-900 p-4 rounded-xl shadow-lg overflow-y-auto border border-red-600">
          <h2 className="text-lg font-bold text-red-400 mb-2">Real-Time Alerts</h2>
          {alerts.map(alert => (
            <div key={alert.id} className="bg-red-800 bg-opacity-50 p-2 mb-2 rounded flex items-center gap-2">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-300" />
              <span className="text-sm">{alert.message}</span>
            </div>
          ))}
        </section>

        {/* Bottom Right - System Logs */}
        <section className="bg-gray-900 p-4 rounded-xl shadow-lg overflow-y-auto border border-gray-700">
          <h2 className="text-lg font-bold text-purple-400 mb-2">System Logs</h2>
          <div className="text-gray-300 text-xs font-mono space-y-1">
            {logs.map((log, idx) => (
              <p key={idx}>{log}</p>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
