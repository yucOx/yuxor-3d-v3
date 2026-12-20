# Forma ile sahne objesi üretimi (opsiyonel)

Forma ([wrong-nebula/forma](https://github.com/wrong-nebula/forma), GPL-3.0, Rust) başsız bir 3D modelleme
motorudur: kısa bir "pipe" diliyle sert yüzeyli nesneler üretir ve `.glb` yazar. three.js bu dosyayı doğrudan
yükler. Animasyon, ışık ve video YOK — hareket eden her şey three.js/Remotion şablonlarında kalır. Lisans
yüzünden yalnızca dış araç (CLI) olarak kullanılır; `forma-3d` npm paketi bu MIT şablonlara bağımlılık olarak eklenmez.

## Düzen: obje ajanı + ana oturum

| Ad | Yapan | İş |
|---|---|---|
| 1. Sipariş | Ana oturum | `BRIEF.md`'yi doldurur: obje başına ne olduğu, gerçek boyutu, ayrı parçalar, ön yüz, kamera mesafesi. Önce `library/index.md`'ye bakar. |
| 2. Üretim | `prop-builder` ajanı (arka planda) | Her obje için `<obje>.forma` kaynağını, `<obje>.glb` dosyasını ve 4 açılı önizlemeyi yazar, kısa rapor döner. Objeyi sahneye koymaz, malzeme seçmez. |
| 3. Montaj | Ana oturum | Önizlemeyi brief ile karşılaştırır, glb'yi `public/<film>/` altına alır, `useFormaProps()` ile yükler, görünümün malzemesini verir, kahraman obje için 6 açılı kontrol çeker. |
| 4. Biriktirme | Ana oturum | Genel kullanımlık objeleri `library/` klasörüne ekler. |

Ajan ayrıca kurulmaz: skill onu oturum içinde kendi başlatır (SKILL.md, "Props: Forma and the prop-builder agent" bölümü). İsteğe bağlı
olarak `node <skill>/scripts/install-agents.mjs` onu kalıcı bir ajan tipi yapar.

Ajan olmadan (tek basit obje) komutlar:

```bash
npx -y -p forma-3d forma-3d spec                                           # dil referansı
npx -y -p forma-3d forma-3d eval --scene --strict --out props.glb props.forma
npx -y -p forma-3d forma-3d render --scene --out props.png props.forma     # 4 açılı önizleme
```

`--scene` her zaman gerekli: verilmezse yalnızca son parça, adsız tek bir mesh olarak dışa aktarılır.

Remotion'da yükleme: `useFormaProps("<film>/props.glb", make)` — `FormaProps.tsx`. `demo.tsx` bağımsız bir
"döner sahne" kompozisyonudur:
`BRIDGE_ENTRY=src/videos/formademo/demo.tsx COMP=FormaDemo node scripts/bridge-stills.mjs out/forma_ 45 0.5`

## Bu makinede doğrulanmışlar (forma-3d 0.4.5, Ubuntu)

- glb **metre** ve **Y-up** çıkar, `units()` ne derse desin: `units("cm")` + `cyl(4.6, ..)` → 0.098 birim genişlik.
- Forma'nın kendi uzayı **Z-up**'tır: `box(genişlik, derinlik, YÜKSEKLİK)` — yükseklik SON eksendir.
- İlkel şekiller orijinin **ortasında**dur; tabanı `z = 0`'a koymak için `z0=0` (ya da `| align_z0(z)`).
- Üst üste yığarken yükseklik de `z0` ile verilir: `| move(0, 0, h)` yalnızca merkezi kaydırır, taban
  `h − yükseklik/2`'ye gelir.
- Objenin **ön yüzü** Forma'da `-Y` yönüdür; glb'de `+Z` olur (three.js'te varsayılan kamera tarafı).
- Script `mat()` çağırmadıkça glb'de **malzeme yok**tur; malzemeyi kodda ver (`make`).
- `bevel(vertical, w)` silindirde 0 kenar bulur → `top_rim` / `bottom_rim` kullan (`all` kutuda çalışır).
  Fazla geniş pah sessizce kırpılır (çıktıda `WARN` satırına bak).
- glb, `staticFile()` üzerinden başlıksız Linux render'ında yüklenir (demo: ~0.8 saniye/kare).
- Sahneye bağlanmış hâli: `templates/goddard/` (ilk tam film). `world.ts` içinde `FORMA_FILES` listesi, yerleştirme
  `layout.ts`'teki işaret noktalarına göre; objelerin hepsi `units("cm")` bildirir, yerleştirmede ölçekleme yok.
- MCP sunucusu var ve çalışıyor: `npx -y -p forma-3d forma-3d-mcp` (stdio; `eval`, `inspect`, `tx`, `export`).
  CLI ile aynı sonucu verir.

## Kütüphane

`library/` altında hazır objeler var (petri kabı, kavanoz, tepsi, mikroskop, tabure, gazyağı lambası, ahşap
sandık, sokak lambası, kedi sandığı, kargo uçağı, fare kapanı, kazık ev, ikaz feneri, taç, el testeresi, Lewis tüfeği): kaynak
`.forma` + önizleme + `index.md`.

## Renk ipuçları

Obje betiği her parçayı bir renk rolüyle bitirirse (`| mat("primary", color=(r, g, b))`; roller: `primary`,
`secondary`, `trim`, `accent`, `emissive`), `useFormaProps()` bu rolü ve rengi `make(name, hint)` ile ana oturuma
verir. Görünümün malzemesi yine kodda seçilir; ipucu yalnızca başlangıç rengi içindir. Doğrulandı: `examples/`
klasöründeki hazine sandığı, glb'deki renklerle Remotion'da render edildi (`docs/demo/forma-colour-hints.jpg`).

## Örnek betikler

`examples/`: Apache-2.0 lisanslı beş çok parçalı obje (nexu-io/opengame'den, atıf `examples/NOTICE.md`'de).
`prop-builder` ajanı modellemeden önce ikisini okur; ajanın yazdığı her betik aynı başlık bloğunu taşır
(`@title`, `@desc`, `@movable`, `@param`).

## Doğrulanma durumu

- Şablon görünümünde bir kez görüldü: Forma ile yapılmış bir kule (loft + pahlı platformlar) rail görünümünün
  iki tonlu gölgelemesinden ve çizgi pass'inden temiz çizgilerle geçti (`docs/demo/forma-in-look.jpg`).
  Çok sayıda küçük parçalı ya da ince pahlı objeler görünümde henüz kontrol edilmedi. İlk tam filmde (Ay
  Profesörü) `prop-builder`a sipariş edilen beş Forma objesi kullanıldı: roketler ve fırlatma kulesi kadrajda.
  `docs/demo/forma-props-remotion.jpg` düz ışık altında `MeshToonMaterial` ile çekildi;
  `docs/demo/forma-props-studio.png` Forma'nın kendi 4 açılı önizlemesidir.
- `prop-builder` ajanı iki kez baştan sona çalıştırıldı. İlk koşuda (ilk hâli) üç obje üretti ama brief
  şablonundaki ana oturum notlarını kendi işi sanıp skill klasörüne yazdı; o notlar brief'ten çıkarıldı, ajana
  "skill klasörüne yazma, git çalıştırma" kuralı eklendi. İkinci koşuda (son hâli, ajan tipi kayıtlı olmadan
  genel amaçlı ajan üzerinden başlatıldı) ahşap sandık ve sokak lambasını üretti: başlık bloğu, renk rolleri ve
  klasör sınırı uygulandı, yalnızca çıktı klasörüne yazdı.
