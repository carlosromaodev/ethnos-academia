import { useEffect } from 'react';
import { colors, units } from './content';
import { clamp } from './ui';
import './motion.css';

const easeOut = x => 1 - (1 - x) ** 3;
const easeInOut = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
const lerp = (a, b, value) => a + (b - a) * value;
const stages = ['inicio', 'unidades', 'manifesto'];

export default function useHomeMotion(rootRef, scrollerRef, mobile, reduced) {
  useEffect(() => {
    const root = rootRef.current;
    const scroller = scrollerRef.current?.getScrollableNode?.();
    if (!root || !scroller || reduced) return;

    let frame;
    let nodes;
    let geometry;
    const get = (name) => root.querySelector('[data-motion="' + name + '"]');
    const all = (name) => Array.from(root.querySelectorAll('[data-motion="' + name + '"]'));
    const find = () => {
      nodes = {
        scenes: stages.map(id => root.querySelector('#' + id)),
        mark: get('hero-mark'), tiles: all('hero-tile'), title: get('hero-copy'), cue: get('hero-cue'),
        caption: get('hero-caption'), actions: get('hero-actions'), anchor: get('service-anchor'),
        dock: get('service-dock'),
        cards: all('deck-card'), symbols: all('deck-symbol'),
        copies: all('deck-copy'), words: all('manifesto-word'),
        unfolds: all('unfold'), reveals: all('reveal'), photos: all('parallax'),
        mini: get('footer-mark'), miniTiles: all('footer-tile'),
      };
      invalidate();
    };
    function offset(element) {
      let top = 0;
      for (let node = element; node && node !== scroller; node = node.offsetParent) top += node.offsetTop;
      return top;
    }
    function measure() {
      return {
        height: scroller.clientHeight,
        scenes: nodes.scenes.map(scene => ({ top: offset(scene), height: scene.offsetHeight })),
        unfolds: nodes.unfolds.map(el => ({ top: offset(el), height: el.offsetHeight })),
        reveals: nodes.reveals.map(offset),
        photos: nodes.photos.map(el => ({ top: offset(el.parentElement), height: el.parentElement.offsetHeight })),
        miniTop: nodes.mini ? offset(nodes.mini.parentElement) : 0,
        root: root.getBoundingClientRect(),
      };
    }
    function set(element, props) {
      if (!element) return;
      Object.entries(props).forEach(([name, value]) => {
        if (element.style[name] !== String(value)) element.style[name] = value;
      });
    }
    function variable(element, name, value) {
      if (element.style.getPropertyValue(name) !== String(value)) element.style.setProperty(name, value);
    }
    function invalidate() {
      geometry = undefined;
      schedule();
    }

    function update() {
      frame = undefined;
      if (!nodes || nodes.scenes.some(scene => !scene)) return;
      geometry ??= measure();
      const { height } = geometry;
      if (height < 1) return;
      const scrollTop = scroller.scrollTop;
      const [heroTop, deckTop, manifestoTop] = geometry.scenes.map(scene => scene.top - scrollTop);
      const progress = (index, relativeTop) => clamp(-relativeTop / Math.max(1, geometry.scenes[index].height - height));
      const p = progress(0, heroTop);
      const a = easeInOut(clamp(p / .55));
      const b = easeOut(clamp((p - .45) / .45));
      const deckProgress = progress(1, deckTop);
      const deckPosition = deckProgress * 4.4 - .2;
      const unitIndex = Math.max(0, Math.min(4, Math.round(deckPosition)));
      const unit = units[unitIndex];
      const inDeck = deckTop < height * .5 && deckTop + geometry.scenes[1].height > height * .5;
      const wordProgress = progress(2, manifestoTop) * nodes.words.length * 1.25;

      // The contact shape tracks the actual slot only during the short morph.
      const raw = clamp(scrollTop / 260);
      const anchor = mobile && raw < 1 && nodes.anchor?.getBoundingClientRect();
      const rootBounds = geometry.root;

      set(nodes.mark, { transform: (mobile ? 'translateX(' + (-a * 28) + 'px)' : 'translateX(' + (-b * 8) + '%)') +
        ' rotateX(' + a * 56 + 'deg) rotateZ(' + (-a * 34) + 'deg) scale(' + (1 - a * .1 + (mobile ? 0 : b * .05)) + ')' });
      const depths = mobile ? [40, 100, 20, 150, 80] : [60, 140, 30, 210, 110];
      nodes.tiles.forEach((el, i) => {
        el.style.transform = 'translateZ(' + ((a * .6 + b) * depths[i]) + 'px)';
        variable(el, '--label-opacity', clamp((p - .4) / .2));
      });
      const titleOpacity = 1 - clamp((p - (mobile ? .3 : .5)) / .25);
      set(nodes.title, { opacity: titleOpacity, transform: 'translateY(' + (-p * (mobile ? 60 : 80)) + 'px)' });
      set(nodes.cue, { opacity: 1 - clamp(p / .08) });
      set(nodes.caption, { opacity: clamp((p - .62) / .18) * (1 - clamp((p - .94) / .06)) });
      set(nodes.actions, {
        opacity: 1 - clamp((p - .1) / .2),
        transform: 'translateY(' + (clamp(p / .3) * 40) + 'px)',
      });

      if (nodes.dock) {
        const dockColor = inDeck ? unit.color : colors.green;
        const foreground = inDeck ? unit.foreground : '#06301A';
        variable(nodes.dock, '--dock-color', dockColor);
        variable(nodes.dock, '--dock-ink', foreground);
        if (mobile) {
          const amount = easeInOut(raw);
          const x = anchor ? anchor.left - rootBounds.left : 0;
          const y = anchor ? anchor.top - rootBounds.top : 0;
          const w = lerp(anchor?.width ?? 54, 54, amount);
          const h = lerp(anchor?.height ?? 54, 54, amount);
          const dockX = rootBounds.width - 71;
          const dockY = rootBounds.height - 74;
          set(nodes.dock, { width: w + 'px', height: h + 'px', opacity: 1, transform:
            'translate3d(' + lerp(x, dockX, amount) + 'px,' + lerp(y, dockY, amount) + 'px,0)' });
          const fullLabel = nodes.dock.querySelector('[data-dock-full]');
          const shortLabel = nodes.dock.querySelector('[data-dock-short]');
          set(fullLabel, { opacity: 1 - clamp(raw * 3), filter: 'blur(' + (raw * 6) + 'px)' });
          set(shortLabel, { opacity: clamp((raw - .55) / .35), transform: 'scale(' + (.6 + clamp((raw - .55) / .45) * .4) + ')' });
        }
      }

      const deckStage = nodes.scenes[1];
      variable(deckStage, '--unit-tint', unit.tint);
      variable(deckStage, '--unit-ink', unitIndex > 2 ? colors.ink : unit.color);
      variable(deckStage, '--unit-fill', (unitIndex + 1) / 5);
      nodes.symbols.forEach(el => {
        const index = +el.dataset.index;
        set(el, { opacity: index === unitIndex ? 1 : 0, transform: index === unitIndex ? 'none' :
          'scale(.8) rotate(' + (index < unitIndex ? -90 : 90) + 'deg)' });
      });
      nodes.cards.forEach(el => {
        const index = +el.dataset.index;
        const k = index - deckPosition;
        const side = (index % 2 ? 1 : -1) * Math.min(k, 3);
        const exit = clamp(-k);
        const transform = k >= 0
          ? 'translate3d(' + side * (mobile ? 8 : 14) + 'px,' + (-k * (mobile ? 22 : 30)) + 'px,' + (-k * (mobile ? 90 : 110)) +
            'px) rotateX(' + k * 4 + 'deg) rotateZ(' + side * (mobile ? 1.4 : 1.6) + 'deg)'
          : 'translate3d(' + exit * (mobile ? 24 : 30) + '%,' + (-exit * 60) + '%,' + exit * (mobile ? 160 : 220) +
            'px) rotateX(' + (-exit * 80) + 'deg) rotateY(' + (-exit * (mobile ? 24 : 28)) + 'deg) rotateZ(' + exit * (mobile ? 8 : 10) + 'deg)';
        set(el, { opacity: k >= 0 ? clamp(1 - k * .2) : 1 - clamp(exit * 1.6), transform });
        variable(el, '--card-zoom', 1 + Math.min(1, Math.abs(k)) * .18);
        variable(el, '--card-pan', k * 4 + '%');
      });
      nodes.copies.forEach(el => {
        const index = +el.dataset.index;
        set(el, { opacity: index === unitIndex ? 1 : 0,
          transform: 'translateY(' + (index === unitIndex ? 0 : (index < unitIndex ? -1 : 1) * (mobile ? 30 : 40)) + 'px)',
          filter: index === unitIndex ? 'none' : 'blur(' + (mobile ? 6 : 8) + 'px)' });
      });
      nodes.words.forEach((el, i) => {
        const shown = clamp(wordProgress - i);
        set(el, { opacity: .14 + .86 * shown, transform: 'translateY(' + ((1 - shown) * (mobile ? 8 : 10)) + 'px)' });
      });
      nodes.unfolds.forEach((el, i) => {
        const unfold = geometry.unfolds[i];
        const p = clamp((height - unfold.top + scrollTop) / (height + unfold.height));
        variable(el, '--unfold-angle', clamp(1 - p * (mobile ? 2.4 : 2.6)) * (mobile ? 70 : 72) + 'deg');
        variable(el, '--unfold-opacity', .2 + Math.min(.8, p * (mobile ? 2.4 : 2.6)));
      });
      nodes.reveals.forEach((el, i) => {
        const delay = +el.dataset.index || 0;
        const shown = easeOut(clamp((height - geometry.reveals[i] + scrollTop) / (height * (mobile ? .50 : .45)) - delay * .07));
        variable(el, '--reveal-opacity', shown);
        variable(el, '--reveal-y', (1 - shown) * 50 + 'px');
        variable(el, '--reveal-x', (1 - shown) * (mobile ? 22 : 16) + 'deg');
      });
      nodes.photos.forEach((el, i) => {
        const photo = geometry.photos[i];
        const offset = (photo.top - scrollTop + photo.height / 2 - height / 2) / height;
        const distance = +el.dataset.depth || -40;
        variable(el, '--photo-pan', Math.max(-60, Math.min(60, offset * distance)) + 'px');
      });
      if (nodes.mini) {
        const remaining = 1 - easeOut(clamp((height - geometry.miniTop + scrollTop) / (height * .8)));
        set(nodes.mini, { transform: 'rotateX(' + remaining * 50 + 'deg) rotateZ(' + (-remaining * 30) + 'deg)' });
        nodes.miniTiles.forEach((el, i) => set(el, { transform: 'translateZ(' + remaining *
          (mobile ? [30, 70, 15, 110, 55] : [40, 90, 20, 140, 70])[i] + 'px)' }));
      }
    }

    function schedule() {
      if (frame === undefined) frame = requestAnimationFrame(update);
    }
    function tilt(event) {
      if (event.pointerType === 'touch' || mobile) return;
      const wrapper = event.target.closest('[data-tilt]');
      if (!wrapper || !root.contains(wrapper)) return;
      const rect = wrapper.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      wrapper.style.setProperty('--tilt-y', x * 9 + 'deg');
      wrapper.style.setProperty('--tilt-x', -y * 9 + 'deg');
    }
    function resetTilt(event) {
      const wrapper = event.target.closest('[data-tilt]');
      if (!wrapper || (event.relatedTarget instanceof Node && wrapper.contains(event.relatedTarget))) return;
      wrapper.style.removeProperty('--tilt-y');
      wrapper.style.removeProperty('--tilt-x');
    }

    const mutations = new MutationObserver(find);
    const resize = new ResizeObserver(invalidate);
    scroller.addEventListener('scroll', schedule, { passive: true });
    root.addEventListener('pointermove', tilt, { passive: true });
    root.addEventListener('pointerout', resetTilt, { passive: true });
    window.addEventListener('resize', invalidate);
    resize.observe(scroller);
    if (scroller.firstElementChild) resize.observe(scroller.firstElementChild);
    mutations.observe(scroller, { subtree: true, childList: true });
    find();
    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      resize.disconnect();
      scroller.removeEventListener('scroll', schedule);
      root.removeEventListener('pointermove', tilt);
      root.removeEventListener('pointerout', resetTilt);
      window.removeEventListener('resize', invalidate);
      root.querySelectorAll('[data-motion], [data-dock-full], [data-dock-short]').forEach(el => {
        ['opacity', 'transform', 'filter'].forEach(key => el.style.removeProperty(key));
      });
      if (nodes.dock && mobile) ['width', 'height'].forEach(key => nodes.dock.style.removeProperty(key));
    };
  }, [rootRef, scrollerRef, mobile, reduced]);
}
