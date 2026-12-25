import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@base-ui/react/button';
import { createRoot } from 'react-dom/client';
import { motion, useReducedMotion } from 'motion/react';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource/caveat/latin-600.css';
import ColorBends from './ColorBends';
import Stack from './Stack';
import BlurText from './BlurText';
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
    'Gorritos y toppers con tus fotos.',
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
const slides = [products[0], products[1], products[3], products[2]];
function usePaperReveals(reduce) {
  useEffect(() => {
    if (reduce || !window.IntersectionObserver) return;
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
      .querySelectorAll('.gallery button > div, .present, .steps article')
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [reduce]);
}

function celebrate(album) {
  album.querySelectorAll('.snip').forEach((piece) => piece.remove());
  const colors = ['#ff785c', '#f7bd31', '#9660fc', '#f990c7'];
  for (let i = 0; i < 12; i++) {
    const piece = document.createElement('i');
    piece.className = 'snip';
    const side = i % 2 ? 1 : -1;
    const row = Math.floor(i / 2);
    piece.style.left = side > 0 ? '94%' : '4%';
    piece.style.top = side > 0 ? '20%' : '70%';
    piece.style.background = colors[(row + i) % 4];
    album.append(piece);
    const x = side * (22 + row * 10),
      y = -100 + row * 22;
    const flight = piece.animate(
      [
        { transform: 'scale(0)' },
        {
          transform:
            'translate(' + x + 'px,' + y + 'px) rotate(' + side * 145 + 'deg)',
          opacity: 1,
          offset: 0.5,
        },
        {
          transform:
            'translate(' +
            x * 1.3 +
            'px,' +
            (y + 38) +
            'px) rotate(' +
            side * 290 +
            'deg) scale(.45)',
          opacity: 0,
        },
      ],
      { duration: 520 + row * 26, easing: 'cubic-bezier(.15,.65,.4,1)' },
    );
    flight.onfinish = () => piece.remove();
  }
}
function Album() {
  const reduce = useReducedMotion(),
    pointer = useRef(false);

  const [i, set] = useState(0),
    ref = useRef(null);
  const next = () =>
    ref.current
      .querySelector('.stack')
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
  return (
    <div
      className="album"
      ref={ref}
      onPointerDownCapture={() => (pointer.current = true)}
      onKeyDownCapture={(e) => {
        if (e.isTrusted) pointer.current = false;
      }}
    >
      <div className="prints">
        <Stack
          layout="fan"
          visible={3}
          spread={1.5}
          depth={0.12}
          tilt={9}
          radius={10}
          threshold={55}
          sendToBackOnClick
          onChange={(index) => {
            if (index !== i && pointer.current && !reduce)
              celebrate(ref.current);
            set(index);
          }}
          cards={slides.map((p) => (
            <div className="print" key={p[0]}>
              <img draggable="false" src={image(p)} alt={p[1]} />
              <span>{p[1]}</span>
            </div>
          ))}
        />
        <div className="tape" />
        <Balloon name="flower" />
      </div>
      <Button className="next" onClick={next} aria-label="Siguiente foto">
        <span aria-live="polite">
          <b key={i}>0{i + 1}</b> / 04
        </span>
        <Icon />
      </Button>
      <Balloon name="star" />
    </div>
  );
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
        : item[2] === 'PDF'
          ? '¡Hola! ¿Qué temas tienen para los kits imprimibles?'
          : '¡Hola! ¿Cuánto cuesta ' +
            ({
              'topper-3d-disco': 'un topper 3D',
              'kit-party-30': 'un kit de cumpleaños',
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
  const [filter, setFilter] = useState('Todo'),
    [modal, setModal] = useState(false),
    [menu, toggle] = useState(false),
    reduce = useReducedMotion();
  usePaperReveals(reduce);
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
  function navigate() {
    const id = location.hash.slice(1);
    const alias = {
      'tote-bags': 'Tote bags',
      'fiestas-personalizadas': 'Fiestas',
      'que-hacemos': 'Todo',
    }[id];
    if (alias) setFilter(alias);
    requestAnimationFrame(() =>
      document.getElementById(alias ? 'creaciones' : id)?.scrollIntoView(),
    );
  }
  useEffect(() => {
    navigate();
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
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
                    document.getElementById('creaciones').scrollIntoView();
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
      <main id="contenido-principal">
        <section className="hero">
          {!reduce && <ColorBends />}
          <div className="wrap intro">
            <div className="copy">
              <div className="over">
                {star} Papelería personalizada · Caracas
              </div>
              <h1 aria-label="Tus fotos, hechas fiesta.">
                {reduce ? (
                  <span style={{ display: 'block' }}>Tus fotos,</span>
                ) : (
                  <BlurText
                    text="Tus fotos,"
                    delay={64}
                    distance={12}
                    blur={5}
                    stepDuration={0.22}
                  />
                )}
                <em>
                  hechas fiesta.
                  <svg
                    viewBox="0 0 410 24"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 18Q194 -4 403 12Q302 10 259 21"
                      fill="none"
                      stroke="#ff785c"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </em>
              </h1>
              <p>
                Envíanos tus fotos por WhatsApp y diseñamos gorritos, toppers y
                cajitas a juego.
              </p>
              <div className="actions">
                <a
                  className="cta"
                  href="#creaciones"
                  onClick={() => setFilter('Todo')}
                >
                  Ver diseños <Icon />
                </a>
              </div>
            </div>
            <Album />
          </div>
        </section>
        <section className="wrap section" id="creaciones">
          <div className="catalogHead">
            <h2>Creaciones</h2>
            <div className="filters" role="group" aria-label="Filtrar por tipo">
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
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 12"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 9 Q37 0 97 5 Q79 5 68 10"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                      pathLength="1"
                    />
                  </svg>
                </Button>
              ))}
            </div>
          </div>
          <div className="gallery">
            {products
              .filter((p) => filter === 'Todo' || filter === p[2])
              .map((p) => (
                <motion.button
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
                  src={image(products[4])}
                  loading="lazy"
                  alt="Gorritos y toppers de cumpleaños con fotos recortadas"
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
      </main>
      <footer>
        <div className="wrap">
          <h2>¿Qué vas a celebrar?</h2>
          <Button className="cta" onClick={(e) => open(null, e.currentTarget)}>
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
      {modal !== false && <Quote item={modal} close={() => open(false)} />}
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
