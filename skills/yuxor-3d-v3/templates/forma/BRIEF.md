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

## Ajan dönünce (ana oturum)

1. `previews/<obje>.png` dosyasına bak; brief'e uymuyorsa brief'i düzeltip aynı objeyi yeniden iste.
2. `.glb` dosyasını `public/<film>/` altına kopyala, `useFormaProps()` ile yükle, görünümün malzemelerini ver
   (`templates/forma/FormaProps.tsx`).
3. Kahraman obje için pipeline'ın 5. adımındaki 6 açılı görünüm kontrolünü bu sahnede yap.
4. Obje genel kullanımlıksa (kavanoz, lamba, masa...) `.forma` kaynağını ve önizlemesini skill'in
   `templates/forma/library/` klasörüne ekle, `index.md`'ye bir satır yaz ve repoya commit et.
