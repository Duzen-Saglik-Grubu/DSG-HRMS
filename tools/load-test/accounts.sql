-- SENTETIK yuk yigini: 20 olcum hesabi (load.1..20), IK rolu.
--
-- Ayni hesapla acilan yeni oturum oncekini kapatir (SYG-KMLK-041); her sanal kullanicinin
-- kendi hesabi olmalidir. Hesaplar sentetik yoneticinin (docker/e2e/seed.sql) parola ozetini
-- kopyalar; parola yigin basina rastgeledir (up.sh) ve depoda durmaz. Yalnizca yuk yigininda
-- calistirilir.
BEGIN;
INSERT INTO identity.user_account (person_id, status, security_stamp, created_at, public_id, password_changed_at, password_hash, first_password_change_pending, two_factor_enabled)
SELECT p.id, a.status, a.security_stamp, now(), gen_random_uuid(), a.password_changed_at, a.password_hash, false, false
FROM personnel.person p
CROSS JOIN (
  SELECT ua.* FROM identity.user_account ua
  JOIN personnel.person ap ON ap.id = ua.person_id
  WHERE ap.email = 'e2e.yonetici@duzen.com.tr'
) a
WHERE p.email IN (SELECT 'load.' || g || '@duzen.com.tr' FROM generate_series(1, 20) g);

INSERT INTO identity.user_role (user_account_id, role_id, created_at, public_id)
SELECT ua.id, r.id, now(), gen_random_uuid()
FROM identity.user_account ua
JOIN personnel.person p ON p.id = ua.person_id
CROSS JOIN identity.role r
WHERE r.code = 'hr-identity-operations' AND p.email LIKE 'load.%@duzen.com.tr';

-- 20 olmali; degilse yonetici hesabi (prepare) acilmamistir.
SELECT count(*) AS load_accounts
FROM identity.user_account ua JOIN personnel.person p ON p.id = ua.person_id
WHERE p.email LIKE 'load.%@duzen.com.tr';
COMMIT;
