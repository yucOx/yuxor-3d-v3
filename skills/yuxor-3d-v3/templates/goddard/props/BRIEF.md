# Prop siparişi — Ay Profesörü (Goddard vs New York Times)

- **Skill klasörü:** `<skill klasörü>`
- **Çıktı klasörü:** `<proje>/props/`
- **Görünüm:** kalın çizgi konturu + düz iki tonlu gölgeleme; obje 360 piksel genişlikte de tanınmalı.
- **Önce kütüphaneye bak:** `templates/forma/library/index.md` — masa üstü gaz lambası için kütüphanedeki
  `oil-lamp` yeniden kullanılacak (YENİDEN ÜRETME, sadece not); benzer roket objesi yok.

Bu film 1920'ler: laboratuvar teleskobu, üç roket ve bir fırlatma kulesi. Rakamlar cm; roketler gerçek
ölçülerinde DEV — glb zaten metre, sorun değil.

## nell   (Goddard'ın 1926 sıvı yakıtlı roketi "Nell")

- **Ne:** dünyanın ilk sıvı yakıtlı roketi — ince çelik iskelet içinde iki yakıt tankı, en üstte yukarı bakan motor+nozül (1926'da motor tepedeydi, bu detay görünsün).
- **Gerçek boyut (cm):** 60 x 60 x 300
- **Ayrı parçalar:** `nell_frame`: ince çelik iskelet (4 dikme + halkalar); `nell_tank_oxy`: alt-orta sıvı oksijen tankı (silindir, çelik grisi); `nell_tank_fuel`: üst-orta benzin tankı (bakır/kızıl kahve); `nell_engine`: tepedeki motor bloğu (koyu); `nell_nozzle`: en tepede yukarı açılan çan nozül (koyu pirinç)
- **Ön yüz:** silindirik, her yön benzer; nozül tepede olacak şekilde dursun
- **Nereden görünecek:** KAHRAMAN obje — 4-6 m yakın çekim (göz hizasından hafif yukarı) ve 12 m geniş
- **Şu diye tanınmalı:** "ilk sıvı yakıtlı roket" — tepede nozül, iskelet içinde tanklar
- **Yapma:** yazı koyma; kanatçık koyma (1926 aracı kanatsızdı); nozülü aşağı bakırma

## saturn   (Satürn V, Apollo 11'in ay roketi)

- **Ne:** üç kademeli dev beyaz ay roketi; alttan iten büyük motor bölümü, üstte ince kaçış kulesi çubuğu.
- **Gerçek boyut (cm):** 1000 çap x 11000 yükseklik
- **Ayrı parçalar (ÜÇ KADEME AYRI — sahnede ayrılıyorlar):** `saturn_s1`: alt kademe (beyaz silindir + 4 büyük kanatçık + siyah motor güvertesi); `saturn_s2`: orta kademe (beyaz silindir, üst-alt sınırında koyu halkalar); `saturn_s3`: üst kademe + burun konisi + tepede ince siyah kaçış kulesi çubuğu
- **Önüz:** simetrik; dikey duracak şekilde
- **Nereden görünecek:** 30 m'den alçak açıdan çok geniş; tepeye doğru bakış; ayrılma anı orta plan
- **Şu diye tanınmalı:** "Satürn V" — beyaz gövde + siyah şerit düzeni + tepedeki çubuk
- **Yapma:** YAZI YOK (U.S.A./bayrak yok — ekrana yazı gelmez); pencereler yok; kanatçıkları unutma (alt kademede 4 adet)

## v2   (V-2, savaşın balistik roketi)

- **Ne:** koyu haki askeri roket; altta 4 kanatçık, üstte siyah konik burun.
- **Gerçek boyut (cm):** 170 çap x 1400 yükseklik
- **Ayrı parçalar:** `v2_body`: gövde (koyu haki/yeşil-gri); `v2_fins`: alttaki 4 kanatçık (koyu gri); `v2_nose`: siyah konik burun
- **Önüz:** simetrik
- **Nereden görünecek:** gece 15-20 m geniş + kısa orta plan; altında turuncu parlayacak
- **Şu diye tanınmalı:** "V-2" — bütün gövdeli, kanatçıklı, konik burunlu askeri roket
- **Yapma:** yazı/amblem koyma; gövdeyi parlak yapma (mat koyu)

## telescope   (pirinç tripodel refraktör teleskop)

- **Ne:** 1920 laboratuvar teleskobu — ahşaptripod üzerinde pirinç tüp, hafif yukarı eğik.
- **Gerçek boyut (cm):** 45 x 45 x 125
- **Ayrı parçalar:** `telescope_tripod`: üç ahşap bacak + pirinç bağlantı; `telescope_tube`: pirinç tüp + oküler (hafif yukarı eğik, 25°)
- **Ön yüz:** oküler kameraya baksın (-Y); tüpün geniş ucu yukarı-arkaya
- **Nereden görünecek:** 2-4 m orta plan, pencere önünde
- **Şu diye tanınmalı:** "teleskop"
- **Yapma:** tüpü çok ince yapma; modern siyah plastik gibi yapma

## gantry   (fırlatma kulesi — kırmızı çelik kafes)

- **Ne:** Canaveral fırlatma kulesi — kırmızı boyalı açık çelik kafes kule, tepede vinç, rokete uzanan iki servis kolu.
- **Gerçek boyut (cm):** 600 x 600 x 11500
- **Ayrı parçalar:** `gantry_frame`: kırmızı kafes gövde (4 köşe kolonu + her 12 m'de yatay bağlar, çapraz elemanlar ince); `gantry_arm`: rokete uzanan 2 yatay servis kolu (ayrı malzeme: kırmızı); `gantry_crane`: tepedeki vinç bloğu
- **Önüz:** simetrik; rokete bakan tarafın -Y olması yeterli
- **Nereden görünecek:** 30-60 m geniş, alçak açı; kafes gözü yormasın, öğeler seyrek okunur olsun
- **Şu diye tanınmalı:** "fırlatma kulesi"
- **Yapma:** dolu duvar gibi kapalı yapma (kafes açık kalsın); yazı yok

---
Not: kütüphanedeki `oil-lamp` (gazyağı lambası) masa üstü praktik ışık olarak yeniden kullanılıyor — onu üretme.
