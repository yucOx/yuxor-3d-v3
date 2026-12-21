# Obje kütüphanesi (Forma)

Kaynak `.forma` dosyaları ve 4 açılı önizlemeleri. Bir objeyi kullanmak için glb'yi yeniden üret:

```bash
npx -y -p forma-3d forma-3d eval --scene --strict --out public/<film>/<obje>.glb <obje>.forma
```

Hepsi cm, origin tabanın ortası, taban `z = 0`, ön yüz `-Y`. Parça adları `useFormaProps()` ile erişilen adlardır.

| Obje | Parçalar | Boyut (cm) | Dosya | Not |
|---|---|---|---|---|
| petri-dish | `petri_dish`, `petri_lid` | 9.8 çap x 1.05 | [petri-dish.forma](petri-dish.forma) · [önizleme](previews/petri-dish.png) | Kapak ayrı; üstüne kapatılmış |
| jar | `jar`, `jar_lid` | 5.8 çap x 7.8 | [jar.forma](jar.forma) · [önizleme](previews/jar.png) | Ağzı açık gövde + ayrı kapak |
| tray | `tray` | 40 x 30 x 1.6 | [tray.forma](tray.forma) · [önizleme](previews/tray.png) | Pahalı ahşap tepsi |
| microscope | `microscope`, `microscope_tube`, `microscope_stage` | 20 x 40 x 29 | [microscope.forma](microscope.forma) · [önizleme](previews/microscope.png) | 1900 dönemi optik mikroskop; tüp arkaya yatık (derinlik bu yüzden 40) |
| stool | `stool` | 32 x 32 x 45 | [stool.forma](stool.forma) · [önizleme](previews/stool.png) | Dört bacaklı yuvarlak ahşap tabure |
| oil-lamp | `oil_lamp`, `oil_lamp_chimney` | 16 x 16 x 28 | [oil-lamp.forma](oil-lamp.forma) · [önizleme](previews/oil-lamp.png) | Gazyağı lambası; baca opak modellendi, cam malzeme kodda verilmeli |
| crate | `crate` | 80 x 60 x 60 | [crate.forma](crate.forma) · [önizleme](previews/crate.png) | Çıtalı ahşap nakliye sandığı; genişlik, derinlik ve yükseklik parametreli |
| lantern | `lantern`, `lantern_glass` | 45 x 45 x 349.5 | [lantern.forma](lantern.forma) · [önizleme](previews/lantern.png) | 1900 dönemi sokak gaz lambası; cam ayrı parça, menteşe ön yüzde ince |
| cat-crate | `crate`, `crate_lid`, `crate_straps`, `crate_trim` | 120 x 85 x 80 | [cat-crate.forma](cat-crate.forma) · [önizleme](previews/cat-crate.png) | Kedi taşıma sandığı: ön yüzün üst yarısı açık pencere, kırmızı kuşaklar, ayrı kapak; genişlik, derinlik ve yükseklik parametreli |
| cargo-plane | `plane`, `plane_red`, `plane_glass`, `plane_prop_l`, `plane_prop_r` | 1800 x 1400 x 500 | [cargo-plane.forma](cargo-plane.forma) · [önizleme](previews/cargo-plane.png) | 1950'ler çift pervaneli kargo uçağı; pervaneler ayrı parça; kanat açıklığı, gövde boyu ve yükseklik parametreli |
| mousetrap | `trap`, `trap_bar`, `trap_spring`, `trap_plate`, `trap_cheese` | 24 x 12 x 5 | [mousetrap.forma](mousetrap.forma) · [önizleme](previews/mousetrap.png) | Yaylı ahşap fare kapanı, peynirli; tel ayrı parça |
| stilt-hut | `hut`, `hut_trim`, `hut_windows`, `hut_door`, `hut_roof` | 500 x 400 x 450 | [stilt-hut.forma](stilt-hut.forma) · [önizleme](previews/stilt-hut.png) | Kazıklı tropik köy evi; çatı, kapı ve pencereler ayrı parça; çatı genişliği, derinliği ve sırt yüksekliği parametreli |
| beacon | `beacon`, `beacon_light`, `beacon_cage` | 42 çap x 82 | [beacon.forma](beacon.forma) · [önizleme](previews/beacon.png) | Çelik direkli ikaz feneri; cam ayrı parça, `emissive` rolünde; taban yarıçapı parametreli |
| crown | `crown`, `crown_ruby`, `crown_gems` | 148 çap x 86 | [crown.forma](crown.forma) · [önizleme](previews/crown.png) | Altın taç, taşlar ayrı parça; yarıçap ve yükseklik parametreli. Bu hali büyük: yarıçap 65 cm |
| hand-saw | `saw`, `saw_handle`, `saw_studs` | 104 x 8 x 37 | [hand-saw.forma](hand-saw.forma) · [önizleme](previews/hand-saw.png) | Sapı delikli el testeresi, pirinç perçinli; sap kalınlığı parametreli |
| lewis-gun | `stock`, `pad`, `grip`, `loop`, `body`, `slide`, `bolt`, `jacket`, `collar`, `muzzle`, `sight`, `pan`, `ribs`, `hub` | 165 x 37 x 42 | [lewis-gun.forma](lewis-gun.forma) · [önizleme](previews/lewis-gun.png) | Lewis tüfeği: ahşap dipçik, soğutma gömleği, üstte yuvarlak şarjör; renk rolleri `primary`, `secondary`, `trim`, `walnut`, `brass` |

Mikroskoptan sokak lambasına kadar beş obje `prop-builder` ajanıyla üretildi (ilk iki test koşusu). Son yedi obje
iki film için `prop-builder` siparişiyle üretildi: "Gökten Kedi Yağdı" (kedi sandığı, kargo uçağı, fare kapanı,
kazık ev) ve "Ay'ın Kralı" (ikaz feneri, taç, el testeresi). Lewis tüfeği "Avustralya Kuşlara Nasıl Yenildi"
filmi için sipariş edildi.

Yeni obje eklerken: `.forma` + `previews/<obje>.png` + bu tabloya bir satır.
