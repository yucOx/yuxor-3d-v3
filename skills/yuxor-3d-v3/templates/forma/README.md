# Forma ile sahne objesi üretimi (opsiyonel)

Forma ([wrong-nebula/forma](https://github.com/wrong-nebula/forma), GPL-3.0, Rust) başsız bir 3D modelleme
motorudur: kısa bir "pipe" diliyle sert yüzeyli nesneler üretir ve `.glb` yazar. three.js bu dosyayı doğrudan
yükler. Animasyon, ışık ve video YOK — hareket eden her şey three.js/Remotion şablonlarında kalır. Lisans
yüzünden yalnızca dış araç (CLI) olarak kullanılır; `forma-3d` npm paketi bu MIT şablonlara bağımlılık olarak eklenmez.

## Akış

1. Kurulum yok. Dil referansı: `npx -y -p forma-3d forma-3d spec`
2. `props.forma` yaz (örnek: bu klasördeki `props.forma`) ve TEK komutla sahne dosyasını al:
   `npx -y -p forma-3d forma-3d eval --scene --strict --out public/<film>/props.glb props.forma`
3. Render gerekmeden şekil kontrolü: `npx -y -p forma-3d forma-3d render --out props.png props.forma` (4 açı)
4. Remotion'da yükle: `useFormaProps("<film>/props.glb", make)` — `FormaProps.tsx`.
   `demo.tsx` bağımsız bir "döner sahne" kompozisyonudur:
   `BRIDGE_ENTRY=src/videos/formademo/demo.tsx COMP=FormaDemo node scripts/bridge-stills.mjs out/forma_ 45 0.5`

## Bu makinede doğrulanmışlar (forma-3d 0.4.5, Ubuntu)

- glb **metre** ve **Y-up** çıkar, `units()` ne derse desin: `units("cm")` + `cyl(4.6, ..)` → 0.098 birim genişlik.
- Forma'nın kendi uzayı **Z-up**'tır: `box(genişlik, derinlik, YÜKSEKLİK)` — yükseklik SON eksendir.
- Script `mat()` çağırmadıkça glb'de **malzeme yok**tur; malzemeyi kodda ver (`make`).
- `bevel(vertical, w)` silindirde 0 kenar bulur → `top_rim` / `bottom_rim` kullan (`all` kutuda çalışır).
  Fazla geniş pah sessizce kırpılır (çıktıda `WARN` satırına bak).
- glb, `staticFile()` üzerinden başlıksız Linux render'ında yüklenir (demo: ~0.8 saniye/kare).
- MCP sunucusu var ve çalışıyor: `npx -y -p forma-3d forma-3d-mcp` (stdio; `eval`, `inspect`, `tx`, `export`).
  CLI ile aynı sonucu verir.

## Henüz doğrulanmadı

Forma objesinin tam şablon görünümünde (iki tonlu malzeme + ink pass + lens) işleyişi. Repodaki
`docs/demo/forma-props-remotion.jpg` düz ışık altında `MeshToonMaterial` ile çekildi;
`docs/demo/forma-props-studio.png` Forma'nın kendi 4 açılı önizlemesidir. İkisi de bu klasördeki
`props.forma`'nın çıktısıdır.
