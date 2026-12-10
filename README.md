# À Mesa com Jesus — Amigo de Oração

Uma brincadeira de Natal para a roda da igreja, cada um no próprio celular. Cada pessoa recebe **metade de uma frase**
("Eu sou o miojo sem tempero."). Ela levanta e fala a sua metade em voz alta, e quem tiver a metade que completa
("Eu sou o tempero do seu miojo.") levanta e responde. **Quem completa a frase vai orar por quem falou.** Logo depois,
quem respondeu fala a própria frase, e assim a corrente segue até voltar a quem começou. Todo mundo ora por exatamente
uma pessoa e é orado por exatamente uma.

Site: https://emersonsheik.github.io/amigo-de-oracao/

## Como conduzir uma roda

1. Abra o site, toque em **Criar uma roda**, escolha quantas pessoas e a palavra. O app mostra o código, por exemplo `BELEM12`.
2. Toque em **Copiar o link da roda** e mande no grupo, ou dite o código.
3. Dê um número de 1 até o total para cada pessoa, sem repetir.
4. Cada um entra com o código e o seu número, abre o envelope e guarda a frase em segredo.
5. Quem recebeu **"Você abre a roda"** levanta e fala a sua frase. Quem completa responde e fala a própria frase em seguida.
6. Quando a corrente volta a quem começou, cada um ora pela pessoa cuja frase completou.

Quem conduz também joga: **Pegar a minha frase** no painel. **Ver a corrente** mostra quem ora por quem e pode ser
impressa, para socorrer quem ficar sem celular. Se só houver um celular, use **Passar um celular só**.

## Como funciona o sorteio sem servidor

Não há servidor nem banco de dados. O código da roda carrega tudo que o sorteio precisa: a palavra e o total de pessoas
(`BELEM12` = palavra `BELEM`, 12 pessoas). Cada celular transforma o código num número inicial e, a partir dele,
embaralha as frases e a ordem da corrente sempre do mesmo jeito. Por isso todos os aparelhos chegam ao mesmo resultado
sem conversar entre si, e a roda não começa no número 1 nem segue a numeração.

Quem abre o link da roda cai em **Entrar na roda**, com o código já preenchido, e digita o próprio número. Como o
sorteio é sempre o mesmo para o mesmo código, a pessoa recebe de novo a mesma frase. **Sair da roda**, embaixo da
frase, apaga a frase do celular; para voltar, basta entrar de novo com o código e o número. Quem digitou o código ou o
número errado toca em **Não é a minha roda**, na tela do envelope, e volta para Entrar com o código já preenchido.

## Como editar ou aumentar a lista de frases

As frases ficam no começo do `<script>` do `index.html`, na lista `FRASES`. Cada linha tem as duas metades escritas por
extenso:

```js
["Eu sou o café sem açúcar.", "Eu sou o açúcar do seu café."],
```

O total de frases é o limite de pessoas numa roda: para rodas maiores, acrescente linhas. Atenção: mudar a lista muda o
sorteio de todas as rodas. Não edite com uma roda já distribuída.

## Testes

Precisam do [Node.js](https://nodejs.org). Rode depois de mexer no baralho ou no código:

```bash
node testes/logica.mjs                 # o sorteio: todas as rodas de 2 até o tamanho do baralho
cd testes && npm i --no-save playwright-core && node navegador.mjs   # todas as telas no Chrome, sem erros de console
```

O teste de navegador usa o Google Chrome instalado no computador.

## Como publicar a sua própria cópia no GitHub Pages

1. Crie um repositório público no GitHub e envie o `index.html` (e este README).
2. No repositório, vá em **Settings → Pages**.
3. Em **Source**, escolha *Deploy from a branch*, a branch `main` e a pasta `/ (root)`, e clique em **Save**.
4. Depois de um ou dois minutos, o site fica em `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/`.

O `index.html` também funciona sozinho: dá para abrir o arquivo direto no navegador, sem publicar.

## Como rodar no computador, para os celulares do mesmo Wi-Fi

No Windows, dê dois cliques no `Iniciar.bat` (precisa do [Python](https://www.python.org)). Ele abre o app no navegador
e mostra o endereço, por exemplo `http://192.168.0.3:8000/`, que os celulares no mesmo Wi-Fi abrem. Se o Windows
perguntar, permita o Python na rede privada. Para parar, Ctrl+C na janela preta.
