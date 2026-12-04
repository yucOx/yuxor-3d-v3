# Türkçe ses + senaryo notları

## İki ses yolu

İkisi de ElevenLabs kullanır ve ikisi de kelime zamanlamasını character alignment'tan alır (whisper gerekmez).
Ama yazdıkları kelime biçimi farklıdır:

1. `templates/scripts/eleven_voice.py` — upstream'in (fahniazz) kendi yolu, rail hattının biçimini yazar:
   `stories/<slug>/voice/words.json` = `{w, s, e, beat}`. Akış: `request` (ne üretileceğini ve fiyatını
   gösterir, kredi harcamaz) → kullanıcı onayı → `approve` → `generate` → `use`. Her beat için ayrı istek
   atar, komşu satırları bağlam olarak geçirir. Anahtar: `ELEVENLABS_API_KEY` (ortam değişkeni ya da proje
   `.env`). **Türkçede biz henüz çalıştırmadık.**
2. `templates/tr/gen_voice_el.py` — Türkçede kullanılmış yol: senaryonun tamamını TEK istekte sentezler
   (`eleven_multilingual_v2`; cümleler arası geçiş TTS'in kendisinde kalır) ve `voice.wav` + `words.json` +
   `words.ts` yazar. Biçimi `{w, s, d, sent}` — bu, eski tek-hikâyeli şablonun (molasses hattı) biçimidir;
   rail için `sent -> beat`, `s + d -> e` çevir. Anahtar: `ELEVEN_KEY`.
   Kullanım: `python3 gen_voice_el.py script/SCRIPT_TR.md`

## Senaryo kuralları

- `gen_voice_el.py` biçimi: üstte notlar, `%%%` ayırıcı, sonra HER SATIR BİR CÜMLE. Cümle içinde cümle bitiren
  nokta kullanma ("Saat on ikide." değil, "Saat on ikide panolar havaya uçtu.") — nokta cümleyi böler ve beat
  numaraları kayar.
- Doğal anlatıcı Türkçesi yaz: kısa cümleler, etkin çatı, günlük söyleyiş; kelimesi kelimesine çeviri değil.
- Rail şablonu `B(beat, "kelime", k)` çapalarıyla çalışır ve kelimeyi bulamazsa HATA verir. Çapalar yalnızca
  `story.ts`'te değil, `cast.ts` ve `layout.ts`'te de var.

## Gömülü tek satır altyazı

`templates/tr-subtitle/Subtitle.tsx` → `README.md`'si aynı klasörde. Varsayılan AÇIKTIR.
