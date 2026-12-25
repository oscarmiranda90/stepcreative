import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Button } from '@base-ui/react/button';
import { createRoot } from 'react-dom/client';
import { motion, useReducedMotion } from 'motion/react';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource/caveat/latin-600.css';
import LiquidDrag from './LiquidDrag';
import './styles.css';

const products = [
  [
    'kit-party-18',
    'Gorritos con fotos',
    'Fiestas',
    'Elige las fotos y la edad que quieres destacar.',
  ],
  [
    'topper-3d-disco',
    'Topper 3D',
    'Fiestas',
    'Lo personalizamos con tu foto, edad y colores favoritos.',
  ],
  [
    'kit-party-strawberry-24',
    'Mini toppers',
    'Fiestas',
    'Para decorar pasapalos y cupcakes.',
  ],
  [
    'custom-box-and-card',
    'Cajas y tarjetas',
    'Papelería',
    'Incluye una tarjeta a juego con tu mensaje.',
  ],
  [
    'kit-party-30',
    'Kit de cumpleaños',
    'Fiestas',
    'Cuéntanos qué le encanta a quien cumple años y para cuándo necesitas el kit. Puedes enviar las fotos y los memes por WhatsApp.',
  ],
  [
    'pinterest-party-cups',
    'Vasos personalizados',
    'Fiestas',
    'Elige el tema y los colores.',
  ],
  [
    'totebag-no-te-tomes',
    'Tote bag personalizada',
    'Tote bags',
    'Drill de 40 × 40 cm con tu diseño, fuelle y asas reforzadas.',
  ],
  [
    'totebags-drill-details',
    'Tote bags para marcas',
    'Tote bags',
    'Drill de 40 × 40 cm con tu logo. Indica la cantidad al cotizar.',
  ],
];
const faq = [
  [
    '¿Cómo recibo el PDF?',
    'Te enviamos el enlace de descarga al confirmar el pago.',
  ],
  [
    '¿Qué papel uso?',
    'Opalina, cartulina satinada o papel fotográfico de 180 a 240 g. Para etiquetas, papel autoadhesivo.',
  ],
  [
    '¿Cómo pago?',
    'Pago Móvil a la tasa del día o transferencia nacional. También aceptamos dólares en efectivo o por transferencia acordada.',
  ],
  [
    '¿Puedo pedir otras piezas?',
    'Sí, también hacemos libretas, agendas, volantes y detalles para marcas.',
  ],
];
const image = (p) =>
  window.stepPhotos?.[p[0]] || '/portfolio/' + p[0] + '.webp';
const instagram = 'https://www.instagram.com/stepfcreative/';
const links = [
  ['creaciones', 'Creaciones'],
  ['kits', 'Kits imprimibles'],
  ['tote-bags', 'Tote bags'],
  ['como-comprar', 'Cómo comprar'],
  ['envios', 'Envíos'],
];
const star = (
  <svg viewBox="0 0 48 48" aria-hidden="true" className="star">
    {[0, 45, 90, 135].map((r) => (
      <path
        key={r}
        transform={'rotate(' + r + ' 24 24)'}
        stroke="currentColor"
        strokeWidth="8"
        d="M24 1v46"
      />
    ))}
  </svg>
);
function Icon({ type = 'arrow' }) {
  if (type === 'arrow')
    return (
      <svg
        width="32"
        height="22"
        viewBox="0 0 36 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 16Q16 7 33 11M24 3Q27 8 33 11Q26 14 23 21" />
      </svg>
    );
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d={
          {
            out: 'M5 19 19 5M6 5h13v13',
            close: 'M5 5l14 14M19 5 5 19',
            menu: 'M3 8h18M3 16h18',
            plus: 'M4 12h16M12 4v16',
            chat: 'M4 17a9.5 9.5 0 1 1 3.2 3L2 22zM8 7c-2 3 5 10 8 9l1-2-3-1-1 1q-2-1-3-3l1-1-1-3z',
          }[type]
        }
      />
    </svg>
  );
}
const Logo = () => (
  <a className="logo" href="#inicio">
    {star}StepCreative<span>.</span>
  </a>
);
function Balloon({ name }) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={'balloon ' + name}
      src={window.stepPhotos?.[name] || '/bubblecore/' + name + '.webp'}
      draggable={false}
    />
  );
}
const samples = [
  {
    title: 'Diseños\nmemorables',
    image: image(products[0]),
    alt: 'Gorritos con la cara del cumpleañero',
    background: '#e5d9fa',
  },
  {
    title: 'Kits de\npapelería',
    image: image(products[4]),
    alt: 'Gorritos y toppers personalizados a juego',
    background: '#f7d7d8',
  },
  {
    title: 'Memes y\ntoppers',
    image: image(products[1]),
    alt: 'Topper en capas con foto y edad',
    background: '#ffdfbd',
  },
];
function usePaperReveals(reduce, cover) {
  useEffect(() => {
    if (cover || reduce || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          target.classList.add('unwrapped');
        }
      },
      { threshold: 0.08 },
    );
    document
      .querySelectorAll('.present, .steps article')
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [reduce, cover]);
}

