# vasa — "Vasa · Yarım Kalan Deney"

Codex ile yapılmış tam film: 60 saniye, Türkçe, 1440x2560, 30 fps, 25 anlatım bölümü; İngilizce sürümü de var.
Goddard şablonunun makinesi
(çizgi, lens, renk, `toon.ts` karakter çizimi) üzerine, catdrop şablonunun `Bridge.tsx`'i üzerine kuruldu. Kaydı
`gold/videos/vasa/` altında: beat sheet, inceleme puanları, parametreler, bölüm planı.

İnceleme tek turdu: ortalama 8,5, iki kategori 8,5'in altında (söz ve görüntü uyumu 8,2; kadraj 8,0). Ardından üç
düzeltme yapıldı ve master alındı; ikinci bir puanlama yok.

## Bu şablonda görülenler

- **Kodla kurulan kahraman obje.** Gemi bir Forma modeli değil. `props/ship.js` içindeki `buildShip()` bir three.js
  `Group` döndürüyor: 48 x 11,5 m gövde, üç direk, iki sıra top, altın süsler ve kıç galerileri, hepsi tek
  birleştirilmiş geometri ve köşe renkleri. Dört yelken ayrı grup (`ship.userData.sails`), bu yüzden film onları
  açıp topluyor. Objeyi `prop-builder` ajanına `.forma` betiği yerine Three.js işlevi olarak sipariş etti
  (`props/BRIEF.md`). Altı açılı önizlemesi: `props/sheet.png`.
- **Tek dünya, bölümle kurulan sahne.** `times.json` her senaryo satırının başlangıç saniyesini tutuyor.
  `world.ts` geçerli bölümü buluyor ve her şeyi ona göre kuruyor: kamera, kim görünür, geminin yalpası, yelkenler,
  duman, su. Ayrı bir çekim listesi kodu yok; kesmeler kameranın bölümle değişmesinden geliyor (`story.ts` birkaç
  satır).
- **Kalabalık.** 30 koşucu, kaptan ve amiral `toon.ts` ile çalışma anında çizilen kartlar: koşarken `bodySide`,
  dururken `bodyFront`; kartlar kameraya dönüyor. Limanda 42 seyirci.
- **Deniz, köpük, duman.** Dalga düzlemi köşe köşe oynuyor. Köpük tek bir `InstancedMesh` (320 örnek). Selam
  atışının dumanı 13'lü dört seri.
- **İç sahne.** `flood.ts`, top güvertesini gemiden uzakta (x = 80 m) kuruyor: bir su yaprağı ve 36 jet. Su
  girişini anlatan bölümde kamera oraya geçiyor.
- **Aynı eğim, iki yerde.** Güverte çekimlerinde kamera gemiye göre konumlanıyor; deneme ve seferde güverte ekranda
  aynı açıyla eğiliyor. Bu, senaryonun görsel vurgusu.

## Yeni bir film için

```bash
S=~/.claude/skills/yuxor-3d-v3
mkdir -p src/videos out public stories scripts props
cp $S/templates/goddard/project/package.json $S/templates/vasa/project/tsconfig.json .
cp $S/templates/vasa/project/src/index.ts src/
cp -r $S/templates/vasa/video src/videos/<isim>
for f in toon ink lensblur grade lights; do cp $S/templates/goddard/video/$f.ts src/videos/<isim>/; done
cp -r $S/templates/vasa/story stories/<isim>
cp $S/templates/vasa/props/* props/
cp -r $S/templates/vasa/audio audio
cp -r $S/templates/scripts/. scripts/
npm install   # İngilizce sürüm için ayrıca: cp -r $S/templates/vasa/video_en src/videos/<isim>_en
```

Ardından üç yolu değiştir:

- `src/index.ts`: kompozisyon adı, süre ve import yolu
- `src/videos/<isim>/Bridge.tsx`: `stories/<isim>/voice/words.json`
- `src/videos/<isim>/world.ts`: gemi modülünün yolu. Objen `props/ship.js` olarak kalırsa değişmez; kendi objen
  başka adla gelirse `buildShip` importunu ona çevir.

İlk kontrol: `COMP=Vasa node scripts/bridge-stills.mjs out/t_ 190,1100,1460 0.5` (üç kare: güvertede kaptan ve
amiral, yelkenleri açık gemi, su girişi). İngilizce sürümün aynısı: `BRIDGE_ENTRY=src/videos/<isim>_en/index.ts`
ile aynı komut. `npx tsc --noEmit` çıkışında `scripts/mc-direct.mts` ile ilgili hatalar upstream'in
Minecraft yardımcısından gelir; bu şablonla ilgisi yok.

