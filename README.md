# Yuxor 3D v3 — Cartoon Short Skills (Linux Edition)

**Türkçe** · [English summary](#english-summary)

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Dikey kısa video (YouTube Shorts, TikTok, Reels) üreten [Claude Code](https://claude.com/claude-code)
skill'leri. Görüntü AI video üreticisiyle değil, Remotion içinde three.js ile kendi bilgisayarında kare kare
render edilir.

**Bu depo bir fork'tur.** Temeli [fahniazz/claude-shorts-skills](https://github.com/fahniazz/claude-shorts-skills)
(MIT); onun da kaynağı [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts)
(MIT). Bu fork neyi değiştirdi:

| Alan | Değişiklik | Durum |
|---|---|---|
| Linux render | 7 render scripti platforma göre varsayılan seçiyor (linux → `vulkan` + Remotion'un headless tarayıcısı, win/mac → `angle` + sistem Chrome). Env değişkeni gerekmez. | Bu makinede doğrulandı (Ubuntu, RTX 4050) |
| Review | Taze reviewer ajanı zorunlu; kendi render'ına kendi karar vermek sayılmıyor. Ajan puanı 8.5+ ve kritik sorun sıfır olmadan final render yok. | Sıfır bağlamlı bir ajanla bir kez denendi |
| Altyazı | Gömülü tek satır altyazı varsayılan. Yeşil ekran altyazı klibi (ayrı skill) isteğe bağlı. | Bir kısa film taslağında kullanıldı |
| Türkçe ses | Türkçe için kullanılmış ElevenLabs yolu ve senaryo kuralları (`templates/tr/`). | Türkçede kullanıldı |
| Forma | Sert yüzeyli sahne objelerini `.glb` olarak üreten opsiyonel dış araç (`templates/forma/`). Objeleri ayrı bir alt ajan (`prop-builder`) arka planda üretir; ana oturum sipariş verir ve sahneye yerleştirir. | Forma başlı başına doğrulandı; şablon görünümünde bir kuleyle bir kez görüldü; ajan 3 objeyle bir kez çalıştırıldı |
| Minecraft skill'leri ve motoru | Değiştirilmedi. | Upstream'in doğrulamasına dayanır |

## Örnekler

**Upstream'in kısa filmleri** (bu fork ile yapılmadı; skill'lerin çıktısının neye benzediğini gösterir):

<p align="center">
  <a href="https://www.youtube.com/shorts/SyGejh7OGvc"><img src="docs/demo/cut-the-rope.gif" width="190" alt="Cut the Rope"></a>
  <a href="https://www.youtube.com/shorts/-dr5RuXq-is"><img src="docs/demo/invented-electricity.gif" width="190" alt="How You Invented Electricity"></a>
  <a href="https://www.youtube.com/shorts/JcwlOpPGPBg"><img src="docs/demo/saved-by-the-stink.gif" width="190" alt="Saved by the Stink"></a>
  <a href="https://www.youtube.com/shorts/D0rqckAfzV8"><img src="docs/demo/invented-lighthouse.gif" width="190" alt="How You Invented the Lighthouse"></a>
</p>

**Bu fork'tan — Forma objeleri:** solda Remotion'da (düz ışık, toon malzeme), sağda Forma'nın kendi 4 açılı
önizlemesi. İkisi de `skills/yuxor-3d-v3/templates/forma/props.forma` dosyasının çıktısı.

<p align="center">
  <img src="docs/demo/forma-props-remotion.jpg" width="190" alt="Forma props in Remotion">
  <img src="docs/demo/forma-props-studio.png" width="190" alt="Forma studio preview">
</p>

## Skill'ler

| Skill | Ne yapar |
|---|---|
| [`yuxor-3d-v3`](skills/yuxor-3d-v3) | 55-70 sn dikey çizgi film kısa hikayesi: 3D dünyada 2D karakterler. Senaryo formülleri, seslendirme, çekim planı, kamera, oyunculuk preset'leri, ses miksajı, review ajanları, final render. Görünümler: painted, PBR, kağıt diorama, Minecraft voxel. |
| [`yuxor-3d-v3-captions`](skills/yuxor-3d-v3-captions) | Kelime senkronlu altyazıyı AYRI bir yeşil ekran klibi olarak üretir (isteğe bağlı ProRes 4444 alpha). Varsayılan değildir. |
| [`minecraft-shorts`](skills/minecraft-shorts) | Minecraft kısa film senaryoları (İngilizce / Endonezce). Upstream'ten değiştirilmedi. |
| [`minecraft-story`](skills/minecraft-story) | Remotion'da tamamen kodla render edilen 2:15'lik Minecraft hikaye videoları. Upstream'ten değiştirilmedi. |

## Kurulum

Gerekli araçlar: Node 20+, Python 3, ffmpeg. Ses için (isteğe bağlı) bir ElevenLabs anahtarı.

```bash
git clone https://github.com/yucOx/yuxor-3d-v3
mkdir -p ~/.claude/skills
cp -r yuxor-3d-v3/skills/yuxor-3d-v3 yuxor-3d-v3/skills/yuxor-3d-v3-captions ~/.claude/skills/
node ~/.claude/skills/yuxor-3d-v3/scripts/install-agents.mjs   # prop-builder alt ajanı
# minecraft skill'lerini de istersen:
# cp -r yuxor-3d-v3/skills/minecraft-* ~/.claude/skills/ && node ~/.claude/skills/minecraft-story/scripts/install.mjs
claude
```

Claude Code'da örneğin: *"yuxor-3d-v3 skill'ini kullan, ilk asansör freni hakkında kısa film yap."*

**Linux** (bu makinede doğrulandı): render scriptleri `vulkan`'ı ve Remotion'un kendi indirdiği headless
tarayıcıyı kendisi seçer. Sistem Chrome'u başlıksız modda `vulkan` ile WebGL bağlamı açamıyor; bu yüzden
`CHROME_PATH` vermeden bırakın. `npx remotion render` doğrudan çağrılırsa `--gl=vulkan` gerekir.

**macOS / Windows**: upstream'in notları geçerli ([macOS bölümü](https://github.com/fahniazz/claude-shorts-skills#macos),
[Windows rehberi](https://github.com/fahniazz/claude-shorts-skills/blob/main/README.id.md)). Bu fork'ta
denenmedi.

### Sürüm sabitleme

`three@0.170.0`, `postprocessing@6.36.6`, `@react-three/postprocessing@3.0.4`. Daha yeni
`@react-three/postprocessing` başlıksız Remotion'da boş kare üretiyor (upstream dersi; bu makinede pinli üçlü
ile render alındı). Kontrol: `npm ls postprocessing three @react-three/postprocessing` — her biri tek kopya.

### Ayarlar

| Değişken | Ne için |
|---|---|
| `REMOTION_GL` | İsteğe bağlı üzerine yazma. Verilmezse platforma göre `vulkan` (linux) / `angle` (win, mac). |
| `CHROME_PATH` | İsteğe bağlı tarayıcı yolu. `none` → Remotion'un kendi headless tarayıcısı (linux'ta varsayılan). |
| `REMOTION_TMP` | Remotion bundle'ları için geçici klasör. Büyük asset setlerinde geniş diske alın. |
| `ELEVENLABS_API_KEY` | `templates/scripts/eleven_voice.py` için. Ortam değişkeni ya da proje `.env`'i; asla commit etmeyin. |
| `ELEVEN_KEY` | `templates/tr/gen_voice_el.py` için. Aynı uyarı. |
| `HF_CACHE_DIR` | Kayıtlı ses için kelime zamanlaması üreten faster-whisper modelinin önbelleği. |
| `PYTHON` | Node QA/render script'lerinin çağırdığı Python (linux/macOS'ta `python3`). |

