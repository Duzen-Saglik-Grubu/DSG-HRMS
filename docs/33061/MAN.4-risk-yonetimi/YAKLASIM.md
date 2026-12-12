# MAN.4 — Süreç Yaklaşımı

**Belge kimliği:** MAN.4-YAK
**Süreç:** MAN.4 — Risk Yönetimi
**Son güncelleme:** 2026-12-12
**Karşıladığı öznitelik maddeleri:** `PA 2.1`: hedefler, gözden geçirme sıklığı, sorumluluklar ve yetkiler, arayüzler. `PA 2.2 (a)`: sürecin dokümante edilmiş bilgi gereksinimleri belirlenir. `PA 2.2 (b)`: bu bilginin kontrol gereksinimleri belirlenir.

> **Yaklaşım belgesi nedir?** Sürecin **nasıl işletildiğini** tanımlar: hangi bilgi
> üretilir, hangi biçimde, kim üretir, nasıl kontrol edilir. Ölçek, eşik ve kabul kuralı
> `risk-kayit-defteri.md` §1'dedir; bu belge onları süreç adımlarına bağlar.

---

## 1. Sürecin amacı ve sınırı

Risk yönetimi, projenin risklerini **sürekli** belirler, analiz eder, ele alır ve izler
(TS ISO/IEC TS 33061, MAN.4).

**Kapsamdadır:** proje, ürün, altyapı, güvenlik, KVKK ve süreç riskleri; risk kabulü;
riskin paydaşlara iletilmesi.

**Kapsamda değildir:** gerçekleşmiş bir olayın giderilmesi. Olay `[HATA]` issue'su ve
olay kaydıyla yönetilir (TEC.13). Risk niteliğindeki olay ayrıca risk defterine işlenir (§2.5).

---

## 2. Süreç nasıl işletilir?

### 2.1 Tek kaynak

Riskin tek kaydı `risk-kayit-defteri.md`'dir. Başka belgede anılan risk (ADR, karar,
denetim raporu) defterdeki `R-NN` numarasına atıf yapar. Kayıt ve durum sayıları yalnızca
defter §3'te tutulur; bu belge ve diğer belgeler sayıyı tekrarlamaz, §3'e atıf yapar.
Tekrarlanan sayım her olayda bayatlar (T1 modül sonu denetimi A-06).

### 2.2 Belirleme: riskler nereden gelir?