**Ortak makine bu klasörde durmaz.** `toon.ts`, `ink.ts`, `lensblur.ts`, `grade.ts` ve `lights.ts` goddard
şablonundan kopyalanır. Böylece makine tek yerde gelişir; buradaki dosyalar yalnızca filme ait.

## İngilizce sürüm

`video_en/` İngilizce sürümün köprüsünü, girişini ve sözcük zamanlarını tutar. 25 satır Türkçe kesimin aynı
aralıklarına sığdırıldı: `times.json` değişmedi, görüntü kare kare aynı. Değişen yalnızca ses ve altyazı.

- Ses Kokoro-82M (`af_heart`); her satır kendi aralığına hızlandırılarak sığdırıldı.
- Sözcük zamanları hizalanmış: faster-whisper (`small`) karışımın sözcük zamanlarını verdi, betik onları senaryodaki
  satırlara eşledi. Yani `video_en/words.json` gerçek zamanlar taşır; Türkçe sürümün `words.json`'unda bu yok
  (bkz. Ses ve zamanlama).
- `video_en/Bridge.tsx`: Türkçe köprüyle aynı. Dünya, zamanlama ve ortak makine `../vasa/` adresinden gelir;
  sözcükler kendi `words.json`'undan.
- `video_en/index.ts`: aynı kompozisyon kimliğini (`Vasa`) İngilizce köprüyle kaydeder. `BRIDGE_ENTRY` ile seçilir.
- `story/SCRIPT.en.md`: İngilizce senaryo.
- Müzik ve efekt kayıtları Türkçe miksajınkiler (`audio/out/` gövde kayıtları).

Yeni bir film için `video_en/` klasörünü `src/videos/<isim>_en/` altına kopyala ve `Bridge.tsx` içindeki `../vasa/`
yollarını `../<isim>/` yap.

## Ne korunur, ne değişir

