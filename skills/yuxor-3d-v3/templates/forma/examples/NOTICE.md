# Örnek betikler (Apache-2.0)

Bu klasördeki beş `.forma` dosyası [nexu-io/opengame](https://github.com/nexu-io/opengame) deposundan,
`templates/game-kits/props/blueprints/` altından değiştirilmeden kopyalanmıştır (5 Aralık 2026).
Lisansları Apache License 2.0; tam metin aynı klasördeki `LICENSE-APACHE-2.0.txt` dosyasındadır.

Bunlar yapı örnekleridir: `prop-builder` ajanı çok parçalı bir obje modellemeden önce ikisini okur.
Tarzları (oyun kiti) alınmaz, yazım biçimleri alınır: başlık bloğu, hareketli parçaların ayrı adlı düğümler
olması, her parçanın renk rolü taşıması.

| Dosya | Kategori | Parçalar |
|---|---|---|
| [treasure_chest.forma](treasure_chest.forma) | environment | `chest_base`, `chest_lid`, `lock_gem`, `lockplate`, `metal_trim` |
| [castle_gate.forma](castle_gate.forma) | environment | `wall`, `piers`, `trim_iron`, `banners`, `lanterns` |
| [brazier_pillar.forma](brazier_pillar.forma) | environment | `base_and_cap`, `shaft`, `bowl`, `flame_core` |
| [gear_pair.forma](gear_pair.forma) | mechanisms | `base_plate`, `gear_drive`, `gear_driven`, `axles`, `glow_caps` |
| [trophy_chalice.forma](trophy_chalice.forma) | mechanisms | `plinth`, `cup`, `handles`, `crown_gem`, `plaque` |

Not: bu betikler **metre** ile yazılmıştır (`units("cm")` satırı yoktur). Bu skill'in kütüphanesi santimetre
kullanır. Beşi de forma-3d 0.4.5 ile hatasız derlenir.
