import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Coffee, Cake, X, ShoppingBag, MousePointer2, Sun, Moon, Plus, Minus, Trash2 } from "lucide-react";
import { DRINKS, PASTRIES, type ViewType } from "./catalog";
import { changeQuantity, removeItem, cartLines, cartSummary, canAdd, formatPrice, MAX_TOTAL_QUANTITY, MAX_PER_ITEM, type Basket } from "./cart";
import { hasWebGL2, sceneMode } from "./sceneMode";

const CafeScene = lazy(() => import("./CafeScene"));
type Panel = "espresso" | "pastry" | "cart" | null;

class SceneErrorBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function StillPreview({ message }: { message: string }) {
  return <div className="absolute inset-0 grid place-content-center text-center px-8 bg-[radial-gradient(ellipse_at_center,#63482d_0%,transparent_55%)]">
    <div aria-hidden="true" className="mx-auto flex gap-6 text-[#d4a373]"><Coffee size={92} strokeWidth={1} /><Cake size={92} strokeWidth={1} /></div>
    <h2 className="mt-6 text-3xl font-serif italic text-[#e6d5c3]">A café at your pace</h2>
    <p className="mt-4 max-w-md text-[#e6d5c3]">{message} Browse coffee or pastries using the buttons below.</p>
  </div>;
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewType>("shop");
  const [panel, setPanel] = useState<Panel>(null);
  const [isNight, setIsNight] = useState(false);
  const [basket, setBasket] = useState<Basket>({});
  const [manualStatic, setManualStatic] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [supported, setSupported] = useState(false);
  const [checked, setChecked] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const failScene = useCallback(() => setFailed(true), []);
  const cart = cartLines(basket);
  const summary = cartSummary(basket);
  const mode = sceneMode(reduced, manualStatic, supported, failed);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    const onVisibility = () => setVisible(!document.hidden);
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!reduced && !manualStatic && !checked && !failed) {
      setSupported(hasWebGL2(document));
      setChecked(true);
    }
  }, [reduced, manualStatic, checked, failed]);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (panel) {
      if (!node.open) {
        if (typeof node.showModal === 'function') node.showModal();
        else node.setAttribute('open', '');
      }
      closeButton.current?.focus();
    } else if (node.open) {
      if (typeof node.close === 'function') node.close();
      else node.removeAttribute('open');
      previousFocus.current?.focus();
    }
  }, [panel]);

  const openPanel = (next: Exclude<Panel, null>) => {
    if (!panel) {
      const focused = document.activeElement;
      previousFocus.current = focused instanceof HTMLElement && focused !== document.body ? focused : document.getElementById(next === 'cart' ? 'cart-control' : next + '-control');
    }
    if (next !== "cart") setActiveView(next);
    setPanel(next);
  };
  const chooseScene = (view: ViewType) => { if (view !== "shop") openPanel(view); };
  const closePanel = () => { setPanel(null); setActiveView("shop"); };
  const change = (id: string, delta: number) => setBasket(prev => changeQuantity(prev, id, delta));

  return <div className="relative w-full h-[100dvh] min-h-[340px] overflow-hidden text-[#fdf8f5]" style={{backgroundColor: isNight ? "#0a0807" : "#1a1412"}}>
    <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,#3f2b18_0%,transparent_70%)] opacity-70" />
    <main aria-label="Café scene" inert={panel !== null} className="absolute inset-0">
      {mode === "interactive" ? (
        <div aria-hidden="true" className="absolute inset-0 cursor-grab active:cursor-grabbing">
          <SceneErrorBoundary onFailure={failScene}><Suspense fallback={<StillPreview message="Loading the optional 3D scene." />}>
            <CafeScene activeView={activeView} setActiveView={chooseScene} isNight={isNight} visible={visible} onFailure={failScene} />
          </Suspense></SceneErrorBoundary>
        </div>
      ) : <StillPreview message={!checked && !reduced && !manualStatic ? "Checking 3D support."
        : mode === "static" ? "Static view, with no WebGL rendering." : "3D is unavailable; the sample menu still works."} />}
    </main>
    <div inert={panel !== null} className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-8 md:p-12">
      <header className="pointer-events-auto flex flex-wrap justify-between items-start gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-[#d4a373]">Est. 2026 · Design concept</p>
          <h1 className="text-3xl sm:text-5xl font-serif italic text-[#e6d5c3]">Brew &amp; Beam</h1>
          <p className="text-xs mt-2 text-[#e6d5c3]">Sample menu and cart only. No real ordering or payments.</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <button type="button" onClick={() => setIsNight(!isNight)} aria-label={isNight ? "Switch to daytime" : "Switch to nighttime"} className="cafe-control">{isNight ? <Sun size={20} /> : <Moon size={20} />}</button>
          {checked && supported && !reduced && !failed && <button type="button" className="cafe-control" onClick={() => setManualStatic(value => !value)}>{manualStatic ? "Enable 3D" : "Static view"}</button>}
          <button type="button" id="cart-control" onClick={() => openPanel("cart")} className="cafe-control" aria-label={`Open demo bag, ${summary.count} items`}><ShoppingBag size={20} /><span aria-live="polite">{summary.count}</span></button>
        </div>
      </header>
      <footer className="pointer-events-auto flex flex-col items-center gap-2">
        {mode === "interactive" && <p className="hidden sm:flex items-center gap-2 bg-black/70 rounded-full px-4 py-2 text-sm"><MousePointer2 size={16} /> Drag to explore or choose a menu</p>}
        <nav aria-label="Menu" className="flex flex-wrap justify-center gap-3">
          <button type="button" id="espresso-control" className="cafe-control filled" onClick={() => openPanel("espresso")}><Coffee size={20} /> Coffee menu</button>
          <button type="button" id="pastry-control" className="cafe-control filled" onClick={() => openPanel("pastry")}><Cake size={20} /> Pastry menu</button>
        </nav>
      </footer>
    </div>

    <dialog ref={dialog} aria-labelledby="panel-heading" aria-modal={!!panel} onCancel={event => { event.preventDefault(); closePanel(); }}
      onKeyDown={event => {
        if (event.key === "Escape") { event.preventDefault(); closePanel(); }
        if (event.key === "Tab") {
          const buttons = dialog.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
          if (!buttons?.length) return;
          const first = buttons[0], last = buttons[buttons.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
      }}
      className="cafe-panel z-[80] w-full max-w-md h-[100dvh] max-h-full bg-[#2c1e1a] text-[#fdf8f5] p-0 border-l border-white/10 overflow-hidden">
      {panel && <div className="flex flex-col h-full">
        <header className="p-5 sm:p-8 flex justify-between items-start gap-4 border-b border-white/10">
          <div>
            <h2 id="panel-heading" className="text-2xl sm:text-3xl font-serif italic text-[#e6d5c3]">{panel === "espresso" ? "The Brew List" : panel === "pastry" ? "The Pastry Case" : "Your demo bag"}</h2>
            <p className="text-xs mt-2 text-[#e6d5c3]">Illustrative prices only · no checkout</p>
          </div>
          <button ref={closeButton} type="button" aria-label="Close panel" onClick={closePanel} className="cafe-control"><X size={24} /></button>
        </header>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-8 space-y-4">
          {panel === "cart" ? (
            cart.length ? cart.map(item => <article key={item.id} className="flex gap-4 items-start border border-white/10 rounded-2xl p-3">
              <span aria-hidden="true" className="text-3xl">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold">{item.name}</h3><p className="text-[#e6d5c3] text-sm">{formatPrice(item.cents)} each</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <button type="button" aria-label={`Decrease ${item.name}`} className="cafe-control" disabled={item.quantity === 1} onClick={() => change(item.id, -1)}><Minus size={16} /></button>
                  <span aria-label="Quantity">{item.quantity}</span>
                  <button type="button" aria-label={`Increase ${item.name}`} className="cafe-control" disabled={!canAdd(basket,item.id)} onClick={() => change(item.id,1)}><Plus size={16} /></button>
                  <button type="button" aria-label={`Remove ${item.name}`} className="cafe-control" onClick={() => setBasket(prev => removeItem(prev,item.id))}><Trash2 size={16} /></button>
                </div>
                <p className="mt-2 text-[#d4a373]">{formatPrice(item.cents * item.quantity)}</p>
              </div>
            </article>) : <p>Your demo bag is empty. Close this panel to browse the menu.</p>
          ) : (panel === "espresso" ? DRINKS : PASTRIES).map(item => <article key={item.id} className="flex gap-4 items-start p-4 border border-white/10 rounded-2xl">
            <span aria-hidden="true" className="text-4xl">{item.icon}</span>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <p className="text-[#d4a373] font-mono">{formatPrice(item.cents)}</p>
              <p className="text-sm text-[#e6d5c3] mt-1">{item.description}</p>
              <button type="button" aria-label={`Add demo item: ${item.name}`} disabled={!canAdd(basket,item.id)}
                className="cafe-control mt-3" onClick={() => change(item.id,1)}><Plus size={16} /> Add demo item</button>
            </div>
          </article>)}
        </div>
        <footer className="p-5 sm:p-8 border-t border-white/10 space-y-3">
          <p role="status" aria-live="polite">Demo items: {summary.count}/{MAX_TOTAL_QUANTITY} · max {MAX_PER_ITEM} per item · {formatPrice(summary.cents)} illustrative subtotal.</p>
          {panel === "cart" ? <button type="button" className="cafe-control filled w-full justify-center" disabled={!summary.count} onClick={() => setBasket({})}>Clear demo bag</button>
            : <button type="button" className="cafe-control filled w-full justify-center" onClick={() => openPanel("cart")}><ShoppingBag size={20} /> View demo bag</button>}
          <p className="text-xs text-[#e6d5c3]">Selections are held only in this tab until reload. Nothing is sent or purchased.</p>
        </footer>
      </div>}
    </dialog>
  </div>;
}
