<div align="center">

<img src="docs/banner.png" alt="Doxie AI" width="100%">

### Mobil abunəçi üçün Azərbaycan dilində danışan süni intellekt köməkçisi

[![Canlı sayt](https://img.shields.io/badge/Canlı_sayt-Aç-0f766e?style=for-the-badge)](https://paradox-hackprop-production.up.railway.app)
[![HackProp 2026](https://img.shields.io/badge/HackProp_2026-T15_PARADOX-d97706?style=for-the-badge)](#komanda)

![Python](https://img.shields.io/badge/Python_3.13-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Model](https://img.shields.io/badge/Model-GPT--6_Luna-111827)
![Railway](https://img.shields.io/badge/Railway-0B0D0E?logo=railway&logoColor=white)

[Nə bacarır](#nə-bacarır) · [Necə işləyir](#necə-işləyir) · [Nəticələr](#nəticələr) · [İşə salmaq](#işə-salmaq) · [Komanda](#komanda)

<img src="docs/demo.gif" alt="Paket alışı və tutulmanın izahı" width="85%">

</div>

---

## 💡 Problem

Abunəçi balansından niyə pul getdiyini bilmir, oxşar paketləri qarışdırır və cavab üçün operator gözləyir. Adi çat-bot isə sadəcə mətn qaytarır.

**Doxie problemi həll edir:** hesaba baxır, uyğun paketi tapır, razılıqdan sonra onu alır və itən qəpiyin səbəbini axtarır.

## ✨ Nə bacarır

| | İmkan | Nə edir |
|:-:|---|---|
| 🛒 | **Paket alışı** | Balansı, xətti və 95% qaydasını yoxlayır, ödənişi bölür, razılıqdan sonra bir dəfə alır |
| 🔍 | **Pul niyə tutuldu?** | Məbləğə görə 30 ödənişli xidmət arasında uyğun gələni tapır və dayandırma SMS-ini hazırlayır |
| ⏰ | **Növbəti ödəniş** | Yenilənəndə nə qədər tutulacağını və nə qədər çatmadığını əvvəlcədən deyir |
| 🛟 | **Dəstək** | Rominq, bağlı xətt və balans üzrə addımlar verir, mənbəni göstərir |
| 📋 | **Operatora mesaj** | Söhbəti və hesabın vəziyyətini bir mətndə toplayır |

<table>
<tr>
<td width="50%"><img src="docs/offer.png" alt="Təklif"><br><sub><b>Təklif.</b> Hər balansdan nə qədər tutulacağı bir baxışda görünür</sub></td>
<td width="50%"><img src="docs/charges.png" alt="Tutulmanın izahı"><br><sub><b>Pul niyə tutuldu?</b> Uyğun xidmətlər və onları dayandırmaq yolu</sub></td>
</tr>
<tr>
<td><img src="docs/success.png" alt="Uğurlu alış"><br><sub><b>Nəticə.</b> Yeni qalıqlar və növbəti ödəniş</sub></td>
<td><img src="docs/after.png" alt="Xidmətin qeydləri"><br><sub><b>Sübut.</b> Hesab xidmətinin öz qeydləri: neçə alış olub və nə tutulub</sub></td>
</tr>
</table>

<div align="center">
<img src="docs/mobile_home.png" width="24%" alt="Telefon, əsas səhifə">&nbsp;&nbsp;
<img src="docs/mobile.png" width="24%" alt="Telefon, təklif">&nbsp;&nbsp;
<img src="docs/mobile_dark.png" width="24%" alt="Telefon, qaranlıq mövzu">
</div>

## 🧠 Necə işləyir

> **Əsas qərar:** süni intellekt anlayır və izah edir, pulu isə adi kod idarə edir.

```mermaid
flowchart LR
    U([Müştəri]) --> S[Server]
    S --> H[(Hesab xidməti)]
    S --> R[Axtarış BM25<br>ən yaxın 6 bölmə]
    H --> L{{Dil modeli<br>niyyət və mətn}}
    R --> L
    L --> K[Adi kod<br>qaydalar, məbləğ, razılıq]
    K -->|yalnız aydın razılıqdan sonra| P[Alış]
    K --> A([Cavab və mənbələr])
    P --> A
```

**Təhlükəsizlik**

- 🔒 Model paketi özü ala bilmir, kod razılığı ikinci dəfə yoxlayır.
- 🔁 Eyni sorğu ikinci ödəniş yaratmır. Cavab itərsə, yenidən ödəmirik, hesabdakı qəbzi yoxlayırıq.
- 🙈 `account_token` modelə, brauzerə və jurnala ötürülmür.
- 🧯 Əsas model cavab verməsə, ehtiyat model işə düşür.

**Niyə təkcə RAG yox?** Ölçdük: axtarış lazımi bölməni halların **74%**-ində tapır, çünki bəzən cavab sualdan yox, hesabın vəziyyətindən asılıdır. Baza kiçikdir, ona görə modelə bütöv verilir, axtarış isə istiqamət göstərir.

## 📊 Nəticələr

<div align="center">

| 18/18 | 31/31 | 25/26 | 15/15 | 2,3 san |
|:-:|:-:|:-:|:-:|:-:|
| təşkilatçıların texniki yoxlaması | öz ssenarilərimiz | çətin hallar və aldatma cəhdləri | eyni vaxtda alış, təkrar ödəniş yoxdur | orta cavab vaxtı |

</div>

<sub>19 dekabr 2026. Modelin cavabları bir qədər dəyişir, ona görə nəticə 1 ssenari fərqlənə bilər.</sub>

## 🚀 İşə salmaq

Python 3.13 və OpenAI API açarı lazımdır.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # LLM_API_KEY dəyərini yazın
sh start.sh               # http://127.0.0.1:8080
```

<details>
<summary><b>Dəyişənlər və modelin parametrləri</b></summary>

| Dəyişən | Təyinatı |
|---|---|
| `HP_URL` | `/chat` üçün hesab xidməti. Yarışda təşkilatçının ünvanı, kompüterdə `http://127.0.0.1:8765` |
| `PRACTICE_URL` | Veb-səhifənin sınaq hesabları, susmaya görə `http://127.0.0.1:8765` |
| `LLM_BASE_URL`, `LLM_API_KEY` | Dil modelinin ünvanı və açarı |
| `LLM_MODEL`, `LLM_EFFORT` | `gpt-6-luna`, `low` |
| `LLM_BACKUP` | `gpt-5.6-luna` |

Cavab ən çoxu 800 token, JSON formatı. Vaxt həddi əsas model üçün 7, ehtiyat üçün 4 saniyə. Modelin təlimatları: `app/prompt.md` və `app/llm.py` (`REMINDER`).

</details>

<details>
<summary><b>API: POST /chat</b></summary>

```json
{"session_id": "s_1", "request_id": "r_1", "message": "28 günlük 3 GB əlavə internet al.", "account_token": "..."}
```
```json
{"reply": "3 GB internet paketi 28 gün üçün 9 manatdır...", "source_ids": ["NET-01", "GEN-01", "HP-05"]}
```

</details>

<details>
<summary><b>Sınaqlar</b></summary>

`sh start.sh` işləyərkən ikinci terminalda:

```sh
python check_public.py     # təşkilatçıların açıq ssenariləri
python test_quality.py     # məna, mənbə, pul və vaxt
python test_hard.py        # səhv yazı, aldatma, kobudluq
python test_load.py        # 15 eyni vaxtda alış
python test_search.py      # axtarışın dəqiqliyi
```

</details>

<details>
<summary><b>Layihənin quruluşu</b></summary>

| Fayl | Məzmun |
|---|---|
| `app/main.py` | Server, `/chat`, səhifə və sorğu limitləri |
| `app/assistant.py` | Dialoq yaddaşı, təklif və razılıq |
| `app/purchase.py` | Qaydalar, ödəniş bölgüsü, alış |
| `app/llm.py`, `app/prompt.md` | Dil modeli və təlimatlar |
| `app/kb.py`, `app/search.py` | Bilik bazası və axtarış |
| `app/charges.py` | Tutulmanın mümkün səbəbləri |
| `frontend/` | İnterfeysin mənbə kodu. Yığmaq: `npm ci && npm run build` |

</details>

## ⚠️ Məhdudiyyətlər

- Tutulmaların tarixçəsi hesab xidmətində yoxdur, ona görə səbəb ehtimal kimi göstərilir.
- Balans yükləmə və tarif dəyişikliyi icra edilmir, Doxie yalnız yolunu izah edir.
- Söhbət yaddaşı server yenidən başladıqda silinir.

## Komanda

| | Rol |
|---|---|
| **Jalə Həsənli** · [GitHub](https://github.com/jalya07) · [LinkedIn](https://linkedin.com/in/jalya-hesenli-35455535a) | Komanda lideri, backend, AI, inteqrasiya |
| **Dəniz Qəribli** | Dizayn, loqo, təqdimat |

<details>
<summary><b>İstifadə olunan hazır işlər</b></summary>

Təşkilatçıların başlanğıc paketi (`service.py`, `hp_client.py`, `kb/`, yoxlama skriptləri, [təlimat](KIT_README.md)), FastAPI, Uvicorn, OpenAI SDK, React, Vite, Tailwind CSS, Inter şrifti, açıq BM25 düsturu. Kodun hazırlanmasında süni intellekt köməkçisindən (Claude) istifadə olunub.

</details>

<div align="center"><sub>Doxie-nin medalyonunda və çat loqosunda qulaqlarının arasında ₼ işarəsi var.</sub></div>