| Kaynak | Örnek |
|---|---|
| Planlama ve kapsam | `R-04` kapsam kayması, `R-15` kapsam büyüklüğü |
| Veri ölçümü (LOGO) | `R-07`, `R-08`, `R-12`, `R-13` |
| Kurulum ve altyapı | `R-16` (GitHub kurulumu), `R-17`, `R-18` (UAT TLS) |
| Karardaki kalan risk | `R-19` (`KR-078`) |
| Gerçekleşen olay | `R-21` (sunucu saati, #103), `R-26` (`git stash -u` olayı), `R-28` (sessiz kalan otomatik kontrol, #208), `R-29` (bağımlılık açıkları, #223) |
| Süreç denetimi | `R-23` (bağımsız olmayan inceleme), `R-25` (UAT'de gerçek veri) |

Bir karar "kalan risk kabul edilir" diyorsa, aynı PR'da defterde bir kayıt açılır.

### 2.3 Analiz

Her risk için olasılık (O) ve etki (E) 1–3 arasında verilir; **puan = O × E**.
Puan, kabul yetkisini belirlediği için gerekçesiyle yazılır (örnek: `R-19` "Puan gerekçesi" satırı).
**Puanı 6 ve üzeri olan risk aktif takiptedir** ve her durum raporunda ayrıca ele alınır.

### 2.4 Ele alma ve kabul

- Her riskin bir **sahibi** ve numaralı **önlemleri** vardır. Uygulanan önlem, kaydın içinde tarihle işaretlenir.
- Durum değerleri: `Açık`, `İzleniyor`, `Kapandı`, `Gerçekleşti`, `Kabul edildi`.
- **Kabul yetkisi (RACI §3.2):**

| Puan | Kabul eden | Örnek |
|---|---|---|
| 6 ve üzeri | Üst Yönetim | `R-25`: Üst Yönetim, 09.10.2026 (`KR-103`) |
| 6'nın altı | Bilgi İşlem | `R-19`: Bilgi İşlem, 25.09.2026 (`KR-078`) |

Kabul edenin adı ve tarih kayda yazılır.

**Yeniden puanlama ile kabul (#487):** Puanı 6 ve üstünden 6'nın altına indiren yeniden
puanlama ve kabul aynı kişide birleşirse, kabul yetkisi **önceki** puana göre belirlenir.
Kabul Üst Yönetim'in teyidini bekler. T1'de `KR-139` R-09'u 6'dan 3'e düşürdü ve aynı kararla
Bilgi İşlem kabul etti; teyit 10.12.2026'da geldi (`KR-156`). Kararın karar defterindeki
satırı puanı `puan 6 → 3` biçiminde yazar. CI, RACI satırı "Riskin kabul edilmesi" olan kararda
önceki puanı okuyup A rolünü belirler (karar defteri kural 5).

### 2.5 Gözden geçirme

Defter şu durumlarda gözden geçirilir (`risk-kayit-defteri.md` §1):

| Tetikleyici | Ne yapılır |
|---|---|
| Modül kapanışı | Tüm açık riskler; modülde ortaya çıkan yeni riskler |
| Ayda bir | Puanı 6 ve üzeri riskler; tarihli önlemler (örn. `R-20` sertifika bitişi 27.03.2027) |
| Risk niteliğinde olay (kesinti, güvenlik bulgusu, ortam arızası) | Olay kaydıyla birlikte ilgili risk güncellenir veya yeni risk açılır; kayıt issue'yu (`#N`) anar. Bağ issue'nun "Risk defteri" bölümünde kurulur (aşağıda) |

Son gözden geçirmenin tarihi defterin "Son gözden geçirme" satırındadır; aylık sınır o tarihten
sayılır. Tarih burada tekrarlanmaz (§2.1).

**Olay tetikleyicisi: issue ile defter arasındaki bağ (#489).** `[HATA]` ve `[DÜZELTİCİ]`
formlarında "Risk defteri" alanı zorunludur: ilgili kaydın numarası (`R-NN`), defterde yoksa
"yeni", risk niteliğinde değilse `risk değil — <gerekçe>`. Şablonsuz açılan kayda (`main`
kırmızı, dal koruma) "Hata kaydı etiketleri" iş akışı açılışta bölümü hatırlatır (ADR-0011 §6
B4). Kaydı kapatan PR'ın denetimi bölümü gövdede ya da bir yorumda arar (A39):

- `R-NN` defterde vardır ve o kaydın bölümü issue'yu anar; olay deftere işlenmeden kayıt
  kapanmaz. Deftere işleyen değişiklik aynı PR'da olabilir.
- "yeni" yalnızca açılışta kalabilir; kapanışta risk eklenmiş ve numarası yazılmıştır.
- `risk değil` gerekçesiz kabul edilmez.

Neden: T1'de beş olay deftere girmedi: #450 (disk), #423 ve #477 (izin listesi), `KR-151` ve
`KR-152` (kabul ertelemesi), #478–#484 (`main` doğrulanmadı). PR şablonunda risk satırı vardı,
issue formlarında yoktu (T1 modül sonu denetimi A-03). Olaylar modül kapanışında işlendi (#485).

Her gözden geçirmede aynı PR'da şunlar birlikte güncellenir:

1. ilgili risk kayıtları;
2. §3 risk özeti tablosu ve aktif takip listesi;
3. "Son gözden geçirme" satırı;
4. değişiklik geçmişi.

Özetin unutulması daha önce yaşandı (16.09.2026, `R-17`; 04.10.2026, `R-01`). Kayıt eklemek
yetmez; özet de aynı anda düzeltilir.

### 2.6 İletişim

- **Üst Yönetim:** puanı 6 ve üzeri riskler ve kabul bekleyen riskler durum raporunda ayrı başlıkla sunulur (MAN.2 §2.5). Ayrı bir risk raporu gerekirse `raporlar/YYYY-AA-risk-raporu.md` olarak yazılır.
- **İK:** kendi kabulünü ilgilendiren kalan riskler kabulde gösterilir (`R-19`, T3 kabul planı).
- **Danışılanlar:** KVKK riskleri KVKK Sorumlusuna, İSG riskleri İSG Uzmanına danışılır (RACI §3.1).

---

## 3. Roller

| Rol | Görev |
|---|---|
| Bilgi İşlem (Doğuş Uçanok) | Defterin sahibi; riskleri belirler, analiz eder, izler (RACI: A/R). Puanı 6'nın altındaki riski kabul eder. Değişiklikleri onaylar (`KR-096`) |
| Geliştirme yardımcısı (Claude) | Olay ve kararlardan risk adayı çıkarır, kayıt taslağı yazar. Puanı ve kabulü onaylamaz |
| Üst Yönetim | Puanı 6 ve üzeri riskin kabulü |
| İK, KVKK Sorumlusu, İSG Uzmanı | Danışılır (C) |

---

## 4. Üretilen bilgi ve biçimi (`PA 2.2 a`)

| Bilgi | Yer | Biçim | Kim |
|---|---|---|---|
| Risk kaydı | `risk-kayit-defteri.md` §2 | Kategori, açıklama, O/E/puan, sahip, önlem, durum | Bilgi İşlem |
| Risk özeti | `risk-kayit-defteri.md` §3 | Puana göre sayılar, aktif takip, kabul edilenler, gözden geçirme geçmişi | Bilgi İşlem |
| Risk kabulü | Risk kaydının "Durum" satırı + `KR-NNN` | Kabul eden, tarih, puan gerekçesi | Kabul yetkilisi |
| Olay kaydı | `TEC.13-bakim/kayitlar/` | Ne oldu, etki, önlem; ilgili `R-NN` | Bilgi İşlem |
| Risk iletişimi | MAN.2 durum raporu; gerekirse `raporlar/` | Puanı 6 ve üzeri riskler | Bilgi İşlem |
| Risk işi | GitHub issue, `surec:MAN.4` | Şablonlu issue | Bilgi İşlem |

---

## 5. Bilginin kontrolü (`PA 2.2 b`)

- **Değişiklik yolu:** Defter yalnızca PR ile değişir. İnceleme onayı birleştirmeden önce yazılır (`KR-096`).
- **Numara yeniden kullanılmaz.** Kapanan risk silinmez; durumu `Kapandı` olur ve gerekçesi kalır.
- **Puan geçmişi korunur.** Puan değişirse eski değer ve tarih kayıtta kalır (örn. `R-02`: "6'dan düşürüldü").
- **Tarih ve sahip:** Başlıkta "Son güncelleme", sonda değişiklik geçmişi.
- **Kişisel veri:** Kayıtlar kişi sayısı taşır, kişi bilgisi taşımaz (örn. `R-08`: "2 kişi").
- **Saklama:** Git geçmişi tüm sürümleri saklar. Saklama ve imha kuralı MAN.6'da tanımlanacak (#131).

---

## 6. Sürecin çıktıları ile bu belgenin eşlemesi

| 33061 çıktısı (MAN.4) | Karşılığı |
|---|---|
| a) Riskler belirlenir | §2.2, defter §2 |
| b) Riskler analiz edilir | §2.3, O/E/puan |
| c) Ele alma seçenekleri belirlenir ve seçilir | §2.4, önlem satırları, kabul kuralı |
| d) Uygun önlem uygulanır | Önlemlerin tarihli işaretlenmesi, ilgili PR'lar |
| e) Riskler durum ve önlem ilerlemesi açısından değerlendirilir | §2.5 gözden geçirme, §2.6 iletişim |

