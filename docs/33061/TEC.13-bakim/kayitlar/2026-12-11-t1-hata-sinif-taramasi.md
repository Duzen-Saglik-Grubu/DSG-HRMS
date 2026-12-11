# T1 Kaçan Hataları — Geriye Dönük Sınıf Taraması

**Belge kimliği:** TEC.13-KYT-2026-12-11
**Süreç:** TEC.13 — Bakım, TEC.9 — Doğrulama
**Tarih:** 2026-12-11
**Kapsam:** T1'de doğrulamadan kaçan ürün hataları: #306, #315, #338, #357, #373, #419, #422, #469
**Taranan kod:** `main` `a8e6a0e`; `src/frontend/dsg-hrms-web/src` ve `src/backend` (testler hariç)
**Kaynak:** #491 (T1 modül sonu denetimi Ek B B-13, Ek C C-03)

---

## 1. Neden bu tarama?

T1'de iki hatanın düzeltmesi yalnızca görülen örneği kapattı. Aynı sınıf ikinci kez çıktı:
- #357 → #419: önbellek yenilemesi;
- #373 → #469: adres parametresi güncelleyicisi.

Hata şablonu bunu sormuyordu. Bundan sonra her hata kaydında "Aynı sınıf başka nerede?" bölümü doldurulur ve kapanışta CI bunu denetler (TEC.13 YAKLAŞIM §2.1 4a; ADR-0011 §6 A38). Bu kayıt, T1'in kaçan hatalarına aynı soruyu geriye dönük sorar.

## 2. Sonuç

| Hata | Sınıf | Tarama | Açık örnek | Kalıcı önlem |
|---|---|---|---|---|
| #306 (PR #308) | Aynı metin normalleştirmesi (küçük harf, Türkçe harf) SQL'de ve uygulamada farklı kuralla üretiliyor | `rg -i "\blower\(\|\bupper\(\|ToLower\(\|ToUpper\(\|ILike\|EF\.Functions\.Like\|\.Collate\(" src/backend` | Personelde 0. Karar gerektiren 1 durum var (§3, K-1) | `SearchTextTests`, `TurkishCollationTests`, `PersonListFilterApiTests` (SQL ve C# anahtarları eşit) |
| #315 (PR #316) | (a) Bileşen ömrüne bağlı kaynak (`blob:` adresi) hâlâ kullanılırken bırakılıyor. (b) Görüntü kitaplığı, kaynağın yok saydığı EXIF yönünü uyguluyor | `rg -n "createObjectURL\|revokeObjectURL" src` · `rg -i "orientation\|exif" src/backend` | 0 | `PersonAvatar.test.tsx` (StrictMode altında), `SkiaPhotoThumbnailerTests.Exif_orientation_is_ignored`. Eksik: ortak test sarmalayıcısı (`src/test/render.tsx`) StrictMode kullanmıyor (§3, Ö-1) |
| #338 (PR #339) | (a) Bildirimle açılan ekran taze sayılan eski önbelleği gösteriyor. (b) "Aktif" süzgeci istihdam ölçütlerine tutarlı uygulanmıyor | `NotificationBell.tsx` `targetOf` · `rg -n "Employments\.Any\(" src/backend` | 0. Karar gerektiren 1 durum var (§3, K-2) | `targetOf` her bildirim türü için `refresh` anahtarı ister; `NotificationBell.test.tsx`; `PersonListFilterApiTests` |
| #357 (PR #358), #419 (PR #421) | Değişiklikten sonra ekran, etkilenen sorgu anahtarlarını kendisi sayıyor; okuyan ekranlardan biri unutuluyor ve 60 sn bayat kalıyor | `rg -n "invalidateQueries\|setQueryData\|removeQueries\|refetchQueries\|resetQueries" src` (21 çağrı) · `rg -n "queryKey:" src \| rg -v "queryKeys\."` | **4 → #506.** `DutyField.tsx:52`, `EmergencyContacts.tsx:73` ve `MarriageActions.tsx:54` yalnızca kart anahtarını yeniliyor. Liste bu alanlarla süzülüyor ve bayat kalıyor. `SyncRunsPage.tsx:81-82` senkronizasyondan sonra liste ve kartı yenilemiyor; ayrıca bir anahtarı elle yazıyor | Kısmi: `queryKeys.ts` önekleri (`all`, `cards`). **Yok:** lint kuralı ve mimari test. #506'nın "Kalıcı önlem" satırı bunu kapatır |
| #373 (PR #372), #469 (PR #470) | Gecikmeli geri çağrı, React Router güncelleyicisi üzerinden son çizimdeki eski parametrelerle yazıyor ve araya giren adres değişikliğini eziyor | `rg -n "useSearchParams\|setSearchParams\|useUrlSearchParams" src` · `rg -n "setTimeout" src` | 0 | `useUrlSearchParams` ortak kancası; `eslint.config.js` `useSearchParams`'ı yasaklıyor; yarış testi; ADR-0015 §2 |
| #422 (PR #426) | Bir ileti türü için tasarlanan yeniden deneme kuralı, teslim beklentisi farklı iletilere de uygulanıyor | `rg -i "retry\|maxattempt\|attempts\|Resilience\|Deferred\|transient" src/backend` | 0. Karar gerektiren 1 durum var (§3, K-3) | `NotificationPurposeRules.IsTransactional`; tümlük testi her yeni amacın sınıflandırılmasını ister |

