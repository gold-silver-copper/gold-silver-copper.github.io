// One line of arithmetic, and the floor it lays. The lines are ChinaRL's own.

const LINKS = [['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'], ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive']];
const NAV = `<header><h1>MOGY.LA</h1><nav aria-label="Projects">${LINKS.map(([name, href]) => `<a href="${href}">${name}</a>`).join('')}</nav></header>`;

// The typeface is GNU Unifont 18.0.02 (SIL OFL 1.1), cut down to what is written here.
const FACE = 'data:font/woff2;base64,d09GMk9UVE8AAAc8AAsAAAAAEPQAAAbwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADZY7GxAcKgZkACwBNgIkA4FCBAYFhWgHIBsuECOSUFIWwF8k8Bzq40LgZVMN4tBCaxMnZn+zVvSGgyAiKqxsDePD1DARGzjnUnBnXNozqCuwdfbfK/c1k0y0P0tnaXfgSaWb9t41zVYHdoArkOdt9/4uCDTzLgwnprtcs4Kvbt0WJIJi/PH5ZA9oc4DCHvw/f/r0Ns/GMiwfa5sSCAQuHNiwccGGAxcCgUBgyq/taO1/db6I4hoiIf/QKO12Z2+ezMkTH8wXtzvwkEQz6YX8tSHaoURCIpRKa+gQnLpTt08PBCgt6vanBVEBBvXQqh4q/fy73K/IX1GnLef8qeYWxQB+sbbx2Pe5TYry1GzrvT/woPQJ/rY2+r4lUvFfAoDicA4gAAASWQDihGAgEWilsfQTAQ8OkaMcjejCMA7wj/9YLFsxgqlZmNXYnb1lP7jlRXzPhdzD5/zLv5GmOBrSmkiSkIGidKI79F4IESE64iEEIiCyoice4qMMlGP5J2mplS5Zlm25kaz8p4LVUN0VrZwqpybqrf5rqxP0XN81V1t1Su/1Xf3JkIk2B8MYk2mbiWHNr9M+9MsnML9fVq6Hny8ij6d5fl8G89HPWs7Q9v39UjLy13aKDg7TpX54LJGeqPmVli0SySlh4xgCsZSgjsEIOwqkCjhno08AYSyPJCH5uN+haJnpHgHbcqyluXUZKPqAMQNg865uD8kYChzqh8DznKXq5I6fFVlvCJj1SfARfgbCzb/iabjcS1nDhiaNaDcabG4KwPYbNE25i26qnYfo0g7aGhyFCS+nrIGc3y+RYbc2I0Bo6tbecMBCLL4zIV7xaKXPZ34sETHrrfKBXi+DzSyZ/G2d7AEItBH7ULnHiIUnTJfG44wZlXlfW7No8PkCZPYDO4o9MPqgmfgra7Yx5mQEGuT8PuTyYNK0MycKe6AUwhsKC7NuSWi8Zw2vdoIFLlvkO7p57c3IWGQx2s/XRALue3Az6CNc9uSxjaYag9ckS6QVYsaElBYXZ+Ar+aLr2z8ZcBZb++3O0vTAfWVAQ7yx03MrYTl8OQ5i+fMjtlfSrtHTicJz9ksdjXsKFMyF4fRm190Gpj3Z51w9d7DMUUgr9ALmKEd26SZEcm9rf1xMPs/3YfnOZOzziqWofAf69LkQrQlMHptuBq+xTn+5ErbbLEtxmHAh3dR879WJiUzdcc/n3N7HR7Aw19U7KPvC7ewg8rEltPB0VgDqaJzKJ27EEx21S9xf87pv+WvJw6/99ZjkrqJsKArd4Voux01uTIbk8u+9OVI6YgSOWpYQxkGPxITLBOr0zgEC1jYWohRFEjnnAAag55k/L+83+j6o9B371SLGqHOkN3Q+l/t3pxEu6bM4xlpSnvmKIfz9BEzJvWBkagR3lqZ6ysbJr22Mfwzg5vYq6Kcpe2rgbfwy7HHOfZ88kesPU/ZWa6Pf7HH/55t3p0bQ0kcXmBvYJQcv8lDh0OtFFxfdVbX0hZFFv60INPFXJ/2hlct+otqUJC5QLWbLnNRVHj84uCcDJ4h/K7tXAsWU9Bl0+DnP15obvr+Je3nOlbUeNzKxIr49SfwuG+fcOKVf9jkd8R1Rg25g30fxve1MIQI6GkcXIybB/KwXXUGpZKceQIfXKv31bInv8zS+GCZ9wqTOM2oj8qG+5fKq05tQR4W5JA6ziXGXevLQCBd2eIUaKcu7QPOx14fJOp3sBNk6LFNsk+5VITTXRDG55jLwHv83hCMr2HiRI+te6OANCpsbdBzvVAEyrQHJnBG/om1yTPD8JOV58yutOh/lKQm4EXRpAQTgxfJB3LH5kqVi991+hco/VH2kUEV/YPsxIMeF2lxorQAIEuXTKe13Ont7MQ9JRkQz0uySn9YAWv4f4B7nqPn8AkppOXFSW2RREOeKRRwhNMZHJTJuCL+4Sdj5mhtVg48I38rvmkOtAsCva3f7mnfjfA/Nrxcu9DRkSPTEtdAQFUP+7cgh39mrMKsAXDoOlwHAVuiv8fYZ+8/wcbjqbREp5dGpNAFwkZOnTJlSWfLlylfM6UdsjAM0yKT+EY+HaXN6MSELaMV4hJQnfXSk77aHQDOrEqm615RAVFFcGrpSFhXkSfxsO6JxOHQIjEBMdOLGEdEJvwaIZ1EguOXL+pi9+JoHzCxZ4jPnz/JV+iFaOC7l12uaCzk4EvL0XtuKdAzAF6esBE0QMduDOZauRuyloBYd13Tch5a3Kwac3aSH5OmIAKGGJzsRPsxVfLqUXplkdq0t4mwahG3x8Nd+2csNJflcZBhioeaE/YF9dNFAK0BdUX+kiR2VlKApfbxJ5cTH3VJghbv75tqA5FvKoReucIS6lpPqWFwU2JfaLVlosVlzitUkW/i+1NbE153V45bm+j0Obsr5OyUAAgAAAA==';
const BASE = `
@font-face { font-family: Bits; src: url(${FACE}) format('woff2'); }
body { padding: 0; }
#page { max-width: none; margin: 0; padding: 0 clamp(14px, 4vw, 56px) 72px; font: 16px/24px Bits, var(--mono); letter-spacing: 0; color: #e8e2d2; -webkit-font-smoothing: none; }
#page header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 24px; padding: 16px 0; text-align: left; }
#page h1 { margin: 0; font: 32px/32px Bits, var(--mono); color: #e8e2d2; text-shadow: 2px 0 #050404, -2px 0 #050404, 0 2px #050404, 0 -2px #050404, 2px 2px #050404, -2px -2px #050404, 2px -2px #050404, -2px 2px #050404; }
#page nav { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 6px; margin: 0; }
#page nav a, #page button { display: inline-flex; align-items: center; justify-content: center; min-height: 36px; margin: 0; padding: 0 12px; font: 16px/16px Bits, var(--mono); letter-spacing: 0; text-transform: none; text-decoration: none; color: #e8e2d2; background: rgba(5, 4, 4, .86); border: 1px solid #4a4741; border-radius: 0; box-shadow: none; cursor: pointer; }
#page nav a { border-top-color: #8f7d2b; }
#page nav a:hover, #page button:hover { color: #050404; background: #cfb53b; border-color: #cfb53b; }
#page button[aria-pressed=true] { color: #050404; background: #e8e2d2; border-color: #e8e2d2; }
#page :focus-visible { outline: 2px solid #cfb53b; outline-offset: 2px; }
#page p { margin: 0 0 14px; }
/* Type lies on the cloth with only as much black under it as it needs. */
#page .on { padding: 4px 6px; background: rgba(5, 4, 4, .9); -webkit-box-decoration-break: clone; box-decoration-break: clone; }
#page canvas { display: block; image-rendering: pixelated; }
#page .tools { display: flex; flex-wrap: wrap; gap: 6px; }
#page .unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 620px) {
  #page nav { display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; }
  #page nav a { padding: 0 4px; min-height: 40px; }
  #page button { min-height: 40px; }
}`;

/** A line one pixel thick, with no greys in it. */
function line(pen, x0, y0, x1, y1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) pen.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}

