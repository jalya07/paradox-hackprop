# Doxie AI

Fakturasız xətt abunəçiləri üçün Azərbaycan dilində süni intellekt köməkçisi. Paket seçir, hesabı yoxlayır, razılıqdan sonra paketi alır və balansdan niyə pul tutulduğunu tapmağa kömək edir.

**HackProp 2026, T15 PARADOX:** Jalə Həsənli (backend, AI, inteqrasiya), Dəniz Qəribli (dizayn, təqdimat)

- Çat: https://paradox-hackprop-production.up.railway.app
- API: `POST https://paradox-hackprop-production.up.railway.app/chat`

![Ödəniş bölgüsü olan təklif](docs/offer.png)

## Nə bacarır?

| İmkan | Necə işləyir |
|---|---|
| Paket alışı | Balansı, xətti və 95% qaydasını yoxlayır, ödənişi bölür, aydın razılıqdan sonra bir dəfə alır |
| Dəstək | Balans, tarif, rominq və bağlı xətt üzrə addımlar verir, mənbə kodlarını göstərir |
| **Pul niyə tutuldu?** (əlavə funksiya) | Məbləğə görə 30 ödənişli xidmət arasında uyğun gələni tapır, dayandırma SMS-ini və operator üçün mətni hazırlayır |
| Növbəti ödəniş | Alışdan sonra yenilənmə məbləğini və çatışmayan vəsaiti göstərir |
| Operatora mesaj | Söhbəti və hesabın vəziyyətini bir mesajda toplayır |

## Əsas qərar: pulu süni intellekt yox, kod idarə edir

```
Müştəri mesajı
   ├─ hesab xidməti: GET /account
   ├─ axtarış (BM25): ən yaxın 6 bölmə
   ▼
Dil modeli: niyyəti müəyyən edir (cavab, təklif, təsdiq, imtina...) və mətni yazır
   ▼
Adi kod: qaydalar, məbləğlər, təklif, razılığın ikinci yoxlanması, POST /activate
   ▼
Cavab + mənbə kodları
```

- Model paketi özü ala bilmir. Alış yalnız qüvvədə olan təklif və aydın razılıq olduqda kodla icra edilir.
- Təklif bir dəfə istifadə olunur. İmtina, yeni şərt və ya xəta onu ləğv edir.
- Eyni `request_id` ikinci ödəniş yaratmır. Cavab itərsə, yenidən ödəmirik, hesabdakı qəbzi yoxlayırıq.
- `account_token` modelə, brauzerə və jurnala ötürülmür.
- Əsas model cavab verməsə, ehtiyat model işə düşür.

## Məlumat necə seçilir?

Bilik bazası kiçikdir, ona görə modelə bütöv verilir. Axtarış isə ən uyğun bölmələri göstərir. Ölçmə nəticəsi: təkcə axtarış lazımi bölməni halların 74%-ində ilk 6 nəticədə tapır, çünki bəzən cavab sualdan yox, hesabın vəziyyətindən asılıdır. Buna görə hər ikisindən istifadə edirik.

## Sınaqlar

| Sınaq | Nəticə (19 dekabr 2026) |
|---|---|
| `check_public.py`, təşkilatçıların texniki yoxlaması | 18/18 |
| `test_quality.py`, öz ssenarilərimiz | 31/31 |
| `test_hard.py`, çətin hallar: səhv yazı, aldatma cəhdi, kobudluq | 25/26 |
| `test_load.py`, 15 eyni vaxtda alış | 15/15, təkrar ödəniş yoxdur |
| Orta cavab müddəti | təxminən 2,3 saniyə |

Modelin cavabları bir qədər dəyişə bilər, ona görə nəticə hər işə salmada 1 ssenari fərqlənə bilər.

## İşə salmaq

Python 3.13 və OpenAI API açarı lazımdır.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # LLM_API_KEY dəyərini yazın
sh start.sh               # http://127.0.0.1:8080
```

Sınaqlar üçün ikinci terminalda `python test_quality.py` yazın. İnterfeys hazır yığılıb. Dəyişmək üçün: `cd frontend && npm ci && npm run build`.

| Dəyişən | Təyinatı |
|---|---|
| `HP_URL` | `/chat` üçün hesab xidməti. Yarışda təşkilatçının ünvanı, kompüterdə `http://127.0.0.1:8765` |
| `PRACTICE_URL` | Veb-səhifənin sınaq hesabları, susmaya görə `http://127.0.0.1:8765` |
| `LLM_BASE_URL`, `LLM_API_KEY` | Dil modelinin ünvanı və açarı |
| `LLM_MODEL`, `LLM_EFFORT` | `gpt-6-luna`, `low` |
| `LLM_BACKUP` | `gpt-5.6-luna` |

Digər parametrlər: cavab üçün ən çoxu 800 token, JSON formatı, vaxt həddi əsas model üçün 7, ehtiyat üçün 4 saniyə. Modelin təlimatları `app/prompt.md` və `app/llm.py` (`REMINDER`) fayllarındadır.

## Fayllar

| Fayl | Məzmun |
|---|---|
| `app/main.py` | Server, `/chat`, səhifə və sorğu limitləri |
| `app/assistant.py` | Dialoq yaddaşı, təklif və razılıq |
| `app/purchase.py` | Qaydalar, ödəniş bölgüsü, alış |
| `app/llm.py`, `app/prompt.md` | Dil modeli və təlimatlar |
| `app/kb.py`, `app/search.py` | Bilik bazası və axtarış |
| `app/charges.py` | Tutulmanın mümkün səbəbləri |
| `frontend/` | İnterfeysin mənbə kodu (React) |

## Məhdudiyyətlər

- Hesab xidmətində tutulmaların tarixçəsi yoxdur, ona görə səbəb ehtimal kimi göstərilir.
- Balans yükləmə və tarif dəyişikliyi icra edilmir, köməkçi yalnız qaydasını izah edir.
- Söhbət yaddaşı serverdədir və server yenidən başladıqda silinir.

## İstifadə olunan hazır işlər

Təşkilatçıların başlanğıc paketi (`service.py`, `hp_client.py`, `kb/`, yoxlama skriptləri), FastAPI, Uvicorn, OpenAI SDK, React, Vite, Tailwind CSS, Inter şrifti. Axtarışda açıq BM25 düsturundan istifadə edilib. Kodun hazırlanmasında süni intellekt köməkçisindən (Claude) istifadə olunub.

Təşkilatçıların ilkin təlimatı: [KIT_README.md](KIT_README.md)
