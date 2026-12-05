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

Yeni obje eklerken: `.forma` + `previews/<obje>.png` + bu tabloya bir satır.