/** Calls `draw(t)` so many times a second, or once when asked if all is to be still. */
function clock(signal, button, rate, draw) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = !calm.matches, t = 2, last = 0, due = 0, raf = 0;
  const ask = () => { if (!raf && !signal.aborted) raf = requestAnimationFrame(tick); };
  const tick = (now) => {
    raf = 0;
    if (moving && now < due) return ask();
    if (moving) t += Math.min(0.2, (now - last) / 1000);
    last = now; due = now + 1000 / rate - 5;
    draw(t);
    if (moving) ask();
  };
  const set = (on) => { moving = on; button.textContent = on ? 'Hold still' : 'Let it move'; ask(); };
  button.addEventListener('click', () => set(!moving), { signal });
  calm.addEventListener('change', () => set(!calm.matches), { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(raf));
  set(moving);
  return ask;
}

// From FLOORS in ChinaRL's shapes.js, with `Math.` left out and each number
// from 0 to 3 taken as a stitch. Its floors are drawn from these.
const FLOORS = {
  rings: ['(x * x + y * y) % 13 % 4', 'Rings of the sums of two squares.'],
  carpet: ['(abs(x) & abs(y)) === 0 ? 3 : (abs(x) ^ abs(y)) & 2 ? 1 : 0', "Sierpinski's carpet, woven of the bits of x and y."],
  weave: ['(abs(x) ^ abs(y)) % 5 % 4', 'The bits in which x and y differ.'],
  stars: ['gcd(x, y) === 1 ? 0 : gcd(x, y) % 4', 'Blank where a point of the grid can be seen from the middle.'],
  petals: ['1.6 + 1.7 * cos(8 * atan2(y, x) + PI * floor(hypot(x, y) / 4)) * sin(hypot(x, y) * PI / 4)', 'Petals about the middle, a ring of eight at a time.'],
};
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const KNOWN = { gcd, PI: Math.PI, ...Object.fromEntries(['abs', 'min', 'max', 'floor', 'round', 'sqrt', 'hypot', 'sin', 'cos', 'atan2'].map(n => [n, Math[n]])) };
const HALF = 20, SIDE = HALF * 2 + 1;

