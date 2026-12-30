# restau-sod

Page d'accueil d'un service de repas livrés, avec animations au scroll et ville 3D en temps réel.

> Exercice de reproduction inspiré du site EATnaked (design : MDX). Projet non officiel, sans lien avec la marque. Les partenaires, avis et coordonnées sont fictifs, et les images sont générées par IA.

**Stack :** Next.js 16, TypeScript, Three.js, GSAP, Lenis, Remotion

```bash
npm install
npm run dev      # http://localhost:3000, design system sur /design-system
npm run build
```

- Textes : `src/lib/content.ts`
- Animations de scroll : `src/components/Motion.tsx`
- Ville 3D : `src/lib/city.ts`
- Vidéos : `npm run render:hero`, `render:delivery`, `render:showreel`
