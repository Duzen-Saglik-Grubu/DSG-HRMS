# Dal Koruma — Kısıt ve Telafi Edici Kontroller

**Belge kimliği:** MAN.5-DK
**Süreç:** MAN.5 — Konfigürasyon Yönetimi
**Son güncelleme:** 2026-12-12
**İlgili risk:** `R-16`
**İlgili kararlar:** `KR-054`, `KR-055`

---

## 1. Tespit edilen kısıt

GitHub kurulumu sırasında, `main` dalı için sunucu tarafı koruma kurallarının
etkinleştirilemediği tespit edilmiştir.

| Denenen yöntem | Sonuç |
|---|---|
| Klasik dal koruma (*branch protection*) | ❌ `403 — Upgrade to GitHub Pro or make this repository public` |
| Depo kural kümesi (*repository ruleset*) | ❌ Aynı hata |

**Neden:** Depo **özeldir** (private) ve `Duzen-Saglik-Grubu` organizasyonu
**Free** planındadır. GitHub, özel depolarda dal koruma ve kural kümesi
özelliklerini ücretli planlara ayırmıştır.

**Depoyu herkese açık yapmak bir seçenek değildir**; içerik kuruma özel süreç ve
analiz belgeleridir.

---

## 2. Bunun neden önemli olduğu

Aşağıdaki belgelerde "dal koruma kuralları" bir kanıt olarak gösterilmektedir:

| Belge | Nerede | Ne için |
|---|---|---|
| `00-OLGUNLUK-SEVIYESI-KRITERLERI.md` | PA 2.2 (c) | Bilginin kontrol edilmesi |
| `roller-ve-sorumluluklar.md` | PA 2.1 (d) | Yetkinin duyurulması |
| `00-DOKUMAN-HARITASI.md` | MAN.5 | Konfigürasyon yönetim sistemi |
| `CONTRIBUTING.md` | §1 | `main`'e doğrudan yazılmaması |

TS ISO/IEC 33020 açısından bakıldığında:

> **PA 2.2 (c)** — *dokümante edilmiş bilgi uygun şekilde tanımlanır ve
> **gereksinimlere göre kontrol edilir***
> **PA 2.2 (d)** — *bilgi, planlanan düzenlemelere göre **gözden geçirilir ve
> onaylanır***

Standart, kontrolün **hangi araçla** sağlanacağını dayatmaz; kontrolün *var
olduğunun ve işlediğinin* kanıtlanmasını ister. Ancak yalnızca kurala dayanan,
teknik olarak zorlanmayan bir kontrol **"kayda değer zayıflık"** sayılabilir ve
ilgili öznitelikte `F` (Tam) yerine `L` (Büyük Ölçüde) derecesine yol açar.

---

## 3. Uygulanan telafi edici kontroller

Üç katmanlı bir düzen uygulanmaktadır. `KR-055` ile bu düzen **kalıcı çözüm** olarak
kabul edilmiştir (bkz. §4.1).

### 3.1 Önleyici (istemci tarafı) — `pre-push` kancası

`.githooks/pre-push`, `main` dalına doğrudan gönderimi engeller.

```bash
git config core.hooksPath .githooks     # tek seferlik kurulum
```

| Özellik | Değer |
|---|---|
| Türü | Önleyici |
| Kapsamı | Kancayı kurmuş yerel çalışma kopyası |
| **Zayıflığı** | `--no-verify` ile atlanabilir; kurulmayan makinede çalışmaz |

### 3.2 Önleyici (istemci tarafı) — `commit-msg` kancası

`.githooks/commit-msg`, commit mesajlarının Conventional Commits biçimine
uymasını denetler (`CONTRIBUTING.md` §4). Aynı zayıflıklar geçerlidir.

### 3.3 Tespit edici (sunucu tarafı) — CI denetimi

`.github/workflows/branch-protection-check.yml`, `main` dalına gelen **her commit'i**
denetler:

1. Commit'in birleştirilmiş bir Pull Request ile gelip gelmediği kontrol edilir.
2. Gelmemişse:
   - İş akışı **başarısız** olur (görünür uyarı),
   - Otomatik olarak bir **düzeltici faaliyet issue'su** açılır
     (`tur:duzeltici-faaliyet`, `surec:MAN.5`, `oncelik:yuksek`),
   - Commit'in kimliği, yazarı, mesajı ve tarihi kayda geçer.
3. **Denetim yapılamazsa** (GitHub API hatası): adım 3 kez yeniden dener; yine yapılamazsa
   `[DÜZELTİCİ] Dal koruma denetimi yapılamadı` issue'su açılır. 28.09.2026'da denetim geçici
   bir API hatasıyla çöktü ve bu, issue açılmadığı için fark edilmedi (olay O-1, #129).

| Özellik | Değer |
|---|---|
| Türü | **Tespit edici** |
| Kapsamı | Sunucu tarafı — atlatılamaz |
| **Zayıflığı** | Olayı **önlemez**, gerçekleştikten sonra yakalar |

> Bu kontrol, MAN.8.BP5 (*"olay ve problemleri ele al"*) açısından da kanıt
> üretir: uygunsuzluk gizlenmez, otomatik olarak kayıt altına alınır ve kapatılır.

### 3.4 Süreç kontrolü

- `CONTRIBUTING.md` §1 kuralı yazılıdır.
- `CODEOWNERS` tanımlıdır (koruma olmadan **tavsiye niteliğindedir**).
- Her PR, Tamamlanma Tanımı kontrol listesini doldurur.
- CI kalite kapıları PR üzerinde çalışır — **ancak birleştirme için zorunlu
  kılınamaz**. Kapılar geçmeden yapılan birleştirme §3.6'daki denetimle kayda geçer.
- Depo ayarı yalnızca squash birleştirmeye izin verir ve dalı birleştirmede siler (21.11.2026, #72).

### 3.5 Tespit edici — inceleme onayı (`KR-096`, #128)

PR'ı açan ve birleştiren aynı hesap olduğu için GitHub "Approve" kaydı oluşmaz.
- **Kural:** İnceleyen, birleştirmeden önce PR'a "İnceledim ve onaylıyorum." yorumunu yazar.
- **Denetim:** `branch-protection-check.yml`, `main`'e gelen her commit'te birleştirilen PR'da birleştirmeden önce yazılmış bir onay yorumu arar. Bulamazsa `[DÜZELTİCİ]` issue'su açar.
- **Geçmiş:** 04.10.2026'ya kadarki onaylar `MAN.8-kalite-guvence/kayitlar/2026-10-04-pr-onay-kaydi.md`'de kayıtlıdır.
- **Büyük PR (`KR-140`, #390):** Üretilen dosyalar hariç 1.500 satırı aşan PR'da aynı denetim, inceleyenin birleştirmeden önce yazdığı bir `İncelenen:` satırını da arar; yoksa `[DÜZELTİCİ]` issue'su açar. 13.10–13.11.2026 arasındaki dokuz büyük PR'ın hiçbirinde bu satır yoktu (`MAN.8-kalite-guvence/kayitlar/2026-11-14-t1-buyuk-pr-kaydi.md`).
- **İnceleme notunun içeriği (`KR-159`, #494):** Not her PR'da değişen alanları adlandırır. Denetim, notta değişmeyen bir alanın anılmasını ya da değişen bir alanın anılmamasını uyarı ve iş özeti olarak yazar; issue açmaz. T1'de 46 onayın notu aynı hazır metindi.

### 3.6 Tespit edici — birleştirme anı kuralları (#463)

Aynı denetim (`branch-protection-check.yml`), birleşen PR için üç şeye daha bakar; her biri `[DÜZELTİCİ]` issue'su açar:
- **Kalite kapıları:** PR'ın son commit'indeki denetimlerin en son çalışması başarılı bitmiş olmalı; PR izlenebilirlik denetimi hiç çalışmamışsa da kayıt açılır (CONTRIBUTING §5, §11).
- **`main` kırmızıyken özellik:** Birleştirmeden önce açılmış ve hâlâ açık bir `[HATA] main kırmızı` veya `main doğrulanmadı` kaydı varken `feat` PR'ı birleştirildiyse (CONTRIBUTING §1.1). PR denetimi de aynı kuralı PR açıkken uygular.
- **Zorla gönderim:** `main`'e gönderim olayı `forced` ise; silinen commit'lerin listelenmesi ve etiketlerin hâlâ geçmişte olduğunun doğrulanması istenir (CONTRIBUTING §11).

---

## 4. Kalıcı çözüm — değerlendirme ve karar

| Seçenek | Maliyet | Sonuç | Değerlendirme |
|---|---|---|---|
| A — GitHub Team planı | Kullanıcı başına aylık ~4 USD (1–2 kullanıcı) | Dal koruma + kural kümesi + zorunlu durum kontrolleri açılır | Değerlendirildi, **tercih edilmedi** |
| B — Depoyu herkese açık yapmak | Ücretsiz | Kurum içi belgeler dışarı açılır | ❌ Kabul edilemez |
| C — Kendi barındırılan Git (GitLab/Gitea) | Sunucu + bakım | Tam kontrol | Mevcut kuruluma göre orantısız |
| **D — Mevcut telafi kontrolleriyle devam** | Ücretsiz | Tespit edici kontrol; önleyici kontrol zayıf | ✅ **Seçilen** (`KR-055`) |

### 4.1 Alınan karar (2026-09-09)

> **Seçenek D — mevcut telafi kontrolleriyle devam edilecektir.**
>
> Kurum, şirket projesi olması nedeniyle deponun **özel kalmasına** ve
> `Duzen-Saglik-Grubu` organizasyonunun **Free planında devam etmesine** karar
> vermiştir. **GitHub Team planına geçilmeyecektir** (`KR-055`).
>
> Risk `R-16`, uygulanan telafi edici kontrollerle birlikte **kabul edilmiştir**
> (risk kabulü). Denetimde bu belge ve CI denetim kayıtları gösterilecektir.

Bu karar sonucunda:

- §3'teki üç katmanlı düzen **kalıcı çözümdür**, geçici değildir.
- Kontrollerin fiilen çalıştığının kanıtı düzenli olarak toplanacaktır:
  - Her `main` gönderiminde çalışan **CI denetim kaydı** (GitHub Actions geçmişi),
  - Denetimin ürettiği **düzeltici faaliyet issue'ları** (varsa),
  - PR geçmişi — her değişikliğin inceleme ve onaydan geçtiği.
- Konfigürasyon denetimlerinde (MAN.5.BP5) bu kayıtlar örneklenerek kontrol
  edilecektir.

> **Denetçiye anlatılacak özet:** *"Sunucu tarafı dal koruma, plan kısıtı nedeniyle
> kullanılamamaktadır. Bunun yerine istemci tarafı önleyici kancalar ve sunucu
> tarafı, atlatılamaz bir tespit edici denetim uygulanmaktadır. Denetim, kural dışı
> her commit'i yakalar ve otomatik düzeltici faaliyet kaydı üretir. Kısıt, riski ve
> telafisi ile birlikte kayıt altındadır."*

### 4.2 İleride Team planına geçilirse

Karar değişirse §3.1–3.2 kancaları kaldırılmaz; sunucu tarafı korumanın
**tamamlayıcısı** olarak kalır. Uygulanacak kurallar:

| Kural | Değer |
|---|---|
| Doğrudan gönderim | Engelli |
| Zorunlu onay sayısı | 1 |
| Kod sahibi incelemesi | Zorunlu |
| Eskiyen onayların düşürülmesi | Açık |
| Zorunlu durum kontrolleri | Tüm CI kalite kapıları |
| Zorunlu konuşma çözümü | Açık |
| Doğrusal geçmiş | Zorunlu (squash merge) |
| Zorla gönderim / dal silme | Engelli |

---

## 5. Öz değerlendirmeye etkisi

Kısıt kalıcı olarak kabul edildiği için, ilgili özniteliklerde **`F` (Tam) derecesi
hedeflenmemektedir**:

| Öznitelik | Telafi kontrolleriyle (mevcut) | Team planıyla (tercih edilmedi) |
|---|---|---|
| PA 2.2 (c) Bilginin kontrolü | `L` — sistematik yaklaşım var, zayıflık mevcut | `F` erişilebilir |
| PA 2.2 (d) Gözden geçirme ve onay | `L` | `F` erişilebilir |
| MAN.5 PA 1.1 | Etkilenmez — süreç çıktıları üretiliyor | — |

Seviye 2 için PA 2.2'de **`L` yeterlidir** (33020 Madde 5.6, Tablo 1). Dolayısıyla
mevcut durum **Seviye 2 hedefini engellememektedir**; ancak zayıflık kayıtlıdır ve
denetimde sorulduğunda bu belge gösterilecektir.

> Zayıflığın kayıtlı ve gerekçeli olması, kayıtsız olmasından iyidir. Denetçi
> "bunu biliyor musunuz ve ne yapıyorsunuz" sorusunun cevabını burada bulur.

---

## 6. Açık işler

| # | İş | Sorumlu | Durum |
|---|---|---|---|
| 1 | GitHub Team planı kararının alınması | Üst Yönetim / Bilgi İşlem | ✅ **Kapandı** — Free planda kalınacak (`KR-055`) |
| 2 | `R-16` riskinin kabul edilmesi ve kayda geçirilmesi | Bilgi İşlem | ✅ Kapandı |
| 3 | Telafi kontrollerinin çalıştığına dair kanıtların dönemsel örneklenmesi (MAN.5.BP5) | Bilgi İşlem | 🔄 Sürekli. İlk örnekleme: T3 konfigürasyon denetimi D-19 (13.10.2026); dal koruma denetimi 20/20 commit'te çalışmış, `main` kırmızı denetimi 05.10'da iptal olmuş (B-4, düzeltici #208) |
| 4 | `core.hooksPath` kurulumunun her çalışma kopyasında yapılması | Bilgi İşlem | ✅ Kurulum kılavuzunda |

---

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-09-08 | 0.1 | Kısıtın tespiti ve telafi edici kontrollerin tanımlanması | Bilgi İşlem |
| 2026-09-09 | 0.2 | Kalıcı çözüm kararı işlendi: Free planda kalınacak, telafi kontrolleri kalıcıdır (`KR-055`); `R-16` kabul edildi | Bilgi İşlem |
| 2026-10-04 | 0.3 | §3.5 inceleme onayı denetimi (`KR-096`, #128) | Bilgi İşlem |
| 2026-10-04 | 0.4 | §3.3: yeniden deneme ve "denetim yapılamadı" kaydı (#129) | Bilgi İşlem |
| 2026-10-14 | 0.5 | §6 iş 3: ilk örnekleme (13.10.2026 konfigürasyon denetimi D-19); başlıktaki "Son güncelleme" 09.09'da kalmıştı, geçmişle eşitlendi (#214) | Bilgi İşlem |
| 2026-11-14 | 0.6 | §3.5: büyük PR'da `İncelenen:` satırı denetimi (`KR-140`, #390) | Bilgi İşlem |
| 2026-11-21 | 0.7 | §3.4: depo ayarları; §3.6: kalite kapıları geçmeden, `main` kırmızıyken ve zorla gönderimle birleştirmenin tespiti (#463) | Bilgi İşlem |
| 2026-12-12 | 0.8 | §3.5: inceleme notu değişen alanları adlandırır; uyumsuzluk uyarı (`KR-159`, #494) | Bilgi İşlem |