const CSS = `
#page .work { width: min(100%, 560px); }
#page textarea { display: block; width: 100%; height: 88px; margin: 0 0 6px; padding: 8px 10px; resize: none; font: 16px/24px Bits, var(--mono); color: #e8e2d2; background: rgba(5, 4, 4, .92); border: 0; border-left: 2px solid #cfb53b; border-radius: 0; }
#page textarea::selection { color: #050404; background: #cfb53b; }
#page .names { margin: 0 0 6px; }
#page .said { min-height: 24px; margin: 10px 0; }
#page .laid { display: flex; align-items: flex-end; gap: 16px; }
@media (max-width: 620px) { #page .laid { flex-direction: column; align-items: flex-start; } }`;

/** What the line says, as a function of x and y. Only arithmetic and the names above get through. */
function understood(text) {
  if (!text.trim()) throw new Error('Write something with x and y in it.');
  const tokens = text.match(/(?:\d+\.?\d*|\.\d+)|[a-zA-Z]+|===|!==|<=|>=|\S/g);
  if (tokens.length > 120) throw new Error('Try a shorter line.');
  const binary = new Map([
    ['|', [1,(a,b)=>a|b]], ['^',[2,(a,b)=>a^b]], ['&',[3,(a,b)=>a&b]],
    ['===',[4,(a,b)=>a===b]], ['!==',[4,(a,b)=>a!==b]],
    ['<',[5,(a,b)=>a<b]], ['>',[5,(a,b)=>a>b]], ['<=',[5,(a,b)=>a<=b]], ['>=',[5,(a,b)=>a>=b]],
    ['+',[6,(a,b)=>a+b]], ['-',[6,(a,b)=>a-b]], ['*',[7,(a,b)=>a*b]], ['/',[7,(a,b)=>a/b]], ['%',[7,(a,b)=>a%b]],
  ]);
  let pos=0;
  function eat(token) { if (tokens[pos] !== token) throw new Error(`Expected ${token}.`); pos++; }
  function atom() {
    const token=tokens[pos++];
    if (token === 'x') return x=>x;
    if (token === 'y') return (x,y)=>y;
    if (token === 'PI') return ()=>Math.PI;
    if (Number.isFinite(Number(token))) return ()=>Number(token);
    if (token === '-') { const a=atom(); return (x,y)=>-a(x,y); }
    if (token === '(') { const a=expression(); eat(')'); return a; }
    if (!Object.hasOwn(KNOWN,token)) throw new Error(`Unknown term: ${token ?? 'end of line'}.`);
    eat('(');
    const args=[expression()];
    while(tokens[pos] === ',') { pos++; args.push(expression()); }
    eat(')');
    return (x,y)=>KNOWN[token](...args.map(fn=>fn(x,y)));
  }
  function expression(min=0) {
    let left=atom();
    while (binary.has(tokens[pos]) && binary.get(tokens[pos])[0] >= min) {
      const [power,op]=binary.get(tokens[pos++]), lhs=left, rhs=expression(power+1);
      left=(x,y)=>op(lhs(x,y),rhs(x,y));
    }
    if (!min && tokens[pos] === '?') {
      pos++; const yes=expression(); eat(':'); const no=expression();
      return (x,y)=>left(x,y)?yes(x,y):no(x,y);
    }
    return left;
  }
  const sum=expression();
  if(pos !== tokens.length) throw new Error(`Unexpected ${tokens[pos]}.`);
  return (x,y)=>Math.max(0,Math.min(3,Math.floor(sum(x,y))||0));
}