**Özet:** 8 hata 6 sınıfa ayrıldı. Yalnızca bir sınıfta açık örnek bulundu. #357/#419 sınıfında 4 açık örnek var; bunlar #506'da kayda geçti. Bu, aynı sınıfın üçüncü kez çıkışıdır. Bu sınıfın kalıcı önlemi yok; diğer beş sınıfın kalıcı önlemi var.

## 3. Karar ve öneriler

Aşağıdakiler hata olarak kaydedilmedi. Hata olup olmadıkları bir karara bağlı.

| # | Konu | Yer | Durum |
|---|---|---|---|
| K-1 | Hesap araması, Türkçe büyük/küçük harf kuralına göre katı arıyor (ASCII "ISMAIL" yazılırsa "İSMAİL" bulunmaz). Personel araması ise ASCII'ye indirip arıyor; iki ekran farklı sonuç veriyor | `Infrastructure/Identity/AccountAdministrationStore.cs:46-51` | Karar verildi (2026-12-11, Doğuş Uçanok): düzenleme gerekmez |
| K-2 | Hızlı arama "Aktif" seçiliyken eski sicil numarasında da eşleşiyor | `Infrastructure/Personnel/PersonnelQuery.cs:502-503` | Karar verildi (2026-12-11, Doğuş Uçanok): düzenleme gerekmez |
| K-3 | Ertelenmiş bildirim denemesi bellekte tutuluyor; uygulama yeniden başlarsa kaybolur. Kayıp sessiz değil, `deferred-lost` olarak yazılıyor | `Infrastructure/Notifications/NotificationDispatcher.cs:210-240` | Karar verildi (2026-12-11, Doğuş Uçanok): düzenleme gerekmez; kayıp `deferred-lost` olarak görünür kalır |
| Ö-1 | Ortak test sarmalayıcısı StrictMode kullanmıyor. #315 sınıfına yalnızca bir test bakıyor | `src/test/render.tsx` | Öneri; #315 sınıfının kalıcı önlemini genişletir |

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-11 | 1.0 | İlk tarama: 8 hata, 6 sınıf, 4 açık örnek (#506) (#491) | Bilgi İşlem |
| 2026-12-11 | 1.1 | K-1…K-3 kararları işlendi: düzenleme gerekmez; #506 düzeltmesi PR #508 (#506) | Bilgi İşlem |
