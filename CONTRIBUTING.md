# Katkı / Contributing

## Türkçe

Hata raporları, belge düzeltmeleri, yeni objeler ve yeni görünümler memnuniyetle karşılanır.

- **Bir değişiklik, bir pull request.** Neyi ve neden değiştirdiğini kısa yaz.
- **Commit başlığı:** `Alan: ne değişti` (örneğin `README: ...`, `yuxor-3d-v3: ...`).
- **PR açmadan önce** CI ile aynı sözdizimi kontrollerini çalıştır:

  ```bash
  python3 -m py_compile $(git ls-files '*.py')
  for f in $(git ls-files '*.mjs' '*.js'); do node --check "$f"; done
  ```

- **Belgeler:** `README.md` (Türkçe) ve `README.en.md` (İngilizce) aynı içeriği taşır; birini değiştirince
  öbürünü de güncelle. Göreceli bağlantıların bir dosyaya gittiğinden emin ol.
- **Obje eklerken:** kaynağı `.forma`, önizlemesi ve `templates/forma/library/index.md`'ye bir satır.
  Betik `npx -y -p forma-3d forma-3d eval --scene --strict` ile `ERR` ve `WARN` vermeden derlenmeli.
- **Kurallar:** kişisel yol, API anahtarı ve `.env` dosyası commit edilmez. Telifli materyal (referans kare,
  video, müzik, oyun dokusu, adı bilinen karakter) depoya girmez. Başkasının betiği yalnızca lisansı izin
  veriyorsa ve atıfla eklenir.
- **Upstream:** Minecraft skill'leri ve `engines/minecraft/` bu depoda değiştirilmez; onlara katkı
  [upstream deposuna](https://github.com/fahniazz/claude-shorts-skills) yapılır.

## English

Bug reports, documentation fixes, new props and new looks are welcome.

- **One change, one pull request**, with a short note on what changed and why.
- **Commit subject:** `Area: what changed` (for example `README: ...`, `yuxor-3d-v3: ...`).
- **Before you open a pull request**, run the same syntax checks as CI (commands above).
- **Docs:** `README.md` (Turkish) and `README.en.md` (English) carry the same content; update both together,
  and make sure every relative link resolves.
- **Adding a prop:** the `.forma` source, its preview, and one row in `templates/forma/library/index.md`. The
  script must build with `npx -y -p forma-3d forma-3d eval --scene --strict` without an `ERR` or `WARN` line.
- **Rules:** no personal paths, API keys or `.env` files in commits. No copyrighted material (reference frames,
  footage, music, game textures, named characters). Someone else's script is added only when its license allows
  it, with attribution.
- **Upstream:** the Minecraft skills and `engines/minecraft/` are not changed in this repository; contribute to
  them in the [upstream repository](https://github.com/fahniazz/claude-shorts-skills).
