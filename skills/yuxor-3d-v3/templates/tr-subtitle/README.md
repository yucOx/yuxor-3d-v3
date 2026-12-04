# Gömülü tek satır altyazı (Subtitle.tsx)

`SubtitleTrack`, `words.json`'daki (`{w, s, e, beat}`) her beat'i tek satırlık parçalar hâlinde filmin içine
çizer: uzun cümleler ≤44 karaktere bölünür (tercihen virgül / iki nokta / noktalı virgülden sonra), parçalar
cümle süresine orantılı biçimde sırayla gösterilir. Varsayılan AÇIK; `inputProps { subs: false }` ile kapanır.

Kullanım: dosyayı kompozisyonun yanına kopyala, `words.json`'u içe aktar ve 3D canvas'ın ÜSTÜNE ekle:

```tsx
import WORDS from "../../../stories/<slug>/voice/words.json";
import { SubtitleTrack } from "./Subtitle";

<AbsoluteFill>
  {/* ... ThreeCanvas ... */}
  <SubtitleTrack words={WORDS} />
</AbsoluteFill>
```

Biçim notu: eski `{w, s, d, sent}` biçimini kullanıyorsan önce `sent -> beat`, `s + d -> e` çevir.

Ayrı yeşil ekran altyazı klibi (skill `yuxor-3d-v3-captions`) yalnızca kullanıcı açıkça isterse üretilir.