---

## 7. Açık noktalar

Durum sütunu 14.10.2026'da T3 modül sonu denetimine (MAN.8 Ek A §3) göre güncellendi (#214).

| # | Açık nokta | İzlendiği yer | Durum |
|---|---|---|---|
| 1 | `R-25` (puan 6) kabul için Üst Yönetime sunulmadı | #127 | ✅ Kapandı: Üst Yönetim kabul etti (09.10.2026, `KR-103`) |
| 2 | Risk profili hiçbir zaman Üst Yönetime iletilmedi; durum raporu yok | #127 | ✅ Kapandı: durum raporu 1 (06.10.2026) §4 ve durum raporu 2 (13.10.2026) |
| 3 | Defterin bölüm sırası bozuk: R-17…R-26 §3 özetinin arkasında, R-11 R-13'ten sonra | — | ✅ Kapandı: defter 1.5 (13.10.2026), yalnızca taşıma |
| 4 | T3 boyunca (24.09–02.10.2026) deftere hiç risk eklenmedi; olay tetikleyicisi 04.10.2026'da yazıldı. Yeni kuralın işlediği henüz görülmedi | #489 | ✅ Kapandı (11.12.2026, #489): T3'te olaylardan R-27…R-30 açıldı, T1'de beş olay deftere girmedi (A-03). Tetikleyici artık issue'nun "Risk defteri" bölümüyle kurulur ve kapanışta CI denetler (§2.5, ADR-0011 A39) |
| 5 | PR şablonunda "risk etkisi" sorusu yok; risk adayı yakalamak gözden geçirene bağlı | #216 | ✅ Kapandı (#216): PR şablonunun tamamlanma tanımında "Risk defteri gözden geçirildi" maddesi var; CI maddenin silinmesini engeller (#390) |