const categories = new Map([
  ['creaciones', 'Todo'],
  ['que-hacemos', 'Todo'],
  ['tote-bags', 'Tote bags'],
  ['fiestas-personalizadas', 'Fiestas'],
]);
function currentSection() {
  const id = location.hash.slice(1);
  return categories.has(id) || ['kits', 'como-comprar', 'envios'].includes(id)
    ? id
    : 'inicio';
}

// Only the cover interprets a vertical gesture as navigation. Keep the
// remaining momentum of that wheel gesture out of the newly opened page.
function useCoverNavigation(enabled) {
  useEffect(() => {
    if (!enabled) return;
    let touch = null,
      distance = 0,
      last = 0;
    const canLeave = () =>
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2;
    const enter = () => {
      location.hash = 'creaciones';
    };
    function wheel(event) {
      if (
        event.ctrlKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        !canLeave()
      )
        return;
      if (event.deltaY <= 0) {
        distance = 0;
        return;
      }
      event.preventDefault();
      if (event.timeStamp - last > 160) distance = 0;
      last = event.timeStamp;
      distance +=
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (distance < 18) return;
      window.removeEventListener('wheel', wheel);
      let timeout;
      const release = () => window.removeEventListener('wheel', tail);
      function tail(e) {
        if (e.ctrlKey || e.deltaY <= 0) {
          release();
          return;
        }
        e.preventDefault();
        clearTimeout(timeout);
        timeout = setTimeout(release, 105);
      }
      window.addEventListener('wheel', tail, { passive: false });
      timeout = setTimeout(release, 105);
      setTimeout(release, 650);
      enter();
    }
    function start(e) {
      touch = e.touches.length === 1 && canLeave() ? e.touches[0] : null;
    }
    function move(e) {
      if (!touch || e.touches.length !== 1) return;
      const point = e.touches[0];
      if (
        e.cancelable &&
        touch.clientY - point.clientY > Math.abs(touch.clientX - point.clientX)
      )
        e.preventDefault();
    }
    function finish(e) {
      if (!touch || e.touches.length) return;
      const end = e.changedTouches[0];
      const dy = touch.clientY - end.clientY,
        dx = Math.abs(touch.clientX - end.clientX);
      touch = null;
      if (dy > 42 && dy > dx * 1.35) enter();
    }
    function key(e) {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        e.repeat ||
        !canLeave()
      )
        return;
      if (e.key === ' ' && e.target.closest('button,a')) return;
      if (['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key)) {
        e.preventDefault();
        enter();
      }
    }
    const controller = new AbortController();
    const signal = controller.signal;
    window.addEventListener('wheel', wheel, { passive: false, signal });
    window.addEventListener('touchstart', start, { passive: true, signal });
    window.addEventListener('touchmove', move, { passive: false, signal });
    window.addEventListener('touchend', finish, { passive: true, signal });
    window.addEventListener(
      'touchcancel',
      () => {
        touch = null;
      },
      { signal },
    );
    window.addEventListener('keydown', key, { signal });
    return () => controller.abort();
  }, [enabled]);
}

