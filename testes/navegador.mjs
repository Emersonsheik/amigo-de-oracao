// Percorre o fluxo completo num Chrome headless e falha com qualquer erro de console.
//   cd testes && npm i --no-save playwright-core && node navegador.mjs
// Com FOTOS=<pasta>, salva uma captura de cada tela. Com APP=<url>, testa o site publicado.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const APP = process.env.APP ?? new URL("../index.html", import.meta.url).href;
const FOTOS = process.env.FOTOS;
const erros = [];
const browser = await chromium.launch({ channel: "chrome" });

async function nova(opcoes = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, ...opcoes });
  const page = await ctx.newPage();
  page.on("console", m => m.type() === "error" && erros.push(m.text()));
  page.on("pageerror", e => erros.push(e.message));
  return page;
}
const foto = async (page, nome) => {
  if (!FOTOS) return;
  await page.waitForTimeout(1300); // deixa as animações de entrada terminarem
  await page.screenshot({ path: `${FOTOS}/${nome}.png`, fullPage: true });
};
const botao = (page, nome) => page.getByRole("button", { name: nome });
const semSobra = async page => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "a página vaza na horizontal");

// criar roda → painel → corrente
let page = await nova();
await page.goto(APP);
await foto(page, "01-inicio");
await botao(page, "Criar uma roda").click();
await botao(page, "Uma pessoa a mais").click();
await botao(page, "Uma pessoa a menos").click();
await page.fill("#palavra", "belém");
assert.equal(await page.inputValue("#palavra"), "BELEM");
await foto(page, "02-criar");
await botao(page, "Criar a roda").click();
assert.equal(await page.getAttribute(".codigo-gigante", "aria-label"), "Código da roda: BELEM12");
await page.waitForTimeout(1200);
await foto(page, "03-painel");
await botao(page, /Ver a corrente/).click();
assert.equal(await page.locator("tbody tr").count(), 12);
await foto(page, "04-corrente");
await botao(page, "← Painel").click();

// entrar: erros específicos, sem apagar o que foi digitado
await botao(page, /Pegar a minha frase/).click();
assert.equal(await page.inputValue("#codigo"), "BELEM12");
await page.fill("#numero", "13");
await botao(page, "Entrar").click();
assert.match(await page.textContent("#numero-erro"), /de 1 a 12/);
assert.equal(await page.inputValue("#numero"), "13");
await page.fill("#codigo", "BELEM99");
await botao(page, "Entrar").click();
assert.match(await page.textContent("#codigo-erro"), /99 pessoas/);
await page.fill("#codigo", "BELEM");
await botao(page, "Entrar").click();
assert.match(await page.textContent("#codigo-erro"), /letras seguidas/);
assert.equal(await page.inputValue("#codigo"), "BELEM");
await foto(page, "05-entrar-erro");

// envelope → frase
await page.fill("#codigo", "belem-12");
await page.fill("#numero", "4");
await botao(page, "Entrar").click();
await page.getByText("A sua frase está esperando").waitFor();
await page.waitForTimeout(900);
await foto(page, "06-envelope");
await botao(page, "Revelar minha frase").click();
await page.getByText("Você vai dizer").waitFor();
await page.waitForTimeout(1600);
await foto(page, "07-frase");
// segredo: na tela só aparecem o próprio número e o código; nenhum data- carrega número
const texto = (await page.locator("#app").innerText()).replaceAll("BELEM12", "").replace(/\b4\b/g, "");
assert.doesNotMatch(texto, /\d/, "a tela da frase mostra outro número");
assert.deepEqual(await page.$$eval("*", els => els.flatMap(e => [...e.attributes].filter(a => a.name.startsWith("data-") && /\d/.test(a.value)).map(a => a.name))), []);
await page.reload();
await page.getByText("Você vai dizer").waitFor();
// sair da roda apaga a frase deste celular
await botao(page, "Sair da roda").click();
await botao(page, "Criar uma roda").waitFor();
assert.equal(await page.getByText("Ver a minha frase").count(), 0);
assert.equal(await page.evaluate(() => localStorage.getItem("amigo-de-oracao")), null);

