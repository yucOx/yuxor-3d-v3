# Gömülü tek satır altyazı (Subtitle.tsx)

`SubtitleTrack`, `words.json`'daki (`{w, s, e, beat}`) her beat'i tek satırlık parçalar hâlinde filmin içine
çizer. Varsayılan AÇIK; `inputProps { subs: false }` ile kapanır.

Kullanım: dosyayı kompozisyonun yanına kopyala, `words.json`'u içe aktar ve 3D canvas'ın ÜSTÜNE ekle:

```tsx
import WORDS from "../../../stories/<slug>/voice/words.json";
import { SubtitleTrack } from "./Subtitle";

<AbsoluteFill>
  {/* ... ThreeCanvas ... */}
  <SubtitleTrack words={WORDS} max={26} />
</AbsoluteFill>
```

## Zamanlama

Bir parça, ilk kelimesi seslendirilirken belirir (`words.json`'daki kelime zamanı) ve sonraki parça başlayana
değinde kalır. Anlatım ne kadar düzensiz olursa olsun (uzun sayılar, duraklar) ses o satıra varmadan satır
görünmez. Beat'e bölünmüş parçalar beat süresine orantılı dağıtılmaz; her parçanın kendi başlangıç anı vardır.

## Satır bölme

`max` karakteri (varsayılan 26) aşmamak için satır, en düşük maliyetli yerlerden bölünür: duraklama
noktalama işaretleri (`,`, `:`, `;`, `—`) ucuz; bir edat/bağlaç ya da "bir", "tek", "ve" gibi kelimelerde
bitmek pahalı; iki büyük harfli kelimenin arasında bölmek (özel ad: New | York) en pahalı. Bölmeler yalnızca
beat içinde yapılır; bir parça hiçbir zaman iki senaryo satırına yayılmaz.

Biçim notu: eski `{w, s, d, sent}` biçimini kullanıyorsan önce `sent -> beat`, `s + d -> e` çevir.

Ayrı yeşil ekran altyazı klibi (skill `yuxor-3d-v3-captions`) yalnızca kullanıcı açıkça isterse üretilir.

## İki yol da teslim edildi

Bu kelime-zamanlı bileşen teslim edilmiş bir filmde kullanıldı ("Kesilmiş İpin Dersi" / Otis). "Ay
Profesörü"nün ana projesi ise ikinci turda basit orantı dağıtımına geri döndü (satırlar cümle süresine
orantılı, `chunkLine`, max 44). İki yol da teslim edilmiş filmde var; seçimi film yapar.
