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
- Kural, seslendirmeye giden her metin için geçerlidir: ElevenLabs de yerel motor da rakamı yanlış okuyabilir.
- İlk tam filmde (Ay Profesörü) aynı kural ayrı bir "söylenen metin" dosyasıyla uygulandı; belirteç onun
  yerine geçer.

`gen_voice.py --dry-run` söylenen metni basar ve rakam kalan satırları uyarır; hiçbir servise bağlanmaz.
Belirteç ve komut çözümü `gen_voice.py --selftest` ile de denenebilir.

## Ses yolları

Üç yol var. Üçü de `<senaryo klasörü>/voice/` altına rail biçiminde `{w, s, e, beat}` olan
`words.json` yazar; film şablonları, altyazı ve `B(beat, "kelime")` çapaları bu dosyayı okur.

1. `templates/scripts/eleven_voice.py` — upstream'in (fahniazz) ElevenLabs yolu: `request` → onay →
   `approve` → `generate` → `use`. Her beat için ayrı istek atar, komşu satırları bağlam olarak geçirir.
   Kredi harcamadan önce fiyat çıkarır. Anahtar: `ELEVENLABS_API_KEY`. Türkçede biz henüz çalıştırmadık.
2. `templates/scripts/gen_voice.py` — senaryonun tamamını TEK seferde sentezler; motor seçilebilir:
   - `--engine elevenlabs`: ElevenLabs character alignment'ından kelime zamanları (anahtar:
     `ELEVEN_KEY` ya da `ELEVENLABS_API_KEY`).
   - `--engine openai`: OpenAI-uyumlu yerel sunucu (`/v1/audio/speech`): Kokoro-FastAPI, Speaches,
     LocalAI, Chatterbox-TTS-Server. Sunucu kelime timestamp'i veriyorsa (`--captions-url`, örn.
     Kokoro'nun `/dev/captioned_speech`'i) onu kullanır; yoksa yerel hizalayıcıya düşer.
   - `--engine command`: Piper gibi bir CLI; metin stdin'e gider, komut `{out}` yoluna WAV yazar.
   - Yerel kelime zamanlaması: `--align auto` sırasıyla backend timestamp → faster-whisper →
     whisper.cpp. Zorlamak için `--align backend|faster-whisper|whisper.cpp`.
   - Çıktı: `voice/voice.wav`, `voice/words.json`, `voice/voice_meta.json` (motor, ses, hizalayıcı,
     süre; anahtar yok).
3. `templates/scripts/words_from_voice.py` — elindeki bir `voice.wav` için kelime zamanları üretir:
   `python3 scripts/words_from_voice.py voice.wav stories/<slug>/SCRIPT.md voice/words.json --language tr`.
   Varsayılan faster-whisper; whisper.cpp için `--aligner whisper.cpp --whisper-cpp-bin ... --whisper-cpp-model ...`.
   Tablo, `%%%` satır biçimi ve `{{yazıyla|görünen}}` belirteçlerini destekler.

**Hangi yerel model?** Ahenk, Ahenk Cep, Trendyol-TTS, Qwen3 Türkçe, Pocket TTS Turkish ve
FreyaTTS-small `--engine command` ile gerçek hattan geçirildi. Ayrıca tam uzunlukta (237 kelime,
20 satır) **Chatterbox Multilingual V3**, **XTTS-v2** ve **Fish Audio S2-Pro** denendi; XTTS ve
S2-Pro aynı referans sesi klonladı. Hizalama/kelime doğruluğu, lisanslar, donanım ve sarmalayıcı
(stdin → `{out}` WAV) sözleşmesi: `references/TTS_MODELS.md`. Kısa özet:
CPU'da en hızlı ve en doğru **Ahenk Cep**; en yüksek kelime doğruluğu ve tek seferde temiz uzun
metin **Ahenk**; referans sesle klonlama **Qwen3 0.6B Türkçe** veya **Chatterbox V3** (MIT; yerleşik
sesi Türkçede aksanlı, doğal referans verin); hazır sesler/duygu etiketleri **Pocket TTS Turkish**.
Küçük modellerde (Qwen Tiny) uzun paragrafı sarmalayıcıda cümlelere bölün. XTTS-v2 ve S2-Pro
ticari kullanıma kapalıdır.

### Örnekler

