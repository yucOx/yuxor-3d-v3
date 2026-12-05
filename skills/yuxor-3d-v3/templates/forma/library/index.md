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

Son beş obje `prop-builder` ajanıyla üretildi (ilk iki test koşusu).

Yeni obje eklerken: `.forma` + `previews/<obje>.png` + bu tabloya bir satır.
