# restau-sod

Site d'un service de repas livrés : accueil animé au scroll avec ville 3D en temps réel, menu, composition de bol, panier, commande et contact.

> Exercice de reproduction inspiré du site EATnaked (design : MDX). Projet non officiel, sans lien avec la marque. Les partenaires, avis et coordonnées sont fictifs, et les images sont générées par IA.

**Stack :** Next.js 16, TypeScript, Three.js, GSAP, Lenis, Remotion

```bash
npm install
npm run dev      # http://localhost:3000, design system sur /design-system
npm run build
```

- Textes : `src/lib/content.ts`
- Plats, options et prix (fictifs) : `src/lib/menu.ts`
- Commandes et messages : `src/app/actions.ts`. Sans `WEBHOOK_URL` (voir `.env.example`), les formulaires fonctionnent en mode démo et rien n'est envoyé. Aucun paiement en ligne.
- Animations de scroll : `src/components/Motion.tsx`
- Ville 3D : `src/lib/city.ts`, dessinée dans un worker (`city-view.ts`) pour ne pas bloquer la page
- Vidéos (scènes 3D dans `src/remotion`) : `npm run render:hero`, `render:delivery`, `render:showreel`