function Quote({ item, close }) {
  const reduce = useReducedMotion();
  function dismiss(e) {
    const d = dialog.current;
    if (reduce || !e.detail) return close();
    if (d.classList.contains('leaving')) return;
    d.classList.add('leaving');
    Promise.allSettled(d.getAnimations().map((a) => a.finished)).then(() => {
      if (dialog.current === d) close();
    });
  }
  const dialog = useRef(null),
    [message, update] = useState(
      !item
        ? '¡Hola! Quiero cotizar un pedido. '
        : item[0] === 'kit-party-30'
          ? '¡Hola! Quiero cotizar un kit de cumpleaños con fotos y memes. ¿Qué piezas puedo incluir? '
          : item[2] === 'PDF'
            ? '¡Hola! ¿Qué temas tienen para los kits imprimibles?'
            : '¡Hola! ¿Cuánto cuesta ' +
              ({
                'topper-3d-disco': 'un topper 3D',
                'totebag-no-te-tomes': 'una tote bag personalizada',
              }[item[0]] ||
                'un pedido de ' + item[1].toLocaleLowerCase('es-VE')) +
              '? ',
    );
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-labelledby="quote-title"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) dismiss(e);
      }}
    >
      <div className="sheet">
        <Button className="close" aria-label="Cerrar" onClick={dismiss}>
          <Icon type="close" />
        </Button>
        {item && <img src={image(item)} alt={item[1]} />}
        <div className="pad">
          <h2 id="quote-title">{item?.[1] || 'Cotizar una idea'}</h2>
          {item && <p>{item[3]}</p>}
          <label htmlFor="nota">Mensaje para WhatsApp</label>
          <textarea
            id="nota"
            value={message}
            rows={3}
            onChange={(e) => update(e.target.value)}
            maxLength={500}
            placeholder="¿Qué quieres cotizar?"
          />
          <a
            className="cta"
            href={
              'https://wa.me/584123909136?text=' +
              encodeURIComponent(message.trim())
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Abrir WhatsApp <Icon type="chat" />
          </a>
        </div>
      </div>
    </dialog>
  );
}
function App() {
  const [section, setSection] = useState(currentSection);
  const cover = section === 'inicio';
  const [filter, setFilter] = useState(() => categories.get(section) ?? 'Todo'),
    [modal, setModal] = useState(false),
    [menu, toggle] = useState(false),
    reduce = useReducedMotion();
  usePaperReveals(reduce, cover);
  useCoverNavigation(cover && modal === false && !menu);
  const opener = useRef(null);
  const [animateFilter, setAnimateFilter] = useState(true);
  useEffect(() => {
    if (modal === false) opener.current?.focus({ preventScroll: true });
  }, [modal]);
  function open(item, trigger) {
    if (item === false) {
      setModal(false);

      return;
    }
    opener.current = trigger || document.activeElement;
    opener.current?.focus({ preventScroll: true });
    setModal(item);
  }
  useEffect(() => {
    function route() {
      if (location.hash === '#contenido-principal') return;
      const id = currentSection();
      toggle(false);
      if (categories.has(id)) setFilter(categories.get(id));
      setSection(id);
    }
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);
  const previous = useRef(null);
  useLayoutEffect(() => {
    const target = categories.has(section) ? 'creaciones' : section;
    const changedPage = previous.current !== cover;
    if (changedPage) {
      if (target === 'inicio' || target === 'creaciones')
        window.scrollTo({ top: 0, behavior: 'instant' });
      else
        document
          .getElementById(target)
          ?.scrollIntoView({ behavior: 'instant' });
      if (previous.current !== null)
        document.querySelector('main')?.focus({ preventScroll: true });
    } else if (categories.has(section)) {
      window.scrollTo({ top: 0 });
    }
    previous.current = cover;
  }, [section, cover]);
  return (
    <div id="inicio">
      <a className="skip" href="#contenido-principal">
        Ir al contenido
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === 'Escape' && menu) {
            toggle(false);
            document.querySelector('.menu').focus();
          }
        }}
      >
        <div className="wrap bar">
          <Logo />
          <nav className={menu ? 'open' : ''} id="nav">
            {links.map(([id, l]) => (
              <a
                key={id}
                onClick={() => {
                  toggle(false);
                  if (id === 'creaciones') setFilter('Todo');
                  if (id === 'tote-bags') {
                    setFilter('Tote bags');
                    document.getElementById('creaciones')?.scrollIntoView();
                  }
                }}
                href={'#' + id}
              >
                {l}
              </a>
            ))}
          </nav>
          <Button
            className="cta"
            onClick={(e) => {
              toggle(false);
              open(null, e.currentTarget);
            }}
          >
            Cotizar
            <Icon type="chat" />
          </Button>
          <Button
            className="menu"
            aria-label="Menú"
            aria-controls="nav"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            <Icon type={menu ? 'close' : 'menu'} />
          </Button>
        </div>
      </header>
      <main id="contenido-principal" tabIndex={-1}>
        {cover ? (
          <section className="hero">
            <LiquidDrag
              items={samples}
              ariaLabel="Ideas para tu celebración"
              fontFamily='"DM Sans Variable", sans-serif'
              fontWeight={850}
              duration={0.9}
              dragSensitivity={1.35}
              autoPlayMs={4600}
              artwork={
                <>
                  <Balloon name="flower" />
                  <Balloon name="star" />
                </>
              }
            >
              <p>
                Personalizamos el kit con las fotos, los memes y los temas
                favoritos del cumpleañero.
              </p>
              <div className="actions">
                <Button
                  className="cta"
                  onClick={(e) => open(products[4], e.currentTarget)}
                >
                  Cotizar mi kit <Icon />
                </Button>
                <a className="catalog-link" href="#creaciones">
                  Ver creaciones
                </a>
              </div>
            </LiquidDrag>
          </section>
        ) : (
          <>
            <section className="wrap section" id="creaciones">
              <a href="#inicio" className="to-cover">
                <Icon /> Portada
              </a>
              <div className="catalogHead">
                <h2>Creaciones</h2>
                <div
                  className="filters"
                  role="group"
                  aria-label="Filtrar por tipo"
                >
                  {['Todo', 'Fiestas', 'Papelería', 'Tote bags'].map((f) => (
                    <Button
                      key={f}
                      aria-pressed={filter === f}
                      onClick={(e) => {
                        setAnimateFilter(e.detail > 0);
                        setFilter(f);
                      }}
                    >
                      {f}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="gallery">
                {products
                  .filter((p) => filter === 'Todo' || filter === p[2])
                  .map((p, i) => (
                    <motion.button
                      style={{ '--order': Math.min(i, 5) }}
                      layout={!reduce ? 'position' : false}
                      layoutDependency={filter}
                      transition={{
                        layout: {
                          duration: animateFilter ? 0.32 : 0,
                          ease: [0.2, 0.8, 0.2, 1],
                        },
                      }}
                      key={p[0]}
                      onClick={(e) => open(p, e.currentTarget)}
                    >
                      <div>
                        <img src={image(p)} alt="" loading="lazy" />
                      </div>
                      <strong>
                        {p[1]}
                        <Icon type="out" />
                      </strong>
                    </motion.button>
                  ))}
              </div>
            </section>
            <section id="kits">
              <div className="wrap kit">
                <div className="present">
                  <div className="kitpic">
                    <img
                      src={image(products[2])}
                      loading="lazy"
                      alt="Ejemplo de toppers impresos con tema de fresas"
                    />
                  </div>
                  <Balloon name="bow" />
                </div>
                <div>
                  <h2>
                    Kits <em>imprimibles</em>
                  </h2>
                  <p>
                    Un PDF en carta o A4 para recortar y armar. Según el tema,
                    incluye banderines, etiquetas, cajitas, conos o toppers.
                  </p>
                  <Button
                    className="cta"
                    onClick={(e) =>
                      open(
                        [
                          'kit-party-30',
                          'Kit imprimible',
                          'PDF',
                          'PDF a 300 dpi. La foto muestra el kit armado.',
                        ],
                        e.currentTarget,
                      )
                    }
                  >
                    Consultar temas <Icon type="out" />
                  </Button>
                </div>
              </div>
            </section>
            <section id="como-comprar" className="wrap section">
              <h2>
                Cómo <em>comprar</em>
              </h2>
              <div className="steps">
                {[
                  [
                    'Escríbenos por WhatsApp',
                    'Envíanos una foto de referencia, fecha, ciudad y cantidad.',
                  ],
                  [
                    'Revisa la cotización',
                    'Antes de pagar, confirma el diseño, el precio y la entrega.',
                  ],
                  [
                    'Recibe tu pedido',
                    'Entregas en Caracas y envíos a toda Venezuela por MRW o Zoom.',
                  ],
                ].map(([t, d], i) => (
                  <article key={i} id={i === 2 ? 'envios' : undefined}>
                    <b>0{i + 1}</b>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </article>
                ))}
              </div>
            </section>
            <section className="wrap faq">
              <h2>
                ¿Alguna <em>duda?</em>
              </h2>
              <div>
                {faq.map(([t, d]) => (
                  <details key={t}>
                    <summary>
                      {t}
                      <Icon type="plus" />
                    </summary>
                    <p>{d}</p>
                  </details>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
      {!cover && (
        <footer>
          <div className="wrap">
            <h2>¿Qué vas a celebrar?</h2>
            <Button
              className="cta"
              onClick={(e) => open(null, e.currentTarget)}
            >
              Cotizar por WhatsApp <Icon type="chat" />
            </Button>
            <div>
              <Logo />
              <a href={instagram}>
                Instagram <Icon type="out" />
              </a>
              <a href="#inicio">Volver arriba</a>
            </div>
          </div>
        </footer>
      )}
      {modal !== false && <Quote item={modal} close={() => open(false)} />}
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