| Korunan (makine) | Değişen (hikaye) |
|---|---|
| `toon.ts`, `ink.ts`, `lensblur.ts`, `grade.ts`, `lights.ts` (goddard'dan) | `world.ts`: dünya, gemi, kalabalık, efektler ve her karenin kurulumu; kamera bölümle seçiliyor |
| `Bridge.tsx`: kompozisyon ve görüntü işleme zinciri; catdrop'ınkiyle aynı | `flood.ts`: iç sahne |
| | `story.ts`, `times.json`, `Subtitle.tsx`, `props/ship.js`, senaryo ve kaynaklar |

## Dosyaların rolleri

| Dosya | Ne |
|---|---|
| `video/` | Filmin kaynak kodu → `src/videos/<isim>/` (ortak makine hariç). `times.json`: her satırın başlangıç saniyesi |
| `props/` | Gemi modeli (`ship.js`) ve türleri (`ship.d.ts`), sipariş (`BRIEF.md`), önizleme (`sheet.png` ve `sheet.py`) → projenin `props/` klasörü |
| `story/` | Senaryo (Türkçe ve İngilizce), Vasa Müzesi kaynak tablosu ve `words.json` |
| `video_en/` | İngilizce sürüm: `Bridge.tsx`, `index.ts`, `words.json` → `src/videos/<isim>_en/` |
| `audio/` | Müzik, efekt yerleşimi ve miksaj (`score.py`); efekt kayıtlarının kaynakları |
| `project/` | `src/index.ts` (kompozisyon `Vasa`, 1800 kare) ve `tsconfig.json` |

`tsconfig.json` goddard'ınkidir, yalnız kitaplığı `ES2023`: `world.ts` içinde `findLastIndex` var.

## Obje: kodla kurulmuş model

`buildShip()` bir kez çağrılıyor ve döndürdüğü grup tek parça olarak oynatılıyor: yalpa x ekseni etrafında,
dalga ile inip kalkma y ekseninde. Güverte çekimlerinde kameranın göz ve bakış noktaları gemiye göre yazılır,
`localToWorld` ile dünyaya çevrilir.

- Birim metre, y yukarı, pruva +x. Gövde `x = -24…24`, su hattı `y = 0`, açık güverte `y = 6`.
- Gövde tek `BufferGeometry`: pozisyon ve renk öznitelikleri elle dolduruluyor (`stamp`, `line`, `quad`), malzeme
  `MeshStandardMaterial` ve köşe renkleri. Görünümün çizgi film malzemesi burada kullanılmıyor.
- Yelkenler ayrı: `ship.userData.sails` içindeki dört grup. `scale.y`'leri rıhtımda kapalı; dördüncü yelkenin
  anlatıldığı bölümde (bölüm 10) açılıyor.

Altı açılı önizleme, obje ajanının denetimi için:

```bash
python props/sheet.py props/ship.js --export buildShip --look 0,17,0 --half-width 36
```

Betik modülü projenin esbuild'i ile paketler, Remotion'un indirdiği tarayıcıda çizer ve `props/sheet.png` yazar
(1440 x 840, altı görünüm). `playwright` gerekir (`pip install playwright`). Başka bir tarayıcı:
`--browser <Chrome yolu>`.

## Ses ve zamanlama

Bu filmin seslendirmesi satır satır Ahenk Cep ile üretildi ve kayıt 59 saniyede bitene kadar hızlandırıldı. Her
satırın başlangıcı kaydın uzunluğundan geldi (`times.json`); satır içindeki sözcük başlangıçları sözcük
uzunluğundan tahmin edildi. Yani `words.json` hizalayıcıdan geçmedi. İncelemede en düşük ikinci puan söz ve görüntü
uyumu oldu (8,2).

Yeni bir filmde skill'in yolunu kullan: `templates/scripts/gen_voice.py` ve bir hizalayıcı, böylece `words.json`
gerçek zamanları taşır; `times.json`'ı her satırın ilk sözcüğünden türet. Bu filmin ses üretim betiği şablona
alınmadı.

Müzik ve miksaj şablonda: `audio/score.py` projenin kökünden çalışır (argümanları için `--help`). Narrasyonu,
özgün müziği ve 16 efekt yerini karıştırır, `-14 LUFS`'a getirir. Üç efekt kaydı depoda yok: kaynakları ve
numaraları `audio/sfx_credits.md` içinde, `audio/wav/` altına indir.

## Altyazı

`Subtitle.tsx`, `templates/tr-subtitle/` dosyasının bu film için büyütülmüş kopyası: yazı 54 piksel (varsayılan
40), kontur 9 piksel ve koyu mor (`#18101e`; varsayılan 6 piksel siyah), alt boşluk 360 piksel (varsayılan 210).

## İnceleme

Tek bağımsız görsel inceleme turu (Codex değerlendirme ajanı). Ortalama 8,5: kamera 8,7; kalabalık 8,6;
oyunculuk 8,6; söz ve görüntü uyumu 8,2; kadraj 8,0; görünüm 8,8; açılış 8,6.

Ardından üç düzeltme: 1338–1421 arası kamera su seviyesine indi; 1422–1500 arası top güvertesine su girişini
içeriden gösteren çekim eklendi; 1501–1635 arası yelkenlerin çevresine köpük kondu. Değişen görüntüler elle
kontrol edildi; ikinci puanlama yapılmadı.

Kalınan not: gemi yalpa yaparken dünya koordinatlarına sabitlenmiş bir kamera armayı kadrajdan çıkarabiliyor. Koşu
çekimlerinde kamera bu yüzden gemiye göre konumlanıyor.

## Filmin kodunda değişen

Filmin projesinde `tsconfig.json` yoktu; kod tür denetiminden geçmemişti. Şablona alınırken:

- üç import yolu şablonun yerleşimine uyarlandı (`index.ts`, `Bridge.tsx`, `world.ts`);
- `world.ts`, `flood.ts` ve `story.ts`'e yalnızca tür ek açıklamaları eklendi, davranış değişmedi;
- `ship.d.ts` eklendi, `ship.js` aynı kaldı;
- `audio/score.py` aynı notalarla argüman aldı ve çıktı klasörünü kendisi kurar.

## Doğrulama

Şablon, bu dosyadaki adımlarla boş bir klasörde kuruldu. `tsc --noEmit` yalnız `scripts/mc-direct.mts`
hatalarını verir. 21 kare filmin kendi projesinden alınan karelerle bayt bayt aynı; İngilizce sürümün 16 karesi de
filmin kendi İngilizce girişinden alınanlarla bayt bayt aynı. `props/sheet.py` filmin
`sheet.png`'siyle bayt bayt aynı görüntüyü, `audio/score.py` filmin miksajıyla örnek örnek aynı sesi üretiyor.

## Bu şablonda olmayanlar

Seslendirme, efekt kayıtları, film dosyaları, render çıktıları, ses üretimi betiği ve filmin plan denetimi.

Bu şablon filmin referans kodudur.
