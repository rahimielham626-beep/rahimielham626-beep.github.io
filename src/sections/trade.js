/**
 * Trade corridor: an animated dot map of the routes between China, Iran and
 * Europe, the four steps of a deal, and the industries behind them.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import electronics from '../assets/images/trade-electronics.webp';
import { INDUSTRY_COUNT, places, project, routes, tradeSteps, worldDots } from '../data/trade.js';
import { sectionHead } from '../components/section-head.js';
import { qs, qsa } from '../utils/dom.js';

const round = (value) => Math.round(value * 10) / 10;

/** Quadratic arc between two projected points, bowed sideways by `bend`. */
function arc(from, to, bend) {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const controlX = (x0 + x1) / 2 - (y1 - y0) * bend;
  const controlY = (y0 + y1) / 2 + (x1 - x0) * bend;
  return `M${round(x0)} ${round(y0)}Q${round(controlX)} ${round(controlY)} ${round(x1)} ${round(y1)}`;
}

function mapSvg() {
  const { width, height, dots, step } = worldDots;
  const position = Object.fromEntries(places.map((place) => [place.id, project(place.coords)]));

  // Every land dot is a zero-length round-capped segment of one single path.
  const land = dots.map(([x, y]) => `M${x} ${y}h0`).join('');

  const routePaths = routes
    .map((route) => {
      const d = arc(position[route.from], position[route.to], route.bend);
      return `
        <path class="trade-map__route" d="${d}" pathLength="1" />
        <path class="trade-map__flow" d="${d}" />`;
    })
    .join('');

  const markers = places
    .map((place) => {
      const [x, y] = position[place.id];
      const label = place.labelKey
        ? `<text class="trade-map__label" y="-30" text-anchor="middle" data-i18n="${place.labelKey}"></text>`
        : '';
      return `
        <g class="trade-map__place${place.primary ? ' is-primary' : ''}" transform="translate(${round(x)} ${round(y)})">
          <circle class="trade-map__pulse" r="9" />
          <circle class="trade-map__node" r="${place.primary ? 7 : 5}" />
          ${label}
        </g>`;
    })
    .join('');

  // Two stacked layers: the static land dots are rasterised once, while the
  // routes animate in a layer of their own.
  return `
    <div class="trade-map__stage" style="aspect-ratio:${width} / ${height}">
      <svg class="trade-map__layer trade-map__layer--land" viewBox="0 0 ${width} ${height}" aria-hidden="true">
        <path class="trade-map__land" d="${land}" stroke-width="${round(step * 0.32)}" />
      </svg>
      <svg class="trade-map__layer" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="trade-map-caption">
        <g class="trade-map__routes">${routePaths}</g>
        ${markers}
      </svg>
    </div>`;
}

const stepCard = (step, index) => `
  <li class="trade-step" data-reveal data-reveal-delay="${index * 0.12}" data-spotlight>
    <span class="trade-step__glyph" lang="zh" aria-hidden="true">${step.glyph}</span>
    <span class="trade-step__number">0${index + 1}</span>
    <h3 class="trade-step__title" data-i18n="trade.steps.${step.id}.title"></h3>
    <p class="trade-step__text" data-i18n="trade.steps.${step.id}.text"></p>
  </li>`;

export const trade = {
  template() {
    const industries = Array.from(
      { length: INDUSTRY_COUNT },
      (_, index) =>
        `<li data-reveal data-reveal-delay="${index * 0.06}" data-i18n="trade.industries.${index}"></li>`,
    ).join('');

    return `
      <section class="section section--solid trade" id="trade" data-theme="ink">
        <div class="container">
          ${sectionHead({ number: '03', i18nKey: 'trade', chinese: '商路', lede: true })}

          <figure class="trade-map" data-reveal="fade">
            ${mapSvg()}
            <figcaption class="trade-map__caption" id="trade-map-caption" data-i18n="trade.map.caption"></figcaption>
          </figure>

          <ol class="trade-steps">${tradeSteps.map(stepCard).join('')}</ol>

          <div class="trade-focus">
            <figure class="trade-focus__media" data-reveal="clip">
              <img src="${electronics}" alt="" width="1600" height="1100" loading="lazy" decoding="async" />
              <figcaption class="trade-focus__caption">
                <span class="trade-focus__label" data-i18n="trade.focus.label"></span>
                <strong class="trade-focus__title" data-i18n="trade.focus.title"></strong>
              </figcaption>
            </figure>
            <div class="trade-focus__body">
              <p class="trade-focus__text" data-reveal data-i18n="trade.focus.text"></p>
              <p class="eyebrow" data-reveal><span class="eyebrow__line"></span><span data-i18n="trade.industriesLabel"></span></p>
              <ul class="trade-industries">${industries}</ul>
            </div>
          </div>
        </div>
      </section>`;
  },

  init({ reducedMotion }) {
    const root = qs('.trade');
    const map = qs('.trade-map', root);

    if (reducedMotion) {
      map.classList.add('is-live');
      return;
    }

    // Routes draw themselves, then the goods start to flow.
    const routesToDraw = qsa('.trade-map__route', map);
    gsap.set(routesToDraw, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(qsa('.trade-map__place', map), {
      opacity: 0,
      scale: 0,
      transformOrigin: 'center',
      transformBox: 'fill-box',
    });

    ScrollTrigger.create({
      trigger: map,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        gsap
          .timeline()
          .to(qsa('.trade-map__place', map), {
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: 'back.out(2)',
            stagger: 0.12,
          })
          .to(
            routesToDraw,
            { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.18 },
            0.2,
          )
          .add(() => map.classList.add('is-live'), '-=0.6');
      },
    });

    gsap.fromTo(
      qs('.trade-focus__media img', root),
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: qs('.trade-focus__media', root),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
  },
};
