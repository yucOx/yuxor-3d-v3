# emu — "Avustralya Kuşlara Nasıl Yenildi" (Emu Savaşı)

Codex ile yapılmış tam film: 62,8 saniye, Türkçe ve İngilizce, 1440x2560, 30 fps, 15 çekim. Rail şablonunun
makinesi (çizgi, lens, renk) ve `rig.ts` hareket düzeni üzerine kuruldu. Kaydı `gold/videos/emu/` altında: beat
sheet, inceleme puanları, parametreler, çekim planı.

İnceleme tek turdu ve her kategori geçme notının üstünde ya da üzerinde kaldı: sanat 9, hikâye 9, oyunculuk 8,8,
anlaşılabilirlik 8,7, kadraj 8,6–8,7.

## Bu şablonda görülenler

- **Karakterler rig ile hareket ediyor.** Askerler ve çiftçi `toon.ts` ile çiziliyor ve rail'in `rig.ts` düzeniyle
  oynuyor (gövde eğilmesi, kol pozları, bakış). Emu ile tavşan filmin kendi çizimi (`bird.ts`).
- **Forma objesi statik diziler olarak.** Lewis tüfeği skill'in obje kütüphanesinden geliyor. `props/pack.py`,
  glb'yi parçalara ayırıp `models/lewis.json` yazıyor; film onu sıradan bir `import` ile yüklüyor. Render sırasında
  dosya isteği yok. Malzemeler role göre seçiliyor (`primary`, `secondary`, `trim`, `walnut`, `brass`).
- **Kodla kurulmuş üç obje daha.** Kamyon (tekerleri adlı: `wheel0`…`wheel3`; film onları döndürüyor), rüzgâr
  pompası ve çit `props3.ts` içinde three.js geometrisi. Çiftlik (ahırlar, buğday, göl) `farm.ts` içinde.
- **Plan ayrı bir dosyada.** `story/plan.json` 15 çekimin kare aralığını, çapa sözcüğünü, kamera hareketini ve
  eylemini tutuyor. `story.ts` onu okuyor; `world.ts` çekime göre her şeyi kuruyor.
- **Sürü.** Dört emu kartının 36 klonu. Askerler nişan alınca sürü küçük gruplara dağılıyor.
- **İki dil, aynı görüntü.** Türkçe ve İngilizce girişler aynı köprüyü kullanıyor; değişen yalnızca altyazı
  sözcükleri (`subs.json`, `subs_en.json`).

## Yeni bir film için

```bash
S=~/.claude/skills/yuxor-3d-v3
mkdir -p src/videos out public stories scripts
cp $S/templates/goddard/project/package.json $S/templates/goddard/project/tsconfig.json .
cp $S/templates/emu/project/src/index.ts $S/templates/emu/project/src/Root.tsx src/
cp -r $S/templates/emu/video src/videos/<isim>
cp $S/templates/goddard/video/ink.ts $S/templates/goddard/video/lensblur.ts $S/templates/goddard/video/grade.ts $S/templates/goddard/video/lights.ts src/videos/<isim>/
cp $S/templates/rail/rig.ts src/videos/<isim>/
cp -r $S/templates/emu/story stories/<isim>
cp -r $S/templates/scripts/. scripts/
npm install
# İngilizce sürüm için ayrıca: cp -r $S/templates/emu/video_en src/videos/<isim>_en
```

Ardından yolları değiştir:

- `src/Root.tsx`: kompozisyon adı, süre ve import yolları (`./videos/<isim>/…`, `../stories/<isim>/subs.json`)
- `src/videos/<isim>/story.ts`: `stories/<isim>/plan.json`
- `src/videos/<isim>_en/index.tsx`: `../<isim>/…` ve `stories/<isim>/subs_en.json`

`video/models/lewis.json` şablonla birlikte gelir. Lewis modelini kütüphaneden yeniden üretmek gerekirse:
`bash $S/templates/emu/props/build_props.sh . <isim>` (proje kökünden çalıştırılır; betik kütüphaneyi skill
klasöründe arar).

İlk kontrol: `COMP=Emu node scripts/bridge-stills.mjs out/t_ 30,670,1310 0.5` (üç kare: kanca, askerler ve sürü,
kamyonla kovalamaca). İngilizce sürümün aynısı: `BRIDGE_ENTRY=src/videos/<isim>_en/index.tsx COMP=EmuEN` ile aynı
komut. `npx tsc --noEmit` çıkışında `scripts/mc-direct.mts` ile ilgili hatalar upstream'in Minecraft yardımcısından
gelir; bu şablonla ilgisi yok.

**Ortak makine bu klasörde durmaz.** `ink.ts`, `lensblur.ts`, `grade.ts` ve `lights.ts` goddard şablonundan, `rig.ts`
rail şablonundan kopyalanır. `toon.ts` bu klasörde durur: rail'in kopyasıdır ve üç satırda farklı. Hasır şapka
(`hat: 'straw'`) artık `cap` rengini kabul ediyor; askerlerin şapkası bu renkle boyanıyor.

## Ne korunur, ne değişir