// link de convite + quem abre a roda
const k0 = await page.evaluate(() => quemComeca("BELEM12", 12));
page = await nova();
await page.goto(APP + "#r=BELEM12");
assert.equal(await page.inputValue("#codigo"), "BELEM12");
await page.fill("#numero", String(k0));
await botao(page, "Entrar").click();
await botao(page, "Revelar minha frase").click();
await page.getByText("Você abre a roda").waitFor();
await page.waitForTimeout(1600);
await foto(page, "08-frase-abre");
// reabrir pelo link volta para "Entrar na roda", com o código e sem o número
await page.reload();
assert.equal(await page.inputValue("#codigo"), "BELEM12");
assert.equal(await page.inputValue("#numero"), "");

// passar um celular só, com 3 pessoas
page = await nova();
await page.goto(APP);
await botao(page, "Passar um celular só").click();
for (let i = 0; i < 9; i++) await botao(page, "Uma pessoa a menos").click();
await botao(page, "Começar pela pessoa 1").click();
await foto(page, "09-vez-coberta");
for (let k = 1; k <= 3; k++) {
  await page.getByText(`pessoa ${k} de 3`).waitFor();
  if (k === 2) {
    await botao(page, "← Início").click();
    await page.getByText("Quer mesmo sair?").waitFor();
    if (FOTOS) await foto(page, "10-confirma-sair");
    await botao(page, "Continuar").click();
    assert.ok(await page.locator("#confirma").isHidden());
  }
  await botao(page, "Mostrar as minhas frases").click();
  if (k === 1) { await page.waitForTimeout(800); await foto(page, "11-vez"); }
  await botao(page, "Decorei, passar adiante").click();
}
await page.getByText("Todos já têm a sua frase").waitFor();
await foto(page, "12-fim");

// desfazer a roda: tira deste celular o painel e a frase dessa roda
page = await nova();
await page.goto(APP);
await botao(page, "Criar uma roda").click();
await page.fill("#palavra", "NATAL");
await botao(page, "Criar a roda").click();
await botao(page, /Pegar a minha frase/).click();
await page.fill("#numero", "1");
await botao(page, "Entrar").click();
await botao(page, "Revelar minha frase").click();
await botao(page, "← Início").click();
await botao(page, "Voltar ao painel da roda NATAL12").click();
await botao(page, "Desfazer a roda").click();
await foto(page, "15-desfazer");
await botao(page, "Manter").click();
assert.ok(await page.locator("#confirma-desfazer").isHidden());
await botao(page, "Desfazer a roda").click();
await botao(page, /^Desfazer$/).click();
await botao(page, "Criar uma roda").waitFor();
assert.equal(await page.locator(".atalhos").count(), 0, "sobrou atalho para a roda desfeita");
assert.deepEqual(await page.evaluate(() => [localStorage.getItem("amigo-de-oracao"), localStorage.getItem("amigo-de-oracao:anfitriao")]), [null, null]);

// tela estreita: código de 8 letras não vaza
page = await nova({ viewport: { width: 320, height: 640 } });
await page.goto(APP);
await botao(page, "Criar uma roda").click();
for (let i = 0; i < 24; i++) await botao(page, "Uma pessoa a mais").click();
await page.fill("#palavra", "GLORIA");
await botao(page, "Criar a roda").click();
await page.waitForTimeout(1200);
await semSobra(page);
await foto(page, "13-painel-320");
await botao(page, /Pegar a minha frase/).click();
await semSobra(page);
await foto(page, "14-entrar-320");

// movimento reduzido: coroa, folhas e número continuam visíveis
page = await nova({ reducedMotion: "reduce" });
await page.goto(APP);
await page.evaluate(() => localStorage.setItem("amigo-de-oracao", JSON.stringify({ codigo: "BELEM12", n: 12, k: 7, revelado: false })));
await page.reload();
await botao(page, "Revelar minha frase").click();
await page.getByText("Você vai dizer").waitFor();
const visivel = await page.evaluate(() => ({
  folhas: [...document.querySelectorAll(".coroa .folha path")].every(e => getComputedStyle(e).opacity === "1"),
  numero: getComputedStyle(document.querySelector(".num-coroa")).opacity,
  arco: getComputedStyle(document.querySelector(".coroa .arco")).strokeDashoffset
}));
assert.deepEqual(visivel, { folhas: true, numero: "1", arco: "0px" });

await browser.close();
assert.deepEqual(erros, [], "erros no console");
console.log("ok: fluxo completo sem erros de console");
