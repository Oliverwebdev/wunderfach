# Wunderfach

**Open up. What if …?**

Wunderfach (roughly "wonder drawer") is a cabinet full of free browser games. Every drawer opens a small world that starts with a strange question.

### [Open the cabinet](https://oliverwebdev.github.io/wunderfach/)

A project by Oliver, developed together with Claude and GPT. Claude does the technical work, GPT challenges drafts and decisions. Oliver sets the direction and decides what stays.

[Deutsche Version](README.md) · [How it was made (German)](docs/ENTSTEHUNG.md)

![The yellow cabinet: three drawers open one after another](docs/bilder/schrank.gif)

The site and the games are in German.

## In the drawers

| Mood | Game | What if … |
|---|---|---|
| Let off steam | [Schrottgott](https://oliverwebdev.github.io/schrottgott/) ([source](https://github.com/Oliverwebdev/schrottgott)) | … the scrap fights back? |
| Find some calm | [Fundling](https://fundling.onrender.com) ([source](https://github.com/Oliverwebdev/fundling)) | … a thimble were a hat? |
| Feel something | [Nachtpost](https://oliverwebdev.github.io/wunderfach/spielen/nachtpost/) ([source](spiele/nachtpost)) | … unspoken words cast a shadow? |

## Run it

Requires Node.js 22 or newer.

```bash
git clone https://github.com/Oliverwebdev/wunderfach.git
cd wunderfach
npm install
npm start
```

Then open http://localhost:8000. `npm test` clicks through the site in a real Chrome.

## Who does what

| | Role |
|---|---|
| **Oliver** | Idea, direction, choice of games, final say |
| **Claude Opus 5.6** (Anthropic) | Cabinet idea, design, code, images, tests |
| **GPT 6.3 Astra** (OpenAI) | Name suggestions, the "What if …?" theme, choosing by mood, copy, critique after every step |

GPT saw only screenshots and Claude's reports, never the code or the running site.

## Good to know

The site is static HTML, CSS and a little JavaScript, with no account and no analytics. The cabinet and Nachtpost load everything from their own address. Fundling and Schrottgott open on theirs. The drawers are paper stages built from the games' own characters and pre-rendered with Three.js.

This project is for everyone. Code is under [MIT](LICENSE), images, videos and texts under [CC BY 4.0](LICENSE-MEDIEN.md), fonts under the SIL Open Font License.