| Korunan (makine) | Değişen (hikaye) |
|---|---|
| `ink.ts`, `lensblur.ts`, `grade.ts`, `lights.ts` (goddard'dan), `rig.ts`, `toon.ts` (rail'den) | `story.ts`: planı okuma, çekim başına odak derinliği |
| `Bridge.tsx`: kompozisyon ve görüntü işleme zinciri | `world.ts`: her çekimin kurulumu ve kamera |
| | `cards.ts`, `bird.ts`: emu, tavşan, askerler ve çiftçi |
| | `props3.ts`, `farm.ts`: objeler ve çiftlik |
| | `Subtitle.tsx`, `story/plan.json`, senaryolar, `subs.json`, `subs_en.json` |

## Dosyaların rolleri

| Dosya | Ne |
|---|---|
| `video/` | Filmin kaynak kodu → `src/videos/<isim>/`. `toon.ts`, `Subtitle.tsx` ve `models/lewis.json` dahil |
| `video_en/` | İngilizce sürümün girişi → `src/videos/<isim>_en/` |
| `story/` | Senaryo (Türkçe ve İngilizce), kaynak tablosu, obje siparişi (`BRIEF.md`), çekim planı (`plan.txt` ve ondan üretilen `plan.json`), `times.json`, `voice/words.json`, `subs.json`, `subs_en.json` |
| `props/` | Dört modelin altı açılı denetimi (`sheet.png`), `pack.py` ve `build_props.sh`; projeye kopyalanmaz, skill klasöründen çalıştırılır |
| `project/` | `src/index.ts` ve `src/Root.tsx` (kompozisyon `Emu`, 1883 kare) |

## Objeler

- **Lewis tüfeği:** kütüphanedeki `lewis-gun`. Şablonla gelen `models/lewis.json` onun paketlenmiş hâli.
  `build_props.sh` onu kütüphaneden yeniden üretir ve `pack.py` ile paketler. Pakette her parçanın adı, ölçeği, dönüşü, konumu, renk rolü ve geometrisi var;
  `props3.ts` her parçaya role göre malzeme veriyor.
- **Kamyon, rüzgâr pompası, çit:** `props3.ts` içinde three.js geometrisi. Ölçek metre, y yukarı, hareket x
  yönünde. Kamyonun üzerinde bir Lewis daha var.
- Dört modelin altı açılı görünümleri `props/sheet.png` içinde; sipariş metni `story/BRIEF.md`.

## Plan ve zamanlama

`times.json` her senaryo satırının başlangıç saniyesini tutar. `plan.txt` her çekim için bir satır yazar: çapa
sözcüğü, kamera hareketi, eylem, saat ve mekan. Bu ikisinden `plan.json` üretilir: her çekimin başlangıç ve bitiş
karesi ile çapa sözcüğünün karesi. Planı üreten betik projenin kendi aracıydı ve şablona alınmadı; planın sonucu
(`plan.json`) burada.

Altyazı sözcükleri (`subs.json`) `words.json`'un sayıları tek sözcükte birleştirilmiş hâli ("1932", "20.000", "2",
"10.000", "1.000"). Köprü altyazıyı çizmez; girişler köprünün üstüne `SubtitleTrack` koyuyor (en fazla 23 karakter).

## İngilizce sürüm

15 İngilizce satır Türkçe çekimlerin aynı anlarına sığdırıldı, ses Kokoro-82M (`af_heart`). Görüntü değişmedi;
`video_en/index.tsx` aynı köprüyü, aynı altyazı bileşenini ve `subs_en.json`'u kullanıyor ve kompozisyonu `EmuEN`
adıyla kaydediyor. Yüklenen videonun sonundaki kapanış klibi ve üzerinde söylenen on altıncı satır şablonun dışında.

## Altyazı

`Subtitle.tsx`, `templates/tr-subtitle/` dosyasının bu film için büyütülmüş kopyası: yazı 57 piksel (varsayılan
40), kontur 10 piksel ve koyu mor (`#20182a`; varsayılan 6 piksel siyah), alt boşluk 432 piksel (varsayılan 210).

## İnceleme

Tek bağımsız görsel inceleme turu (Codex değerlendirme ajanları), Türkçe ve İngilizce kesimlerde: sanat 9, hikâye
9, oyunculuk 8,8, anlaşılabilirlik 8,7, kadraj 8,6–8,7. Efekt kapısı (2. ve 1145. kare) beş efekti de ayrı ayrı sınadı.

Kalan notlar: kovalamaca sahnesinde kuş tampona yaklaşıyor; finalde sağdaki Shorts düğmelerine yaklaşıyor.

## Filmin kodunda değişen

Filmin projesinde `tsconfig.json` yoktu. Şablona alınırken:

- import yolları şablonun yerleşimine uyarlandı (`Root.tsx`, `story.ts` ve İngilizce giriş);
- `story.ts`'e yalnızca tür ek açıklamaları eklendi, davranış değişmedi;
- `pack.py` aynı çıktıyı verir; artık argüman alıyor.

## Doğrulama

Şablon, bu dosyadaki adımlarla boş bir klasörde kuruldu. `tsc --noEmit` yalnız `scripts/mc-direct.mts`
hatalarını verir. Türkçe sürümün 26 karesi ve İngilizce sürümün 13 karesi filmin kendi projesinden alınan karelerle
bayt bayt aynı. `build_props.sh` filmin kullandığı `lewis.glb` ve `lewis.json` dosyalarını bayt bayt aynı üretiyor.

## Bu şablonda olmayanlar

Seslendirme, müzik ve efekt kayıtları, film dosyaları, render çıktıları, planı üreten araç, ses betikleri ve
yüklenen videonun kapanış klibi.

Bu şablon filmin referans kodudur.