export function mount(root) {
  root.id = 'page';
  root.innerHTML = `<style>${BASE}${CSS}</style>${NAV}
    <div class="work">
      <p><label class="on" for="sum">A floor in ChinaRL is one line of arithmetic. Change a number and see what it lays.</label></p>
      <div class="tools names" role="group" aria-label="Floors">${Object.keys(FLOORS).map(n => `<button type="button" data-floor="${n}" aria-pressed="false">${n}</button>`).join('')}</div>
      <textarea maxlength="512" id="sum" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="said"></textarea>
      <div class="tools"><button type="button" data-by="-1" aria-label="Lower the selected number">-</button><button type="button" data-by="1" aria-label="Raise the selected number">+</button><button type="button" data-next>Next number</button><button type="button" data-still></button></div>
      <p class="said" id="said" aria-live="polite"><span class="on"></span></p>
      <div class="laid"><canvas class="floor" width="${SIDE * 4}" height="${SIDE * 4}" style="width:${SIDE * 8}px;height:${SIDE * 8}px" role="img" aria-label="The floor that the line lays"></canvas>
      <canvas class="heights" width="88" height="64" style="width:176px;height:128px" aria-hidden="true"></canvas></div>
    </div>`;
  const stop = new AbortController(), { signal } = stop, $ = (q) => root.querySelector(q);
  const field = $('#sum'), pen = $('.floor').getContext('2d'), small = $('.heights').getContext('2d');
  const levels = new Uint8Array(SIDE * SIDE), level = (x, y) => levels[(y + HALF) * SIDE + x + HALF];

  function lay() {
    pen.clearRect(0, 0, SIDE * 4, SIDE * 4);
    pen.fillStyle = 'rgba(5,4,4,.86)'; pen.fillRect(0, 0, SIDE * 4, SIDE * 4);
    pen.fillStyle = '#e8e2d2';
    // Nothing, a knot, half a cross, a cross.
    levels.forEach((n, i) => {
      const x = i % SIDE * 4, y = Math.floor(i / SIDE) * 4;
      if (n) pen.fillRect(x + 1, y + 1, 1, 1);
      if (n > 1) { pen.fillRect(x, y + 2, 1, 1); pen.fillRect(x + 2, y, 1, 1); }
      if (n > 2) { pen.fillRect(x, y, 1, 1); pen.fillRect(x + 2, y + 2, 1, 1); }
    });
  }
  // The same numbers as heights, going round.
  const ask = clock(signal, $('[data-still]'), 20, (t) => {
    small.clearRect(0, 0, 88, 64);
    const c = Math.cos(t * 0.22), s = Math.sin(t * 0.22), far = 9;
    const at = (x, y) => { const X = x * c - y * s, Y = x * s + y * c; return [44 + X * 3.2, 38 + Y * 1.7 - level(x, y) * 2.4]; };
    for (const [ink, wide] of [['#050404', 3], ['#b87333', 1]]) {
      small.fillStyle = ink;
      for (let y = -far; y <= far; y++) for (let x = -far; x <= far; x++) {
        const p = at(x, y);
        if (wide > 1) { small.fillRect(Math.round(p[0]) - 2, Math.round(p[1]) - 2, 5, 5); continue; }
        if (x < far) line(small, ...p, ...at(x + 1, y));
        if (y < far) line(small, ...p, ...at(x, y + 1));
      }
    }
  });

  function read() {
    const said = $('.said .on'), text = field.value, own = Object.entries(FLOORS).find(([, [sum]]) => sum === text);
    root.querySelectorAll('[data-floor]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.floor === own?.[0])));
    try {
      const sum = understood(text), next = new Uint8Array(levels.length);
      for (let i = 0; i < next.length; i++) next[i] = sum(i % SIDE - HALF, Math.floor(i / SIDE) - HALF);
      levels.set(next);
      said.textContent = own ? own[1][1] : 'Yours. x and y are 0 in the middle; 0 is bare cloth, 3 a whole cross.';
      lay(); ask();
    } catch (error) { said.textContent = error instanceof RangeError ? 'That goes on for ever.' : error.message; }
  }
  const numbers = () => [...field.value.matchAll(/(?<![\w.])\d+(\.\d+)?/g)].map(m => ({ from: m.index, to: m.index + m[0].length, text: m[0] }));
  const choose = (n) => { if (n) field.setSelectionRange(n.from, n.to); };
  /** The number the caret is in or nearest to. */
  const chosen = () => { const at = field.selectionStart; return numbers().sort((a, b) => Math.max(a.from - at, at - a.to, 0) - Math.max(b.from - at, at - b.to, 0))[0]; };
  function change(n, by) {
    if (!n) return;
    const places = Math.min(10, (n.text.split('.')[1] ?? '').length), text = Math.max(0, Number(n.text) + by * 10 ** -places).toFixed(places);
    field.value = field.value.slice(0, n.from) + text + field.value.slice(n.to);
    choose({ from: n.from, to: n.from + text.length }); read();
  }
  function open(name) { field.value = FLOORS[name][0]; choose(numbers()[0]); read(); }

  field.addEventListener('input', read, { signal });
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') e.preventDefault();
    if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const n = chosen(), at = field.selectionStart;
    if (n && n.from <= at && at <= n.to) { e.preventDefault(); change(n, e.key === 'ArrowUp' ? 1 : -1); }
  }, { signal });
  // The field keeps the caret, so that what is selected can be seen to change.
  root.addEventListener('pointerdown', (e) => { if (document.activeElement === field && e.target.closest('[data-by],[data-next]')) e.preventDefault(); }, { signal });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.floor) open(b.dataset.floor);
    else if (b?.dataset.by) change(chosen(), Number(b.dataset.by));
    else if (b && 'next' in b.dataset) {
      const all = numbers();
      choose(all.find(n => n.from >= field.selectionEnd) ?? all[0]);
      if (matchMedia('(hover: hover)').matches) field.focus();
    }
  }, { signal });
  open('rings');
  return () => { stop.abort(); root.replaceChildren(); };
}
