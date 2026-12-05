# Prop siparişi — <film adı>

Ana oturum bu dosyayı doldurur ve `prop-builder` ajanına verir. Ajan yalnızca "Çıktı klasörü"ne yazar.

- **Skill klasörü:** <kurulu yuxor-3d-v3 klasörü, örn. `~/.claude/skills/yuxor-3d-v3`>
- **Çıktı klasörü:** <proje>/props/
- **Görünüm:** kalın çizgi konturu + düz iki tonlu gölgeleme; obje 360 piksel genişlikte de tanınmalı.
- **Önce kütüphaneye bak:** `templates/forma/library/index.md` (benzer obje varsa uyarla).

## <obje_adı>   (küçük harf, tek kelime: dosya adı ve parça öneki olur)

- **Ne:** <günlük dille tek cümle>
- **Gerçek boyut (cm):** <genişlik x derinlik x yükseklik>
- **Ayrı parçalar** (hareket eden ya da ayrı renk alacak olanlar): <parça_adı: ne>
- **Ön yüz:** <kameranın görmesi gereken taraf, örn. "emzik önde"> — ön, Forma'da `-Y` yönüdür
- **Nereden görünecek:** <yakın çekim / orta / geniş; kamera açısı: göz hizası, yukarıdan, ...>
- **Şu diye tanınmalı:** "<izleyicinin objeyi adlandıracağı şey>"
- **Yapma:** <örn. yazı koyma, sapı ince yapma>

## <obje_adı 2>
...

---
Bu dosya ajanın okuduğu SİPARİŞ'tir. Ajan dönünce yapılacaklar (önizlemeyi brief ile karşılaştırma,
sahneye yerleştirme, malzeme, kütüphaneye ekleme) bu dosyaya YAZILMAZ; SKILL.md'nin "Props: Forma and the prop-builder agent" bölümünün
3. ve 4. adımlarındadır.
