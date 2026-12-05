# Türkçe ses + senaryo notları

## Sayılar yazıyla söylenir

Seslendirme servisi Türkçede rakamları yanlış okuyor: yıllar, ondalık ayracı, model adları. Bu yüzden
seslendirilecek metinde her sayı **yazıyla** yazılır; altyazıda ve `story.ts` çapalarında rakam görünür.
İkisi tek satırda, bir belirteçle verilir: önce söylenen, sonra görünen biçim.

```
{{bin dokuz yirmide|1920'de}} bir profesör, Ay'a roket göndermeyi önerdi.
Roket {{on iki virgül beş|12,5}} metre yükseldi.
Savaşın roketi {{ve iki|V-2}}, onun jiroskopunu taşıyordu.
```

- Ekleri belirtecin içine, iki tarafta da yaz: `{{bin dokuz yirmide|1920'de}}`. Dışarıda kalan ek ayrı bir
  kelime olur ve altyazıda "1920 'de" diye görünür.
- Kesirler ve ölçüler okunduğu gibi yazılır: `{{on iki buçuk|12,5}}`, `{{saatte doksan|90 km/sa}}`.
- Kural, seslendirme servisine giden her metin için geçerlidir.
- İlk tam filmde (Ay Profesörü) aynı kural ayrı bir "söylenen metin" dosyasıyla uygulandı; belirteç onun
  yerine geçer.

`gen_voice_el.py --dry-run` söylenen metni basar ve rakam kalan satırları uyarır; kota harcamaz.
Belirteç çözümü `gen_voice_el.py --selftest` ile servise bağlanmadan denenebilir.

## İki ses yolu

İkisi de ElevenLabs kullanır ve ikisi de kelime zamanlamasını character alignment'tan alır (whisper gerekmez).
Ama yazdıkları kelime biçimi ve sayıların ele alınışı farklıdır:

1. `templates/scripts/eleven_voice.py` — upstream'in (fahniazz) kendi yolu: `request` → onay → `approve` →
   `generate` → `use`. Her beat için ayrı istek atar, komşu satırları bağlam olarak geçirir.
   `stories/<slug>/voice/words.json` = `{w, s, e, beat}` yazar. Anahtar: `ELEVENLABS_API_KEY`.
   Sayılar için söylenen metni onaydan önce `elevenlabs_request.json` içinde elle yazıya çevir; bu yolda
   altyazı da söylenen biçimi gösterir. Türkçede biz henüz çalıştırmadık.
2. `templates/tr/gen_voice_el.py` — Türkçede kullanılan yol: senaryonun tamamını TEK istekte sentezler
   (`eleven_multilingual_v2`) ve `<senaryo klasörü>/voice/` altına `voice.wav` ile rail biçiminde
   `{w, s, e, beat}` olan `words.json` yazar. Belirteçleri kendisi çözer. Anahtar: `ELEVEN_KEY` ya da
   `ELEVENLABS_API_KEY`. Kullanım: `python3 gen_voice_el.py stories/<slug>/SCRIPT.md`

## Senaryo kuralları

- `gen_voice_el.py` biçimi: üstte notlar, `%%%` ayırıcı, sonra HER SATIR BİR CÜMLE. Beat numarası satır
  numarasıdır (1'den başlar).
- Cümle içinde cümle bitiren nokta kullanma ("Saat on ikide." değil, "Saat on ikide panolar havaya uçtu."):
  nokta cümleyi böler ve beat numaraları kayar.
- Doğal anlatıcı Türkçesi yaz: kısa cümleler, etkin çatı, günlük söyleyiş; kelimesi kelimesine çeviri değil.
- Rail şablonu `B(beat, "kelime", k)` çapalarıyla çalışır ve kelimeyi bulamazsa HATA verir. Çapalar yalnızca
  `story.ts`'te değil, `cast.ts` ve `layout.ts`'te de var. Belirteçli bir sayı görünen biçimiyle aranır:
  `B(1, "1920'de")`.

## Gömülü tek satır altyazı

`templates/tr-subtitle/Subtitle.tsx` ve aynı klasördeki `README.md`. Varsayılan AÇIKTIR. Altyazı,
`words.json`'daki kelimeleri birleştirir; sayılar belirteçteki görünen biçimle görünür.
