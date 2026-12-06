# Marcas de terceiros usadas no site

São as marcas oficiais, não desenhos aproximados. O `build-site.py` lê esta
pasta e inlina os SVG — **não há SVG cravado no código**. Para trocar um ícone,
solte o arquivo novo aqui e rode o build.

## De onde vieram

| arquivo | origem | licença | cor |
|---|---|---|---|
| `openai.svg` | Lobe Icons `openai.svg` | MIT | `currentColor` — o build pinta de branco, que é a versão da OpenAI para fundo escuro |
| `claude.svg` | Lobe Icons `claude-color.svg` | MIT | `#D97757`, o laranja da marca |
| `gemini.svg` | Lobe Icons `gemini-color.svg` | MIT | azul `#3186FF` com os gradientes verde/vermelho/amarelo do Google |
| `whatsapp.svg` | Simple Icons `whatsapp.svg` | CC0-1.0 | glifo puro; o build pinta conforme o fundo |

- **Lobe Icons** — https://github.com/lobehub/lobe-icons
  `@lobehub/icons-static-svg@1.94.0`, baixados de
  `https://unpkg.com/@lobehub/icons-static-svg@latest/icons/<nome>.svg` em 23/08/2026
- **Simple Icons** — https://github.com/simple-icons/simple-icons
  `simple-icons@16.28.0`, baixado de
  `https://unpkg.com/simple-icons@latest/icons/whatsapp.svg` em 23/08/2026

## Sobre usar marca dos outros

Uso nominativo: os selos dizem *sobre o que a Mobspot constrói*, e o glifo do
WhatsApp diz *por onde falar com a gente*. Nenhum sugere patrocínio ou parceria
oficial — é o mesmo caso de um "funciona com". Legítimo enquanto a marca não for
alterada nem usada como logo nosso.

Por isso os arquivos entram **sem redesenho**: o build ajusta tamanho, cor de
preenchimento e prefixa os `id` dos gradientes. Nunca o traço.
