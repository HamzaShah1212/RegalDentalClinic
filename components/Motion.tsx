'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function Motion() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(ScrollTrigger);
    const cleanup: Array<() => void> = [];
    const context = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.fromTo('.hero-copy > *', { opacity: 0, y: 19 }, { opacity: 1, y: 0, duration: .78, stagger: .1, ease: 'power3.out', delay: .12 });
        gsap.fromTo('.hero-art', { opacity: 0, x: 22 }, { opacity: 1, x: 0, duration: 1.05, ease: 'power2.out', delay: .28 });
        gsap.to('.scene-orbit', { y: -13, rotation: 1.5, duration: 2.7, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        const heroSection = document.querySelector<HTMLElement>('.hero');
        const header = document.querySelector<HTMLElement>('.site-header');
        if (heroSection && header) {
          const wideScene = window.matchMedia('(min-width: 1000px)').matches;
          cleanup.push(() => header.classList.remove('is-scene-nav'));
          gsap.timeline({ scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: wideScene ? '+=105%' : 'bottom top',
            pin: wideScene,
            pinSpacing: wideScene,
            scrub: .8,
            anticipatePin: 1,
            onEnter: () => { if (wideScene) header.classList.add('is-scene-nav'); },
            onEnterBack: () => { if (wideScene) header.classList.add('is-scene-nav'); },
            onLeave: () => header.classList.remove('is-scene-nav'),
            onLeaveBack: () => header.classList.remove('is-scene-nav'),
          } })
            .fromTo('.hero-immersive', { opacity: 0, clipPath: 'inset(0 0 0 56%)', scale: 1.12 }, { opacity: 1, clipPath: 'inset(0 0 0 0%)', scale: 1, ease: 'none' }, 0)
            .to('.hero-photo img', { scale: 1.17, yPercent: 5, ease: 'none' }, 0)
            .to('.hero-copy', { y: -52, opacity: 0, ease: 'none' }, .12)
            .to('.hero-art', { opacity: 0, scale: 1.035, ease: 'none' }, .2)
            .to('.hero-side-note', { opacity: 0, x: 24, ease: 'none' }, .1)
            .to('.hero-immersive-copy', { opacity: 1, y: 0, ease: 'none' }, .66);
          if (wideScene) gsap.to(header, { left: '50%', xPercent: -50, width: '84%', maxWidth: 940, height: 66, top: 16, paddingLeft: 28, paddingRight: 28, borderRadius: 999, backgroundColor: 'rgba(9, 27, 24, .94)', boxShadow: '0 14px 42px rgba(0,0,0,.22)', ease: 'none', scrollTrigger: { trigger: heroSection, start: 'top top', end: '+=105%', scrub: .8 } });
        }
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(element => {
          const isService = element.classList.contains('service-item');
          gsap.fromTo(element, { opacity: 0, x: isService ? -38 : 0, y: isService ? 0 : 22 }, { opacity: 1, x: 0, y: 0, duration: .72, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 86%', once: true } });
        });
        gsap.fromTo('.intro-band p', { x: 54 }, { x: 0, ease: 'none', scrollTrigger: { trigger: '.intro-band', start: 'top bottom', end: 'center center', scrub: .65 } });
        gsap.fromTo('.smile-heading h2', { x: -48, opacity: 0 }, { x: 0, opacity: 1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.smile-heading', start: 'top 82%', once: true } });
        gsap.fromTo('.smile-heading > p', { x: 48, opacity: 0 }, { x: 0, opacity: 1, duration: .8, delay: .1, ease: 'power3.out', scrollTrigger: { trigger: '.smile-heading', start: 'top 82%', once: true } });
        const comparisonStage = document.querySelector<HTMLElement>('.comparison-stage');
        if (comparisonStage) {
          gsap.fromTo(comparisonStage, { scale: .94, borderRadius: 10 }, { scale: 1, borderRadius: 0, ease: 'none', scrollTrigger: { trigger: comparisonStage, start: 'top 88%', end: 'center 58%', scrub: .65 } });
          gsap.fromTo(comparisonStage.querySelectorAll('.comparison-photo'), { scale: 1 }, { scale: 1.13, ease: 'none', scrollTrigger: { trigger: comparisonStage, start: 'top bottom', end: 'bottom top', scrub: .7 } });
        }
        gsap.fromTo('.compare-details > div', { x: -34, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.compare-details', start: 'top 86%', once: true } });
        gsap.fromTo('.compare-details li', { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: .55, stagger: .11, ease: 'power3.out', scrollTrigger: { trigger: '.compare-details', start: 'top 82%', once: true } });
        gsap.fromTo('.services-intro > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.services-intro', start: 'top 83%', once: true } });
        gsap.fromTo('.service-disclaimer', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .65, ease: 'power2.out', scrollTrigger: { trigger: '.service-disclaimer', start: 'top 88%', once: true } });
        gsap.to('.story-photo img', { yPercent: 8, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.story-photo', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo('.story-content > *', { x: 38, opacity: 0 }, { x: 0, opacity: 1, duration: .7, stagger: .09, ease: 'power3.out', scrollTrigger: { trigger: '.story-content', start: 'top 78%', once: true } });
        gsap.fromTo('.comfort-section > *', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .68, stagger: .09, ease: 'power3.out', scrollTrigger: { trigger: '.comfort-section', start: 'top 82%', once: true } });
        gsap.fromTo('.faq-heading, .faq-list details', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .62, stagger: .1, ease: 'power2.out', scrollTrigger: { trigger: '.faq-section', start: 'top 78%', once: true } });
        gsap.fromTo('.contact-main > *', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .72, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.contact-main', start: 'top 82%', once: true } });
      }

      const serviceRows = gsap.utils.toArray<HTMLElement>('.service-item');
      const previewSlides = gsap.utils.toArray<HTMLElement>('.service-preview-slide');
      const previewCount = document.querySelector<HTMLElement>('.service-preview-count');
      const previewFill = document.querySelector<HTMLElement>('.service-preview-progress i');
      let activeService = 0;
      gsap.set(previewSlides, { autoAlpha: 0, x: 24 });
      if (previewSlides[0]) gsap.set(previewSlides[0], { autoAlpha: 1, x: 0 });
      const activateService = (index: number) => {
        if (index === activeService || !previewSlides[index]) return;
        const previous = previewSlides[activeService];
        const next = previewSlides[index];
        activeService = index;
        serviceRows.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === index));
        previewSlides.forEach((slide, slideIndex) => {
          slide.setAttribute('aria-hidden', String(slideIndex !== index));
          slide.classList.toggle('is-active', slideIndex === index);
        });
        if (prefersReducedMotion) {
          if (previous) gsap.set(previous, { autoAlpha: 0, x: 0 });
          gsap.set(next, { autoAlpha: 1, x: 0 });
        } else {
          if (previous) gsap.to(previous, { autoAlpha: 0, x: -18, duration: .28, ease: 'power2.inOut', overwrite: true });
          gsap.fromTo(next, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: .52, ease: 'power3.out', overwrite: true });
        }
        if (previewCount) previewCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(serviceRows.length).padStart(2, '0')}`;
        if (previewFill) {
          if (prefersReducedMotion) previewFill.style.transform = `scaleX(${(index + 1) / serviceRows.length})`;
          else gsap.to(previewFill, { scaleX: (index + 1) / serviceRows.length, duration: .45, ease: 'power2.out', overwrite: true });
        }
      };
      serviceRows.forEach((row, index) => {
        const title = row.querySelector<HTMLElement>('.service-main h3');
        const arrow = row.querySelector<HTMLElement>('.service-arrow');
        const symbol = row.querySelector<HTMLElement>('.service-number i');
        const photo = previewSlides[index]?.querySelector<HTMLElement>('.service-preview-slide img');
        const enter = () => {
          activateService(index);
          if (prefersReducedMotion) return;
          gsap.to(photo, { scale: 1.09, x: 5, duration: .55, ease: 'power3.out', overwrite: true });
          gsap.to(title, { x: 8, color: '#e3c27a', duration: .35, ease: 'power2.out', overwrite: true });
          gsap.to(arrow, { scale: 1.12, rotation: 45, duration: .38, ease: 'back.out(2)', overwrite: true });
          gsap.to(symbol, { rotation: 34, scale: 1.12, duration: .38, ease: 'power2.out', overwrite: true });
        };
        const leave = () => {
          if (prefersReducedMotion) return;
          gsap.to(photo, { scale: 1, x: 0, duration: .55, ease: 'power2.out', overwrite: true });
          gsap.to(title, { x: 0, color: '#f4f0e6', duration: .4, ease: 'power2.out', overwrite: true });
          gsap.to(arrow, { scale: 1, rotation: 0, duration: .35, ease: 'power2.out', overwrite: true });
          gsap.to(symbol, { rotation: 0, scale: 1, duration: .35, ease: 'power2.out', overwrite: true });
        };
        const focusLeave = (event: FocusEvent) => { if (!row.contains(event.relatedTarget as Node | null)) leave(); };
        row.addEventListener('pointerenter', enter);
        row.addEventListener('pointerleave', leave);
        row.addEventListener('focusin', enter);
        row.addEventListener('focusout', focusLeave);
        cleanup.push(() => {
          row.removeEventListener('pointerenter', enter);
          row.removeEventListener('pointerleave', leave);
          row.removeEventListener('focusin', enter);
          row.removeEventListener('focusout', focusLeave);
        });
      });
      const serviceList = document.querySelector<HTMLElement>('.service-list');
      let scrollFrame = 0;
      const updateServiceFromScroll = () => {
        scrollFrame = 0;
        if (!serviceList || serviceRows.length === 0) return;
        const listBounds = serviceList.getBoundingClientRect();
        const anchor = window.innerHeight * .52;
        if (anchor < listBounds.top || anchor > listBounds.bottom) return;
        let nearestIndex = activeService;
        let nearestDistance = Number.POSITIVE_INFINITY;
        serviceRows.forEach((row, index) => {
          const bounds = row.getBoundingClientRect();
          const distance = Math.abs(bounds.top + bounds.height / 2 - anchor);
          if (distance < nearestDistance) { nearestDistance = distance; nearestIndex = index; }
        });
        activateService(nearestIndex);
      };
      const onServiceScroll = () => {
        if (scrollFrame) return;
        scrollFrame = requestAnimationFrame(updateServiceFromScroll);
      };
      window.addEventListener('scroll', onServiceScroll, { passive: true });
      window.addEventListener('resize', onServiceScroll, { passive: true });
      onServiceScroll();
      cleanup.push(() => {
        window.removeEventListener('scroll', onServiceScroll);
        window.removeEventListener('resize', onServiceScroll);
        if (scrollFrame) cancelAnimationFrame(scrollFrame);
      });
    });
    return () => { cleanup.forEach(remove => remove()); context.revert(); };
  }, []);
  return null;
}

export function MenuButton() {
  useEffect(() => {
    const button = document.querySelector<HTMLButtonElement>('.menu-button');
    const menu = document.querySelector<HTMLElement>('.nav-links');
    if (!button || !menu) return;
    const close = () => { button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-label', 'Open navigation menu'); menu.classList.remove('is-open'); };
    const toggle = () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      menu.classList.toggle('is-open', open);
    };
    button.addEventListener('click', toggle);
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        close();
        button.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { button.removeEventListener('click', toggle); document.removeEventListener('keydown', onKeyDown); menu.querySelectorAll('a').forEach(link => link.removeEventListener('click', close)); };
  }, []);
  return null;
}