---

## 8. Gözden geçirme

Bu belge her modül sonu süreç denetiminde (MAN.8) gözden geçirilir.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-10-05 | 1.0 | İlk oluşturma (#130) | Bilgi İşlem |
| 2026-10-06 | 1.1 | §4 örnek: R-20 yeni bitiş tarihi (#179) | Bilgi İşlem |
| 2026-10-14 | 1.2 | T3 modül sonu gözden geçirmesi: §2.1 kayıt sayısı (30), §2.2 olay kaynaklı yeni riskler, §2.4 R-25 kabulü (`KR-103`), §2.5 son gözden geçirme 13.10.2026, §7 durum sütunu (#214) | Bilgi İşlem |
| 2026-11-14 | 1.3 | §2.1: kayıt sayısı 32; §7 #5 kapandı (#216) (T1 geliştirme sonu denetimi A-13; #392) | Bilgi İşlem |
| 2026-11-20 | 1.4 | §7: sütun başlığı "Durum"; durum hücreleri MAN.6 YAKLAŞIM §2.4 biçimine getirildi (#408) | Bilgi İşlem |
| 2026-12-09 | 1.5 | §2.1: sayım kaldırıldı, defter §3'e atıf (yanlış aralık ve durum sayıları; T1 modül sonu denetimi A-06, #485) | Bilgi İşlem |
| 2026-12-11 | 1.6 | §2.5: olay tetikleyicisi issue'nun "Risk defteri" bölümüyle, kapanışta CI denetimi (A39) ve şablonsuz kayda not (B4); son gözden geçirme tarihi tekrarlanmaz; §7 #4 kapandı (T1 modül sonu denetimi A-03, #489) | Bilgi İşlem |
| 2026-12-12 | 1.7 | §2.4: yeniden puanlama ile kabul aynı kişide birleşirse önceki puan esas, Üst Yönetim teyidi; CI'da (T1 modül sonu denetimi A-01, #487) | Bilgi İşlem |
