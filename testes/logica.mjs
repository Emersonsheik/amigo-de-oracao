// Testa o sorteio do index.html sem navegador:  node testes/logica.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync(process.argv[2] ?? new URL("../index.html", import.meta.url), "utf8");
const nucleo = html.match(/\/\/ ── núcleo[^\n]*\n([\s\S]*?)\/\/ ── fim do núcleo ──/)[1];
const ctx = vm.createContext({});
vm.runInContext(nucleo + "\nglobalThis.api = { FRASES, MAX, rodada, papel, quemComeca, leCodigo };", ctx);
const { FRASES, MAX, rodada, papel, quemComeca, leCodigo } = ctx.api;

const metadeB = fala => FRASES.find(f => f[0] === fala)[1];
const PALAVRAS = ["BELEM", "NATAL", "PAZ", "GLORIA", "LUZ"];
let rodas = 0;

assert.equal(new Set(FRASES.map(f => f[0])).size, MAX, "metades A repetidas no baralho");
assert.equal(new Set(FRASES.map(f => f[1])).size, MAX, "metades B repetidas no baralho");

for (const palavra of PALAVRAS) {
  for (let n = 2; n <= MAX; n++) {
    const codigo = palavra + n, { baralho, ordem } = rodada(codigo, n);
    rodas++;
    assert.deepEqual([...ordem].sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i + 1), `${codigo}: ordem não é permutação`);
    assert.equal(new Set(baralho).size, n, `${codigo}: frase repetida`);
    assert.equal(JSON.stringify(rodada(codigo.toLowerCase(), n)), JSON.stringify({ baralho, ordem }), `${codigo}: minúsculas mudam a rodada`);

    for (let k = 1; k <= n; k++) {
      const eu = papel(codigo, n, k);
      assert.notEqual(FRASES.findIndex(f => f[0] === eu.fala), FRASES.findIndex(f => f[1] === eu.resposta), `${codigo}/${k}: A e B da mesma frase`);
      assert.equal(papel(codigo, n, eu.completaMinha).resposta, metadeB(eu.fala), `${codigo}/${k}: o elo não fecha`);
      assert.equal(papel(codigo, n, eu.completaMinha).oroPor, k, `${codigo}/${k}: sem reciprocidade`);
      assert.notEqual(eu.oroPor, k, `${codigo}/${k}: ora por si mesmo`);
      assert.equal(eu.comeca, k === quemComeca(codigo, n));
    }

    // um ciclo só: de quemComeca, seguindo quem completa, visita todos e volta
    const inicio = quemComeca(codigo, n), vistos = new Set();
    let atual = inicio;
    do { assert.ok(!vistos.has(atual), `${codigo}: ciclo menor que a roda`); vistos.add(atual); atual = papel(codigo, n, atual).completaMinha; } while (atual !== inicio);
    assert.equal(vistos.size, n, `${codigo}: corrente não passa por todos`);
  }
}

for (const ok of ["belem12", "BELEM-12", " belem 12 ", "belém12"]) assert.deepEqual({ ...leCodigo(ok) }, { palavra: "BELEM", n: 12 }, `recusou ${ok}`);
for (const ruim of ["BELEM", "BELEM1", "BELEM99", "12", "", null]) assert.equal(leCodigo(ruim), null, `aceitou ${ruim}`);

// o embaralhamento da ordem funciona: em rodas de 12, ~1/12 começam no 1 e ~1/11 dos elos caem em k+1
const ALFA = "ABCDEFGHJKLMNPQRSTUVWXYZ";
let noUm = 0, emSeguida = 0;
const N = 400, n = 12;
for (let i = 0; i < N; i++) {
  const codigo = [0, 1, 2, 3].map(d => ALFA[Math.floor(i / 24 ** d) % 24]).join("") + n;
  if (quemComeca(codigo, n) === 1) noUm++;
  for (let k = 1; k <= n; k++) if (papel(codigo, n, k).completaMinha === k % n + 1) emSeguida++;
}
const pUm = noUm / N, pSeguida = emSeguida / (N * n);
console.log(`começa no 1: ${(pUm * 100).toFixed(1)}%   elo em k+1: ${(pSeguida * 100).toFixed(1)}%`);
assert.ok(pUm > .03 && pUm < .15, "a corrente começa no 1 com frequência fora do esperado");
assert.ok(pSeguida > .05 && pSeguida < .14, "o elo cai em k+1 com frequência fora do esperado");

console.log(`ok: ${rodas} rodas (n de 2 a ${MAX}, ${PALAVRAS.length} códigos) e leCodigo`);
