# catdrop — "Gökten Kedi Yağdı" (Operation Cat Drop)

Codex ile yapılmış tam film: 66,5 saniye, Türkçe, 1440x2560, 30 fps, 37 çekim. Goddard şablonunun makinesi
(çizgi, lens, renk, `toon.ts` karakter çizimi) üzerine kuruldu; hikâye, karakterler, dünya ve kamera bu şablona
ait. İki bağımsız inceleme turu yapıldı ve film ikincisinde geçti. Kaydı `gold/videos/catdrop/` altında: beat
sheet, iki turun puanları, parametreler, çekim planı.

## Bu şablonda görülenler

- **Dünya kodla kuruluyor.** Gökyüzü (shader küre), 42 bulut, mısır tarlası, palmiyeler ve kütüphanedeki
  `stilt-hut` ile sıralanan evler: hepsi `world.ts` içinde three.js geometrisi. Doku dosyası yok.
- **Karakterler çalışma anında çiziliyor.** Kedi, fare, çiftçi ve gazete `cast.ts` içinde Canvas 2D ile çizilen
  kartlar. Çiftçi `toon.ts`'teki `bodyFront` çizimini kullanıyor; kedi ve fare bu şablonun kendi çizimi.
- **Plan ayrı bir dosyada.** `story/shots.json` her çekimin hangi tick'te başlayıp bittiğini söyler; `story.ts`
  onu okur. Çekimi kaydırmak ya da eklemek için kamerayı değil, planı değiştir.
- **Tek kamera işlevi.** `camAt(id, f)` çekimin anahtarına (`key`) göre kamerayı kurar. Tüm geçişler sert kesim;
  çapraz çözülme yok.
- **Paraşütle iniş.** İniş, yere değme (tick 3062) ve paraşütün yana yatması `hit()` adlı sönümlü yayla.

## Zaman birimi: tick

Kodda zaman saniyede 60 tick'tir; render 30 fps olduğu için her kare iki tick ilerler (`useCurrentFrame() * 2`).
Film 3.990 tick, yani 66,5 saniye. `f` değişkeni kare değil tick'tir. Altyazı bileşeni bunun dışında, saniyeyle
çalışır (`fps={30}`).

## Yeni bir film için

```bash
S=~/.claude/skills/yuxor-3d-v3
mkdir -p src/videos out public stories scripts
cp $S/templates/goddard/project/package.json $S/templates/goddard/project/tsconfig.json .
cp $S/templates/goddard/project/src/index.ts $S/templates/catdrop/project/src/Root.tsx src/
cp -r $S/templates/catdrop/video src/videos/<isim>
for f in toon ink lensblur grade lights; do cp $S/templates/goddard/video/$f.ts src/videos/<isim>/; done
cp -r $S/templates/catdrop/story stories/<isim>
cp -r $S/templates/scripts/. scripts/
npm install
bash $S/templates/catdrop/props/build_props.sh . <isim>
```

Ardından dört yolu değiştir:

- `src/Root.tsx`: kompozisyon adı ve import yolu
- `src/videos/<isim>/story.ts`: `stories/<isim>/shots.json`
- `src/videos/<isim>/words.ts`: `stories/<isim>/voice/words.json`
- `src/videos/<isim>/world.ts`: `loadKit()` içindeki `catdrop/…glb` → `<isim>/…glb`

İlk kontrol: `COMP=CatDrop node scripts/bridge-stills.mjs out/t_ 207,699,1488 0.5` (üç kare: sandıktan bakan kedi,
fare, paraşütle inen sandık). `npx tsc --noEmit` çıkışında `scripts/mc-direct.mts` ile ilgili hatalar upstream'in
Minecraft yardımcısından gelir; bu şablonla ilgisi yok.

**Ortak makine bu klasörde durmaz.** `toon.ts`, `ink.ts`, `lensblur.ts`, `grade.ts` ve `lights.ts` goddard
şablonundan kopyalanır. Böylece makine tek yerde gelişir; buradaki dosyalar yalnızca filme ait.

## Ne korunur, ne değişir

