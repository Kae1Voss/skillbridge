"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export const WarpTransition = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    // eslint-disable-next-line prefer-const
    let stars: { x: number; y: number; z: number; pz: number }[] = [];
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    // Initial resize
    resize();
    window.addEventListener("resize", resize);

    // Initialize stars
    const numStars = 800;
    const speed = 25; // Warp speed!
    const width = canvas.width;
    const height = canvas.width; // Use width for height to maintain aspect ratio for star field distribution

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: Math.random() * width - width / 2,
        y: Math.random() * height - height / 2,
        z: Math.random() * width,
        pz: 0 // Previous Z (for trails)
      });
      stars[i].pz = stars[i].z;
    }

    const draw = () => {
      // Clear with trail effect (alpha fade)
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)"; // Dark fade for trails
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      stars.forEach((star) => {
        // Move star closer (decrease Z)
        star.z -= speed;

        // Reset star if it passes camera
        if (star.z <= 0) {
          star.z = canvas.width;
          star.x = Math.random() * canvas.width - canvas.width / 2;
          star.y = Math.random() * canvas.height - canvas.height / 2;
          star.pz = star.z;
        }

        // Project 3D position to 2D
        const x = cx + (star.x / star.z) * canvas.width;
        const y = cy + (star.y / star.z) * canvas.height;

        // Previous position for trail
        const px = cx + (star.x / star.pz) * canvas.width;
        const py = cy + (star.y / star.pz) * canvas.height;

        star.pz = star.z;

        // Draw star trail
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const dist = Math.abs(x - px) + Math.abs(y - py);
        const alpha = Math.min(1, (canvas.width - star.z) / canvas.width);
        
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = Math.min(3, (1 - star.z / canvas.width) * 5);
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }} // Slow fade in/out
      className="fixed inset-0 z-[9999] bg-black pointer-events-none"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      {/* Optional: Flash of white/color at peak */}
      <motion.div 
         initial={{ opacity: 0 }}
         animate={{ opacity: [0, 1] }}
         transition={{ duration: 0.5, delay: 1.5 }}
         className="absolute inset-0 bg-white mix-blend-overlay"
      />
    </motion.div>
  );
};
