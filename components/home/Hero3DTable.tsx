'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { useRef, useState, Suspense } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';

function TableModel(props: any) {
    const mesh = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);
    const [active, setActive] = useState(false);

    useFrame((state, delta) => {
        if (mesh.current) {
            mesh.current.rotation.y += delta * 0.2;
            if (hovered) {
                mesh.current.scale.lerp(new THREE.Vector3(1.1, 1.1, 1.1), 0.1);
            } else {
                mesh.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
            }
        }
    });

    return (
        <group {...props}>
            {/* Table Top */}
            <mesh
                ref={mesh}
                onClick={() => setActive(!active)}
                onPointerOver={() => setHover(true)}
                onPointerOut={() => setHover(false)}
                position={[0, 0.5, 0]}
            >
                <cylinderGeometry args={[1.5, 1.5, 0.1, 32]} />
                <meshStandardMaterial
                    color={active ? "#10B981" : "#1E293B"}
                    roughness={0.2}
                    metalness={0.8}
                />
            </mesh>

            {/* Table Leg */}
            <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.2, 0.4, 0.5, 16]} />
                <meshStandardMaterial color="#334155" />
            </mesh>

            {/* Base */}
            <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[0.8, 0.8, 0.05, 32]} />
                <meshStandardMaterial color="#334155" />
            </mesh>

            {/* Plates/Items (Low Poly) */}
            <mesh position={[0.8, 0.6, 0]}>
                <cylinderGeometry args={[0.3, 0.2, 0.05, 16]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.8, 0.6, 0]}>
                <cylinderGeometry args={[0.3, 0.2, 0.05, 16]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
        </group>
    );
}

function Scene() {
    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 2, 5]} fov={50} />
            <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2} />

            <ambientLight intensity={0.5} />
            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
            <pointLight position={[-10, -10, -10]} intensity={0.5} />

            <Environment preset="city" />

            <TableModel position={[0, -0.5, 0]} />

            <ContactShadows resolution={1024} scale={10} blur={2} opacity={0.5} far={10} color="#000000" />
        </>
    );
}

export default function Hero3DTable() {
    return (
        <div className="w-full h-[400px] md:h-[600px] relative">
            <div className="absolute inset-0 z-0">
                <Canvas shadows dpr={[1, 2]}>
                    <Suspense fallback={null}>
                        <Scene />
                    </Suspense>
                </Canvas>
            </div>

            {/* Fallback/Overlay for text */}
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                <div className="text-center px-4">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg"
                    >
                        Dine Easy. <span className="text-gradient">Pay Effortlessly.</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="text-gray-300 text-lg md:text-xl mb-8 max-w-2xl mx-auto drop-shadow-md"
                    >
                        Discover the best restaurants, book your table, and pay seamlessly.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.9 }}
                        className="pointer-events-auto"
                    >
                        <a href="/explore" className="glass-button px-8 py-3 rounded-full text-lg font-semibold inline-block">
                            Explore Now
                        </a>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