| Korunan (makine) | Değişen (hikaye) |
|---|---|
| `toon.ts`, `ink.ts`, `lensblur.ts`, `grade.ts`, `lights.ts` (goddard'dan) | `story.ts`: planı okuma, kamera (`camAt`), odak ve zoom bulanıklığı |
| `Bridge.tsx`: kompozisyon ve görüntü işleme zinciri; goddard'ınkiyle aynı zincir, bu filmde tick ile | `cast.ts`: kedi, fare, çiftçi ve gazetenin çizimi (`card()`, `hit()`) |
| | `world.ts`: dünya, objelerin yerleşimi, her karenin kurulumu (`World.update`) |
| | `Subtitle.tsx`, `words.ts`, `story/shots.json`, senaryo ve kaynaklar |

## Dosyaların rolleri

| Dosya | Ne |
|---|---|
| `video/` | Filmin kaynak kodu → `src/videos/<isim>/` (ortak makine hariç) |
| `story/` | Senaryo, kaynak tablosu, çekim planı (`shots.json`, tick cinsinden) ve örnek `words.json` |
| `props/` | Objelere verilen sipariş (`BRIEF.md`) ve `build_props.sh` |
| `project/` | `src/Root.tsx` (kompozisyon `CatDrop`, 30 fps). `index.ts`, `package.json` ve `tsconfig.json` goddard'ınkilerle aynıdır; oradan kopyalanır |

## Objeler

Dört obje de skill'in obje kütüphanesinde: `cat-crate`, `cargo-plane`, `mousetrap`, `stilt-hut`. `build_props.sh`
onları filmin kullandığı adlarla (`crate`, `plane`, `trap`, `hut`) `public/<isim>/` altına üretir. `loadKit()` dördünü
`staticFile()` ile yükler ve her parçaya betiğindeki renk ipucuyla `MeshToonMaterial` verir. Ölçek kuralı goddard'la
aynı: `.forma` `units("cm")` bildirir, glb metre gelir. Uçak yerleştirilirken ayrıca küçültülür; pervaneler adla
bulunup döndürülür (`plane_prop_l`, `plane_prop_r`).

Sipariş metni `props/BRIEF.md`; yeni bir film için aynı biçimi kullan (`templates/forma/BRIEF.md`).

## Sayılar ve altyazı

Senaryodaki üç sayı `{{yazıyla|rakam}}` belirteciyle: seslendirme metninde yazıyla, altyazıda rakam.

`Subtitle.tsx` bu şablonda `templates/tr-subtitle/` dosyasının film için değiştirilmiş kopyasıdır. "KEDİ",
"14.000" ve "23" kelimelerinden önce satır bölünür ve bu kelimelerle başlayan satır tam söylenme anında açılır
(diğerleri 0,06 saniye önce). Yazı 55 piksel (varsayılan 40), alt boşluk 285 piksel (varsayılan 210).

## İnceleme

İki bağımsız tur (Codex değerlendirme ajanları). İlk tur hikâyede 7,8 ile geçilemedi: çözümü erken gösteren paraşüt
dört çekimden kaldırıldı ve son sahnede 22 küçük kedi yüzü ana kedinin çevresine dağıtıldı. İkinci turda her kategori
8,6 ve üstü. Kalan notlar: açılıştaki uçak çekimlerinin benzer açıları, kedinin fareyi kovalarken dik durması ve
çiftçinin tekrar eden pozları. Puanlar ve kare numaraları: `gold/videos/catdrop/`.

## Doğrulama

Şablon, bu dosyadaki adımlarla boş bir klasörde kuruldu. Dört kare (207, 699, 1488, 1992) filmin kendi
projesinden alınan karelerle bayt bayt aynı; teslim edilen 30 fps master'daki karelerle de aynı karelerdir (yalnız
2K'dan küçültme farkı). `tsc --noEmit` yalnız `scripts/mc-direct.mts` hatalarını verir.

## Bu şablonda olmayanlar

Seslendirme, müzik ve efekt kayıtları, film dosyaları, render çıktıları ve filmin plan denetimi (`plan.py`), proje
için yazılmış özel bir betik.

Bu şablon filmin referans kodudur.
