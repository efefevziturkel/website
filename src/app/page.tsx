import React from 'react';
import { CanvasBackground } from '@/components/CanvasBackground';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { StatsAndTide } from '@/components/StatsAndTide';
import { About } from '@/components/About';
import { Skills } from '@/components/Skills';
import { Experience } from '@/components/Experience';
import { ProjectsAndCv } from '@/components/ProjectsAndCv';
import { ContactAndFooter } from '@/components/ContactAndFooter';
import { ModalsAndFx } from '@/components/ModalsAndFx';

export default function HomePage() {
  return (
    <>
      <CanvasBackground />
      <Navbar />
      <main>
        <Hero />
        <StatsAndTide />
        <About />
        <Skills />
        <Experience />
        <ProjectsAndCv />
        <ContactAndFooter />
      </main>
      <ModalsAndFx />
    </>
  );
}
