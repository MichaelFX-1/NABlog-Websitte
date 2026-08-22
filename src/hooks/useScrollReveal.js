import { useEffect, useRef } from "https://esm.sh/react@18.3.1?target=es2020";
/**
 * Adds the `in-view` class to descendants with `.reveal` when they enter the viewport.
 * Pair with the `.reveal` utility in index.css for stagger-friendly reveals.
 */
export function useScrollReveal(options = { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }) {
    const ref = useRef(null);
    useEffect(() => {
        const root = ref.current ?? document.body;
        const elements = root.querySelectorAll(".reveal");
        if (!elements.length)
            return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in-view");
                    io.unobserve(entry.target);
                }
            });
        }, options);
        elements.forEach((el, i) => {
            // Stagger child reveals slightly for cinematic effect
            el.style.transitionDelay = `${Math.min(i * 60, 600)}ms`;
            io.observe(el);
        });
        return () => io.disconnect();
    }, [options]);
    return ref;
}
/** Parallax: shifts the element's translateY based on scroll position. */
export function useParallax(speed = 0.25) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        let raf = 0;
        const onScroll = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const rect = el.getBoundingClientRect();
                const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
                el.style.transform = `translate3d(0, ${offset}px, 0)`;
            });
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            cancelAnimationFrame(raf);
        };
    }, [speed]);
    return ref;
}
