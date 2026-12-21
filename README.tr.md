# Yuxor 3D

**Türkçe** · [English](README.md) · [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Yuxor 3D**, [Claude Code](https://claude.com/claude-code) için dikey çizgi film hikayeleri üreten bir skill
paketidir: 55-70 saniyelik Shorts / TikTok / Reels videoları, üç boyutlu bir dünyada iki boyutlu karakterler,
kalın mürekkep konturlar, kayan kameralar, seslendirme, müzik ve ses efektleri.

Görüntü bir video üretici modelden gelmez. Her kare, Remotion içinde three.js ile kendi bilgisayarında çizilir;
film bir klip değil, düzenlenebilen bir Remotion projesidir.

<img src="docs/demo/ours/goddard-tr.jpg" alt="Yuxor 3D v3 ile yapılan ilk tam filmden dört kare" width="100%">

*"Ay Profesörü — Goddard vs New York Times": Yuxor 3D v3 ile yapılan ilk tam film. 80 saniye, 1440x2560,
Türkçe seslendirme ve gömülü altyazı; İngilizce sürümü de üretildi. Objeler `prop-builder` ajanına
sipariş edildi: V-2, Nell, Satürn V, teleskop ve fırlatma kulesi Forma ile üretildi.*

## Bu depoyla yapılan filmler

**"Ay Profesörü" (v3, Türkçe, 80 saniye).** Kalkış anı ve filmin tamamı:

<img src="docs/demo/ours/goddard-liftoff.gif" width="180" alt="Satürn V'nin kalkışı">
[Filmin tamamı, 540p, 4 MB](docs/demo/ours/goddard-tr.mp4)

**"Kesilmiş İpin Dersi" (v3, Türkçe, 72 saniye).** Diorama görünümüyle yapıldı — bu deponun hiç denemediği
bir tarz. Halat kesilip frenin tuttuğu an ve filmin tamamı:

<img src="docs/demo/ours/otis-tr.jpg" width="100%" alt="Otis kısa filminden, diorama görünümünde dört kare">

<img src="docs/demo/ours/otis-drop.gif" width="180" alt="Halatın kesilmesi ve frenin tutması">
[Filmin tamamı, 540p, 4 MB](docs/demo/ours/otis-tr.mp4)

**"Ay'ın Kralı" (skill + Codex, Türkçe, 62 saniye).** Apollo 15'in çekiç-tüy deneyi, Ay'da koşan bir
yarış olarak anlatıldı; Codex ile, v3 hattının tamamı kullanılarak yapıldı: Goddard kompozisyonu ve rail
rig'i, üç prop-builder objesi (taç, işaret feneri, testere), FX kapısı, bir bağımsız inceleme turu ve yerel
Ahenk Cep sesi. Beraberlik anı ve filmin tamamı:

<img src="docs/demo/ours/ayin-krali.jpg" width="100%" alt="Ay'ın Kralı'ndan, Ay'daki yarıştan dört kare">

<img src="docs/demo/ours/ayin-krali-drop.gif" width="180" alt="Çekiç ve tüy aynı anda yere değiyor">
[Filmin tamamı, 540p, 4 MB](docs/demo/ours/ayin-krali-tr.mp4)

**"Gökten Kedi Yağdı" (skill + Codex, Türkçe, 67 saniye).** Operation Cat Drop'un (Sarawak, 1960) anlatımı: fare
istilasına karşı paraşütle indirilen kediler; efsanedeki 14.000 kedi ile dönemin gazetelerindeki 23 kedi. Codex
ile, boyalı görünümde Goddard şablonu üzerinde yapıldı: şablonun çizgi, lens, renk ve altyazı bileşenleri, dört
prop-builder objesi (sandık, kargo uçağı, fare kapanı, kulübe), FX kapısı, iki bağımsız inceleme turu ve yerel
Ahenk Cep sesi. Sandığın inişi ve filmin tamamı:

<img src="docs/demo/ours/catdrop.jpg" width="100%" alt="Gökten Kedi Yağdı'dan dört kare: paraşütle indirilen kediler">

<img src="docs/demo/ours/catdrop-landing.gif" width="180" alt="Sandık paraşütle yere iniyor">
[Filmin tamamı, 540p, 5 MB](docs/demo/ours/catdrop-tr.mp4)

**"Vasa · Yarım Kalan Deney" (skill + Codex, Türkçe, 60 saniye).** İsveç savaş gemisi Vasa'nın 1628'de batışı:
rıhtımda yarıda kesilen deneme, on yelkenden dördüyle çıkan sefer, açık kalan top kapakları ve kimsenin ceza
almadığı bir soruşturma. Codex ile, Goddard makinesi üzerinde yapıldı: kodla kurulan kahraman obje (48 m'lik
kalyon, three.js işlevi olarak), anlatım bölümüyle kurulan tek dünya ve çalışma anında çizilen kalabalık. İngilizce
sürümü de yapıldı. Geminin batışı ve filmin tamamı:

<img src="docs/demo/ours/vasa.jpg" width="100%" alt="Vasa'dan dört kare: güvertede koşanlar, kaptan ve amiral, top güvertesine giren su, soruşturma">

<img src="docs/demo/ours/vasa-sinking.gif" width="180" alt="Vasa yana yatıyor ve batıyor">
[Filmin tamamı, 540p, 4 MB](docs/demo/ours/vasa-tr.mp4)

**"Avustralya Kuşlara Nasıl Yenildi" (skill + Codex, Türkçe, 63 saniye).** 1932'deki Emu Savaşı: ordu 20 bin emuya
karşı iki makineli tüfekle gönderildi; askerler nişan aldığında bölünen sürü, tutukluk yapan tüfek, engebeli
arazide kamyonla kovalamaca ve geri çekilme. Codex ile, rail şablonu üzerinde yapıldı: askerler ve çiftçi
`toon.ts` ile çizilip rail rig'iyle hareket ediyor; emu ile tavşan filmin kendi çizimi, Lewis tüfeği Forma ile
modellendi; kamyon, değirmen ve çit three.js ile kuruldu. İngilizce sürümü de yapıldı. Kamyonla kovalamaca ve
filmin tamamı:

<img src="docs/demo/ours/emu.jpg" width="100%" alt="Emu Savaşı filminden dört kare: emu ile asker, çiftlikteki sürü, makineli tüfekler, final">

<img src="docs/demo/ours/emu-truck.gif" width="180" alt="Üzerine tüfek takılı kamyon buğdayın arasında emuyu kovalıyor">
[Filmin tamamı, 540p, 5 MB](docs/demo/ours/emu-tr.mp4)

## Neden kod ile render

- **Kelimeye kilitli zamanlama.** Her kamera hareketi anlatıcının söylediği bir kelimeye bağlıdır. Seslendirme
  değişirse çekim planı onu izler.
- **Deterministik.** Aynı kod ve aynı seslendirme aynı videoyu verir. Tek bir kelimeyi, tek bir ışığı ya da tek
  bir objeyi değiştirip yeniden render edebilirsin.
- **Başlangıçtan itibaren kendi üretimin.** Hikaye, karakterler ve ses senaryoda başlar; şablonlar yalnızca
  görünümü ve iş akışını getirir.

## Nasıl çalışır

```mermaid
flowchart LR
    A["Hikaye ve kaynaklar"] --> B["Senaryo"]
    B --> C["Seslendirme ve kelime zamanları"]
    C --> D["Çekim planı"]
    D --> E["Dünya ve karakterler"]
    D --> F["Objeler: Forma + prop-builder"]
    E --> G["Görüntü işleme"]
    F --> G
    G --> H["Müzik ve efektler"]
    H --> I["İnceleme: taze ajanlar"]
    I --> J["2K dikey render"]
```

### Bir kısa film nasıl yapılır

1. **Hikaye ve kaynaklar.** Tek bir şaşırtıcı gerçek öykü, fiziksel bir neden-sonuç ile. Senaryodaki her iddia
   `sources.md` dosyasında açılabilir bir kaynak satırı bulur.
2. **Senaryo.** Her cümle bir beat. Formül: kanca, tırmanış, "nedenini" açıklayan günlük bir benzetme, ders ve
   geri dönüş.
3. **Seslendirme.** Anlatıcı kaydı ve kelime zamanlamaları (`words.json`). Ses ElevenLabs'ten ya da kendi
   çalıştırdığınız yerel bir TTS sunucusundan/CLI'dan gelebilir; zamanlamalar motorun kendi timestamp'inden, yerel
   bir hizalayıcıdan (faster-whisper ya da whisper.cpp) veya seslendirme servisinin karakter hizalamasından gelir.
   Sayılar seslendirilecek metinde yazıyla yazılır; altyazıda rakam görünür.
4. **Çekim planı.** `story.ts` her çekimi bir kelimeye bağlar: kesmeler, kaymalar, odak derinliği, sarsıntılar.
5. **Dünya ve karakterler.** Setler three.js geometrisi ve kodla boyanmış dokularla kurulur. Karakterler çalışma
   anında Canvas 2D ile çizilir ve sahnede ışık alan kartlar olarak durur.
6. **Objeler.** Sert yüzeyli kahraman objeleri ve set mobilyaları Forma ile ayrı bir alt ajan tarafından üretilir.
7. **Görüntü işleme.** Mürekkep konturu, odak derinliği, parlama, ton eşleme ve renk düzeni.
8. **Ses tasarımı.** Anlatıcının altına çekilen özgün müzik, kare numarasına yazılmış ses efektleri.
9. **İnceleme.** Otomatik kapılar ve filmin yaratıcısı olmayan taze inceleme ajanları. Geçme notu 8.5/10.
10. **Render ve teslim.** 1440x2560, 30 fps; altyazı dosyası ve ses parçalarıyla birlikte.

## Bu depo ne ekledi

Yuxor 3D bir fork'tur. Temeli ve iş akışının büyük bölümü upstream'den gelir (bkz. [Temeller ve
lisanslar](#temeller-ve-lisanslar)). Bu deponun katkısı:

| Alan | Değişiklik |
|---|---|
| Linux render | Render scriptleri platforma göre varsayılan seçiyor: Linux'ta `vulkan` ve Remotion'un kendi headless tarayıcısı, Windows ve macOS'ta `angle` ve sistem Chrome. Ortam değişkeni gerekmez. Final render önce dört sekme dener, render ya da FX kontrolü düşerse tek sekmeye döner. |
| İnceleme | Filmi yapan oturum kendi render'ına kendi karar veremez. Taze bir inceleme ajanı puanlamadan final render yapılamaz. |
| Altyazı | Gömülü tek satır altyazı varsayılan. Yeşil ekran altyazı klibi ayrı bir skill olarak isteğe bağlı. |
| Türkçe | Türkçe için kullanılmış seslendirme yolu ve senaryo kuralları. |
| Forma | Sert yüzeyli objeleri `.glb` olarak üreten dış modelleme aracı; obje kütüphanesi ve CLI ile MCP kullanımı. |
| `prop-builder` ajanı | Objeleri arka planda üreten alt ajan: sipariş alır, kaynak dosyayı, modeli ve önizlemeyi teslim eder. |

## Objeler: Forma ve `prop-builder` ajanı

[Forma](https://github.com/wrong-nebula/forma), kısa bir "pipe" diliyle sert yüzeyli nesneler modeller ve
`.glb` yazar. Animasyon, malzeme ve ışık getirmez; üç boyutlu sahnede hareket eden her şey bu deponun
şablonlarında kalır. Forma yalnızca dış araç (komut satırı) olarak kullanılır.

```text
# 1900 dönemi optik mikroskobunun kolu (kısaltılmış); birim cm
_arm = tube([(0,11.0,26.0), (0,10.8,28.5), (0,10.0,30.6), (0,8.6,32.0)], r=1.9)
```

1. **Sipariş.** Ana oturum her obje için kısa bir brief yazar: ne olduğu, gerçek boyutu, ayrı parçalar, ön yüz,
   kamera mesafesi ([`BRIEF.md`](skills/yuxor-3d-v3/templates/forma/BRIEF.md)).
2. **Üretim.** `prop-builder` ajanı arka planda çalışır ve her obje için pipe kaynağını, `.glb` dosyasını ve
   dört açılı önizlemeyi teslim eder. Objeyi sahneye koymaz, malzeme seçmez.
3. **Montaj.** Ana oturum objeyi yükler, görünümün malzemesini verir ve kahraman obje için altı açılı kontrol
   çeker. Bu sırada senaryo ve çekim planı yazılmaya devam eder.
4. **Kütüphane.** Genel kullanımlık objeler depoda birikir; sonraki filmler aynı kavanozu yeniden üretmez.

<p align="center">
  <img src="docs/demo/ours/prop-builder-props.jpg" width="49%" alt="prop-builder ajanının ürettiği üç obje"><img src="docs/demo/forma-colour-hints.jpg" width="24%" alt="Renk rolleriyle yüklenen Forma objesi">
</p>

*Solda `prop-builder`ın ilk çalıştırmasında ürettiği objeler (mikroskop, tabure, gazyağı lambası). Sağda bir
Forma objesi, betiğindeki renk rolleriyle Remotion'da.*

Kütüphanedeki hazır objeler: petri kabı, kavanoz, tepsi, mikroskop, tabure, gazyağı lambası, ahşap sandık,
sokak lambası, kedi sandığı, kargo uçağı, fare kapanı, kazık ev, ikaz feneri, taç, el testeresi, Lewis tüfeği
([`templates/forma/library`](skills/yuxor-3d-v3/templates/forma/library)). Çok parçalı beş örnek
betik de Apache-2.0 lisansıyla depoda durur.

<details>
<summary>Forma ile başka neler modellenebilir (topluluktan 20 obje)</summary>

<img src="docs/demo/forma-community-props.jpg" width="100%" alt="nexu-io/opengame deposundaki 20 Forma objesi">

Bu objeler [nexu-io/opengame](https://github.com/nexu-io/opengame) deposundan (Apache-2.0) ve bu depo ile
üretilmedi. Hepsi `forma-3d` 0.4.5 ile hatasız derlenir.
</details>

## Kurulum

Gerekli araçlar: Node 20+, Python 3.10+, ffmpeg ve boşta en az 10 GB disk. Linux'ta Chrome kurulu olmasa da
olur: Remotion kendi headless tarayıcısını indirir.

```bash
git clone https://github.com/yucOx/yuxor-3d-v3
mkdir -p ~/.claude/skills
cp -r yuxor-3d-v3/skills/yuxor-3d-v3 yuxor-3d-v3/skills/yuxor-3d-v3-captions ~/.claude/skills/
claude
```

Skill'ler oturum açılırken okunur; kurulumdan sonra yeni oturum başlat. `prop-builder` alt ajanı ayrıca
kurulmaz: skill onu her oturumda kendi başlatır.

Forma ayrı kurulmaz: ilk kullanımda `npx -y -p forma-3d ...` ile gelir. Seslendirme ElevenLabs (isteğe bağlı
anahtar) ile ya da kendi çalıştırdığınız yerel bir TTS sunucusu/CLI ile yapılır (bkz. [Ayarlar](#ayarlar)). Ses
script'leri numpy ve ffmpeg ister; yerel kelime hizalaması için isteğe bağlı Python paketleri
`templates/scripts/requirements-voice.txt` dosyasında listelenir.

## Kullanım

Claude Code'da şöyle de:

> yuxor-3d-v3 skill'ini kullan, Broughton köprüsünün çöküşü hakkında Türkçe bir kısa film yap.

Skill önce hikayeyi ve kaynakları getirir, senaryoyu onayına sunar, sonra seslendirmeden render'a kadar olan
zinciri izler. Objeler gerekiyorsa film boyunca `prop-builder` ajanıyla arka planda üretilir.

Hazır şablonlar (`skills/yuxor-3d-v3/templates/`):

| Şablon | Görünüm |
|---|---|
| `goddard` | Varsayılan ve yeni filmler için başlangıç noktası. Bu deponun ilk tam filmi: Forma objeleri sahneye bağlı, rakam altyazı, iki dilli düzen. |
| `catdrop` | "Gökten Kedi Yağdı": Goddard makinesi üzerinde yapılan ikinci film (Codex ile). Kodla kurulan açık dünya, çalışma anında çizilen karakterler, JSON dosyasında çekim planı. |
| `vasa` | "Vasa · Yarım Kalan Deney", catdrop köprüsü üzerinde yapılan film (Codex ile, Türkçe ve İngilizce): kodla kurulan kahraman obje (48 m'lik kalyon, three.js işlevi olarak), anlatım bölümüyle kurulan tek dünya, çalışma anında çizilen kalabalık. |
| `emu` | "Avustralya Kuşlara Nasıl Yenildi": rail makinesi üzerinde yapılan film (Codex ile, Türkçe ve İngilizce): rail rig'iyle hareket eden karakterler, klon kartlardan sürü, JSON dosyasında çekim planı, statik dizilere paketlenmiş Forma objesi. |
| `rail`, `bridge`, `palace` | Upstream'in şablonları. Aynı boyalı görünüm ve aynı makine, farklı filmler ve setler (ray hattı; nehir köprüsü; saray ve gece sahneleri). |
| `court`, `diorama` | PBR görünüm: dünya konturu yok, HDRI ışık; diorama kâğıt kesimi karakterlerle maket dünya. |

## Depo düzeni

```text
yuxor-3d-v3/
├─ skills/
│  ├─ yuxor-3d-v3/                 # ana skill
│  │  ├─ SKILL.md                  # ajanın okuduğu giriş: iş akışı, kurallar, yönlendirmeler
│  │  ├─ agents/prop-builder.md    # Forma ile obje üreten alt ajan
│  │  ├─ bible/                    # görünüm, karakter, ortam ve kamera kuralları
│  │  ├─ references/               # iş akışı, render, ses, kalite güvencesi, yönetmen planı
│  │  ├─ presets/                  # hareket preset'leri ve inceleme rubriği
│  │  ├─ scripts/install-agents.mjs
│  │  └─ templates/
│  │     ├─ goddard/                 # ilk tam film; yeni filmler için başlangıç noktası
│  │     ├─ catdrop/                  # Goddard makinesi üzerinde yapılan ikinci film
│  │     ├─ vasa/                    # kodla kurulan kahraman obje; anlatım bölümüyle kurulan tek dünya
│  │     ├─ emu/                     # rail rig'iyle hareket eden karakterler; JSON dosyasında çekim planı
│  │     ├─ rail/ bridge/ palace/ court/ diorama/   # upstream'in film şablonları
│  │     ├─ forma/                 # obje üretimi: komutlar, örnekler, kütüphane, yükleme bileşeni
│  │     ├─ tr/ tr-subtitle/       # Türkçe ses notları ve gömülü altyazı bileşeni
│  │     └─ audio/ scripts/        # ses ve render scriptleri
│  ├─ yuxor-3d-v3-captions/        # isteğe bağlı yeşil ekran altyazı klibi
│  └─ minecraft-*/                 # upstream'den değiştirilmeden
├─ engines/minecraft/              # upstream'in voxel motoru, değiştirilmedi
└─ docs/demo/                      # bu dosyadaki görseller
```

Minecraft skill'leri ve motoru upstream'ten değiştirilmeden taşındı; bu depoda denenmedi.

## Temeller ve lisanslar

| Katman | Kaynak | Lisans |
|---|---|---|
| Üç boyutlu sahne | [three.js](https://threejs.org/) 0.170 | MIT |
| Video altyapısı | [Remotion](https://www.remotion.dev/) 4 ve React | Bireyler ve üç kişeye kadar şirketler için ücretsiz; daha büyük şirketler için [ücretli şirket lisansı](https://www.remotion.dev/docs/license/pricing) |
| Skill'in kökeni | [fahniazz/claude-shorts-skills](https://github.com/fahniazz/claude-shorts-skills), onun da kaynağı [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) | MIT |
| Obje modelleme | [Forma](https://github.com/wrong-nebula/forma), yalnızca komut satırı üzerinden | GPL-3.0; bu depoya dağıtılmaz |
| Örnek objeler | [nexu-io/opengame](https://github.com/nexu-io/opengame)'dan beş betik | Apache-2.0 |
| Seslendirme (isteğe bağlı) | ElevenLabs ya da kendi çalıştırdığınız yerel TTS modeli | ElevenLabs ticari; yerel modelin kendi lisansı: Ahenk/Ahenk Cep/Pocket TTS Turkish CC-BY-4.0, Trendyol-TTS MIT metadata, Qwen3 Türkçe/FreyaTTS-small Apache-2.0, XTTS-v2 ticari değil, Piper motoru GPL-3.0, Chatterbox MIT, Kokoro Apache-2.0 |

İş akışının büyük bölümü, görünüm ölçümleri, inceleme sistemi ve Minecraft bölümleri upstream'den gelir. Bu
deponun kendi katkısı [yukarıdaki tabloda](#bu-depo-ne-ekledi).

## Doğrulanma durumu

| Doğrulandı | Henüz doğrulanmadı |
|---|---|
| Bu sürümle baştan sona tam bir film ("Ay Profesörü", Türkçe ve İngilizce), 2K render dahil | Ana oturumun objeleri kendiliğinden `prop-builder`a sipariş etmesi: ilk filmde kullanıcı isteyince başladı |
| Linux'ta render (Ubuntu, RTX 4050; ortam değişkeni gerekmeden) | macOS ve Windows (upstream denedi, bu depo denemedi) |
| Diorama görünümünde ikinci tam film ("Kesilmiş İpin Dersi" / Otis 1854) — bu depoda hiç denmemiş bir tarz; N8AO + HDRI başlıksız 2K render | |
| Zorunlu inceleme: sıfır bağlamlı bir ajanla bir kez; her iki filmde taze inceleme ajanlarıyla | |
| Türkçe seslendirme, gömülü altyazı ve sayıların yazıyla söylenmesi (iki filmde) | |
| `{{yazıyla|rakam}}` sayı belirteçlerinin gerçek sesle uçtan uca doğrulanması (Otis filminde) | |
| Skill'in Claude Code dışında çalışması: "Ay'ın Kralı" Codex ile, v3 hattının tamamında (Goddard kompozisyonu, rail rig, Forma objeleri, FX kapısı) | |
| `catdrop` şablonu ("Gökten Kedi Yağdı", Codex ile yapıldı): README'sindeki adımlarla boş bir klasörde kuruldu; dört kare filmin kendi projesiyle bayt bayt aynı | |
| `vasa` şablonu ("Vasa", Codex ile yapıldı): README'sindeki adımlarla boş bir klasörde kuruldu; 21 kare filmin kendi projesiyle bayt bayt aynı, obje önizlemesi ve miksajı filmininkini aynen üretiyor | |
| `emu` şablonu ("Avustralya Kuşlara Nasıl Yenildi", Codex ile yapıldı): README'sindeki adımlarla boş bir klasörde kuruldu; 26 Türkçe ve 13 İngilizce kare filmin kendi projesiyle bayt bayt aynı, obje derlemesi filmin Lewis modelini aynen üretiyor | |
| Teslim edilmiş bir filmde yerel Türkçe ses: Ahenk Cep + Ahenk (CC-BY-4.0), belirteçler yerel motora da çözüldü | |
| Belgesel müziği, CC0 efekt kayıtları ve ducking'li miksaj (her iki filmde) | |
| Forma objeleri iki görünümde: çizgi film görünümünde bir kule; ilk filmde roketler ve fırlatma kulesi, Otis filminde diorama görünümünde platform, variller, sandık ve diğerleri | |
| `prop-builder`: ajan tipi kayıtlı olmadan iki obje; ilk film için beş, ikinci film için altı obje | |
| Yerel ses (Linux, RTX 5060): Piper Türkçe, `command` motoruyla faster-whisper `small` ve whisper.cpp `small`; Kokoro-FastAPI (Docker, CPU), OpenAI-uyumlu motorla `/dev/captioned_speech` timestamp'leri ve `--timestamps-json`; `{{yazıyla|görünen}}` belirteçli tablo ve satır senaryoları; aynı hatla Türkçe modeller (Ahenk ve Ahenk Cep 34/34 kelime, Trendyol-TTS ve Qwen3 Türkçe 33/34, Qwen3 Tiny cümlelere bölününce 33/34, Pocket TTS Turkish 32/34, FreyaTTS-small 25/34); tam uzunlukta 237 kelimelik okumalar: **Chatterbox Multilingual V3**, **XTTS-v2** ve **Fish Audio S2-Pro** (ortak referans ses; 20 satırlık birleştirme; ASR kontrolü) — [model sayfası](skills/yuxor-3d-v3/references/TTS_MODELS.md) | `gen_voice.py --engine elevenlabs` yolu yerel bir sahte yanıtla denendi, canlı hesapla değil (anahtar yok); macOS/Windows yerel yolları denenmedi |

Son deneme filminin kareleri: [Forma ile yapılmış kule, çizgi film görünümünde](docs/demo/ours/eiffel-smoke-test.jpg)
solda; şablonun karakteri sağda.

## Ayarlar

| Değişken | Ne için |
|---|---|
| `REMOTION_GL` | İsteğe bağlı üzerine yazma. Verilmezse platforma göre `vulkan` (Linux) ya da `angle` (Windows, macOS). `swangle` WebGL'i CPU'da çizer (yavaş; yalnız önizleme). |
| `CHROME_PATH` | İsteğe bağlı tarayıcı yolu. `none` → Remotion'un kendi headless tarayıcısı (Linux'ta varsayılan). |
| `REMOTION_TMP` | Remotion'un geçici klasörü. Büyük asset setlerinde geniş diske alın. |
| `ELEVENLABS_API_KEY` | `templates/scripts/eleven_voice.py` ve `gen_voice.py --engine elevenlabs` için. Ortam değişkeni ya da proje `.env` dosyası; asla commit etmeyin. |
| `ELEVEN_KEY` | Aynı ElevenLabs anahtarının `gen_voice.py` tarafından kabul edilen diğer adı. |
| `VOICE_ENGINE` | `elevenlabs`, `openai` ya da `command`; verilmezse yerel yapılandırma varsa yerel, yoksa ElevenLabs. |
| `LOCAL_TTS_URL` | OpenAI-uyumlu yerel TTS taban URL'si, örn. `http://127.0.0.1:8880/v1`. |
| `LOCAL_TTS_MODEL` / `LOCAL_TTS_VOICE` | O sunucunun model ve ses adları (örn. `kokoro` / `af_heart`). |
| `LOCAL_TTS_API_KEY` | Yerel sunucu için isteğe bağlı Bearer anahtarı. |
| `LOCAL_TTS_CAPTIONS_URL` | Kelime timestamp'i döndüren isteğe bağlı captioned endpoint (Kokoro: `/dev/captioned_speech`). |
| `LOCAL_TTS_CMD` | `command` motoru için komut şablonu, örn. `piper -m voice.onnx -f {out}`. |
| `VOICE_LANGUAGE` / `VOICE_ALIGN` | Varsayılan dil kodu ve hizalayıcı (`auto`, `backend`, `faster-whisper`, `whisper.cpp`). |
| `WHISPER_MODEL` / `WHISPER_DEVICE` / `WHISPER_COMPUTE_TYPE` | faster-whisper hizalama ayarları (varsayılan `small`, `cpu`, `int8`). |
| `WHISPER_ALIGNER` | `words_from_voice.py` hizalayıcısı: `faster-whisper` (varsayılan) ya da `whisper.cpp`. |
| `WHISPER_CPP_BIN` / `WHISPER_CPP_MODEL` | `--align whisper.cpp` için binary ve ggml model. |
| `PYTHON` | Node QA ve render script'lerinin çağırdığı Python (Linux ve macOS'ta `python3`). |

## Sorun giderme

- **Linux'ta WebGL bağlamı açılmıyor.** Başlıksız Chrome `angle` ve `swiftshader` ile bağlam açamıyor. Skill'in
  render scriptleri `vulkan`'ı kendisi seçer; `npx remotion render` doğrudan çağrılırsa `--gl=vulkan` verin.
- **Sistem Chrome'u çöküyor.** Linux'ta `CHROME_PATH` vermeden bırakın; Remotion kendi headless tarayıcısını
  kullanır.
- **Boş kareler.** `three@0.170.0`, `postprocessing@6.36.6` ve `@react-three/postprocessing@3.0.4` sabit
  kalsın. Daha yeni `@react-three/postprocessing` başlıksız Remotion'da boş kare üretiyor. Kontrol:
  `npm ls postprocessing three @react-three/postprocessing` (her biri tek kopya).
- **Yerel TTS sunucusuna erişilemiyor.** Sunucuyu başlatın ve `LOCAL_TTS_URL`'yi kontrol edin;
  `gen_voice.py --list-voices` OpenAI-uyumlu sunucunun seslerini listeler. Bağlantı reddi mesajı denediği URL'yi
  yazar.
- **faster-whisper Python 3.14'e kurulmuyor ya da `metadata_errors` veriyor.** Tekerlekleri geriden geliyor. Ses
  script'lerini Python 3.12 venv'inde çalıştırın (`uv venv --python 3.12`). Güncel sürümlerde `av<16` sabitleyin
  (`templates/scripts/requirements-voice.txt`) ya da Python paketi gerektirmeyen `--align whisper.cpp` kullanın.
- **Türkçede bir rakam yanlış okunuyor.** `{{yazıyla|görünen}}` belirteci yazın; ses ilk biçimi söyler, altyazı
  ikincisini gösterir. `gen_voice.py --dry-run` metinde kalan rakamları uyarır.
- **Skill ya da ajan güncellemesi görünmüyor.** İkisi de oturum açılırken okunur; yeni oturum başlatın.
- **İnceleme ajanı başlatılamıyor.** Bu depo `fable` modelinin bulunmadığı bir API proxy'sinde doğrulandı.
  İnceleme ajanları `haiku`, `sonnet` ya da `opus` ile başlatılır.

## Upstream'den örnekler

Aşağıdaki videolar upstream projenin YouTube Shorts'larıdır; bu depo ile üretilmedi. Skill'lerin çıktısının
neye benzediğini gösterir.

<p align="center">
  <a href="https://www.youtube.com/shorts/SyGejh7OGvc"><img src="docs/demo/cut-the-rope.gif" width="190" alt="Cut the Rope"></a>
  <a href="https://www.youtube.com/shorts/-dr5RuXq-is"><img src="docs/demo/invented-electricity.gif" width="190" alt="How You Invented Electricity"></a>
  <a href="https://www.youtube.com/shorts/JcwlOpPGPBg"><img src="docs/demo/saved-by-the-stink.gif" width="190" alt="Saved by the Stink"></a>
  <a href="https://www.youtube.com/shorts/D0rqckAfzV8"><img src="docs/demo/invented-lighthouse.gif" width="190" alt="How You Invented the Lighthouse"></a>
</p>

## Katkı

Hata raporları, belge düzeltmeleri ve yeni objeler memnuniyetle karşılanır: [CONTRIBUTING.md](CONTRIBUTING.md).

## Teşekkürler

- **[Mr omi](https://github.com/mromidev)** — ilk `cartoon-3d-short` skill'i.
- **[fahniazz](https://github.com/fahniazz)** — diorama ve Minecraft görünümleri, yönetmen planı, hareket
  preset'leri, inceleme ajanları ve yayınlanmış filmlerden çıkarılan dersler; upstream katkımcıları
  [@vugn](https://github.com/vugn), [@FSA-G](https://github.com/FSA-G), [@tun1r](https://github.com/tun1r) ve
  [@Divyanshgupta2580](https://github.com/Divyanshgupta2580).
- **[wrong-nebula](https://github.com/wrong-nebula)** — Forma.
- **[nexu-io](https://github.com/nexu-io)** — örnek obje betikleri.

Hikaye, karakter ve ses daima kendi üretiminiz olsun. Referanslar görünümü ölçmek içindir, içerik kopyalamak
için değil.

## Lisans

MIT, bkz. [`LICENSE`](LICENSE). `skills/yuxor-3d-v3/LICENSE` orijinal MIT notunu taşır. Üçüncü taraf
bileşenlerin lisansları [yukarıdaki tabloda](#temeller-ve-lisanslar).