```bash
# ElevenLabs, tek seferde
python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine elevenlabs

# Yerel OpenAI-uyumlu sunucu (Kokoro İngilizce içindir; Türkçe için Piper/Chatterbox/XTTS kullan)
python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine openai \
  --base-url http://127.0.0.1:8880/v1 --model kokoro --voice af_heart --language en \
  --captions-url http://127.0.0.1:8880/dev/captioned_speech

# Piper, Türkçe, faster-whisper hizalaması
python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine command \
  --command 'piper -m tr_TR-fettah-medium -f {out}' --language tr --align faster-whisper

# whisper.cpp ile hizalama (binary + ggml model yolları)
python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine command \
  --command 'piper -m tr_TR-fettah-medium -f {out}' --language tr \
  --align whisper.cpp --whisper-cpp-bin whisper-cli --whisper-cpp-model ggml-small.bin

# Chatterbox Multilingual V3 (MIT). Yerleşik ses Türkçede İngilizce aksanlıdır
# ("bronz" → "bronze"); 5-10 s doğal Türkçe referans verin.
# Kurulum: pip install "chatterbox-tts @ git+https://github.com/resemble-ai/chatterbox.git"
python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine command \
  --command 'python3 scripts/chatterbox_tts.py --ref native.wav --out {out}' \
  --language tr --align faster-whisper

# Ahenk Cep (CC BY 4.0, CPU). HF anlık görüntüsünü kendisi indirir.
python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine command \
  --command 'python3 scripts/ahenk_cep_tts.py --out {out}' --language tr \
  --align faster-whisper
```

Cümle cümle üreten modellerde (Chatterbox, Qwen3 TTS Tiny, Pocket TTS) önce satırları ayrı WAV'lara
yazın, sonra birleştirin ve hizalayın:

```bash
python3 scripts/assemble_take.py out/lines stories/<slug>/voice/voice.wav \
  --target-duration 76.369 --meta out/take.json
python3 scripts/words_from_voice.py stories/<slug>/voice/voice.wav stories/<slug>/SCRIPT.md \
  stories/<slug>/voice/words.json --language tr
# Kontrol: transkript + WER (sayılar WER'i şişirir; transkripti okuyun)
python3 scripts/asr_wer.py stories/<slug>/voice/voice.wav stories/<slug>/SCRIPT.md --language tr
```

Alternatif bir okumayı kanonik kaydı bozmadan denemek için:

```bash
python3 scripts/make_words_ts.py stories/<slug>/voice/words.json src/videos/<name>/words.ts
sh scripts/with_take.sh stories/<slug>/voice_alt stories/<slug>/voice \
  src/videos/<name>/words.ts -- npm run render
```

`with_take.sh` kanonik `voice.wav`, `words.json` ve `words.ts` dosyalarını `<voice>/.canonical/`
altına yedekler ve komut bitince birebir geri koyar; `--keep` verirseniz okuma kurulu kalır.
`.canonical/` dizinini `.gitignore`'a ekleyin.

Aynı ayarlar ortam değişkenleriyle de verilir: `VOICE_ENGINE`, `LOCAL_TTS_URL`, `LOCAL_TTS_MODEL`,
`LOCAL_TTS_VOICE`, `LOCAL_TTS_CAPTIONS_URL`, `LOCAL_TTS_CMD`, `VOICE_LANGUAGE`, `VOICE_ALIGN`,
`WHISPER_MODEL`, `WHISPER_CPP_BIN`, `WHISPER_CPP_MODEL`. Ayrıntılı tablo: kök `README.md`.

Python tarafı: `ffmpeg` ve `numpy` gerekir. Yerel hizalama için isteğe bağlı paketler
`templates/scripts/requirements-voice.txt` içinde (`pip install -r templates/scripts/requirements-voice.txt`);
faster-whisper isteğe bağlıdır, whisper.cpp Python paketi istemez.

**Eski yol:** `templates/tr/gen_voice_el.py` kaldırıldı; aynı işi `gen_voice.py --engine elevenlabs`
yapar. Eski komut yerine `python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md` kullan.

## Senaryo kuralları

- `gen_voice.py` / `words_from_voice.py` biçimi: üstte notlar, `%%%` ayırıcı, sonra HER SATIR BİR CÜMLE.
  Beat numarası satır numarasıdır ve 0'dan başlar (`goddard` şablonu gibi); upstream `rail` şablonu için
  `--beat-from 1` ver. Tablo biçiminde (`| # | Beat | Narration |`) beat numarası tablodan gelir.
- Türkçe harfler hizalamada korunur (`ı ş ğ ü ö ç`); `words.json` senaryonun kendi yazımını taşır.
- Doğal anlatıcı Türkçesi yaz: kısa cümleler, etkin çatı, günlük söyleyiş; kelimesi kelimesine çeviri değil.
- Şablonlar (`goddard`, `rail`) `B(beat, "kelime", k)` çapalarıyla çalışır ve kelimeyi bulamazsa HATA verir.
  Çapalar yalnızca `story.ts`'te değil, `cast.ts` ve `layout.ts`'te de var. Belirteçli bir sayı görünen
  biçimiyle aranır: ilk satır için `B(0, "1920'de")`.

## Gömülü tek satır altyazı

`templates/tr-subtitle/Subtitle.tsx` ve aynı klasördeki `README.md`. Varsayılan AÇIKTIR. Altyazı,
`words.json`'daki kelimeleri birleştirir; sayılar belirteçteki görünen biçimle görünür.
