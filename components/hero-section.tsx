"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Smooth3DSlideshow from "./smooth-3d-slideshow";

export function HeroSection() {
  return (
    <section className="w-full bg-[#fcf9f4] overflow-hidden pt-28 pb-16 lg:pt-32 lg:pb-24">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Copy with Framer Motion Stagger */}
          <div className="lg:col-span-5 flex flex-col items-start gap-6 lg:gap-8 py-4">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-[11px] uppercase text-[#755a21] tracking-[0.2em] font-medium inline-flex items-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-[#755a21] inline-block animate-pulse"></span>
              Atelier Dispatch 01
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1c1c19] uppercase leading-[1.05] tracking-tight"
            >
              WOVEN BY HAND, TAILORED FOR TIME
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: "easeOut" }}
              className="text-base sm:text-lg text-[#434844] max-w-md font-normal leading-relaxed"
            >
              Tradition, refined for today. Handloom Jamdani, pure Rajshahi silks, and sculptural Bangladeshi silhouettes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease: "easeOut" }}
              className="pt-2"
            >
              <motion.a
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href="#new-arrivals"
                className="group inline-flex items-center justify-center gap-3 bg-[#243329] text-white text-xs uppercase tracking-widest px-8 py-4 hover:bg-[#3a4a3f] transition-all duration-300 shadow-sm font-medium cursor-pointer"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.a>
            </motion.div>
          </div>

          {/* Right Featured Imagery - 3D Coverflow Gallery with Dress Catalog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-7 w-full flex items-center justify-center"
          >
            <div className="w-full min-h-[480px] sm:min-h-[520px] flex items-center justify-center relative">
              <Smooth3DSlideshow
                cardWidth={380}
                cardHeight={480}
                radius={2}
                tilt={12}
                sideTilt={6}
                gap={8}
                opacity={60}
                autoplay={true}
                showTitle={true}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