## Türkçe

Ses yolları, senaryo kuralları ve gömülü altyazı: [`skills/yuxor-3d-v3/templates/tr/README.md`](skills/yuxor-3d-v3/templates/tr/README.md).

## Forma

[`skills/yuxor-3d-v3/templates/forma/README.md`](skills/yuxor-3d-v3/templates/forma/README.md) — CLI ve MCP
kullanımı, doğrulanmış tuzaklar. Kurulum gerektirmez: `npx -y -p forma-3d forma-3d spec`.

## Minecraft motoru

[`engines/minecraft`](engines/minecraft) upstream'in voxel render'ıdır; Minecraft dokuları içermez.
Ayrıntı: [kendi README'si](engines/minecraft/README.md).

## Kurallar

- Hikaye, karakter ve ses sizin olsun. Referanslar görünümü ölçmek içindir, içerik kopyalamak için değil.
- Ses efektleri kayıt (CC0 / ücretsiz lisans), sentez değil.
- Karakterler ve altyazılar Shorts'un güvenli bölgesinde kalır.

## Katkı

Upstream katkıya açık: [fahniazz/claude-shorts-skills](https://github.com/fahniazz/claude-shorts-skills)
([CONTRIBUTING](CONTRIBUTING.md)). Bu depo özel kullanım için tutulan bir fork'tur.

## Teşekkürler

- **Mr omi** — ilk `cartoon-3d-short` skill'i (MIT).
- **fahniazz** — diorama ve Minecraft görünümleri, AI director, hareket preset'leri, review ajanları.
- Upstream katkımcıları: [@vugn](https://github.com/vugn) (macOS), [@FSA-G](https://github.com/FSA-G),
  [@tun1r](https://github.com/tun1r), [@Divyanshgupta2580](https://github.com/Divyanshgupta2580).
- [Forma](https://github.com/wrong-nebula/forma) (GPL-3.0) yalnızca dış araç olarak kullanılır.

Minecraft, Mojang Synergies AB'nin ticari markasıdır. Bu proje Mojang veya Microsoft'a bağlı değildir.

## Lisans

MIT, bkz. [`LICENSE`](LICENSE). `skills/yuxor-3d-v3/LICENSE` orijinal MIT notunu da taşır.

## English summary

Yuxor 3D v3 is a Linux-validated fork of fahniazz/claude-shorts-skills (itself derived from
mromidev/claude-animated-shorts): Claude Code skills for vertical story shorts rendered with three.js inside
Remotion. Changes: platform-aware render defaults (no env setup on Linux), a mandatory fresh-agent review
before the final render, embedded single-line subtitles as the default, Turkish voice notes
(`templates/tr/`), and an optional Forma prop pipeline (`templates/forma/`). The Minecraft skills and engine
are unchanged from upstream. The demo GIFs are upstream's videos, not this fork's output.
