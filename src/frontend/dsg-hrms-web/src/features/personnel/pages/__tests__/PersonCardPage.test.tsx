import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/AppProviders';
import { PersonnelListRoute } from '@/app/PersonnelListRoute';
import { ApiError } from '@/shared/api/problemDetails';
import { permissions } from '@/shared/auth/permissions';
import { routes } from '@/shared/routes';
import { setSession } from '@/test/session';
import { dutiesApi } from '../../api/dutiesApi';
import { emergencyContactsApi } from '../../api/emergencyContactsApi';
import { employmentOrderApi } from '../../api/employmentOrderApi';
import { historyApi } from '../../api/historyApi';
import { personsApi, type EmploymentCard, type PersonCard } from '../../api/personsApi';
import { personPhotosApi } from '@/shared/api/personPhotos';
import { PersonCardPage } from '../PersonCardPage';
import { ProfilePage } from '../ProfilePage';

/** Kisi karti ve Profilim (SYG-PERS-017, 034, 037–039, 044). Veriler SENTETIKTIR. */
const ACTIVE: EmploymentCard = {
  registryCode: '00012',
  companyName: 'Düzen Laboratuvarlar',
  hireDate: '2021-03-01',
  terminationDate: null,
  isActive: true,
  seniority: { years: 5, months: 7, days: 30, text: '5 Yıl 7 Ay 30 Gün' },
  workLife: {
    since: '2021-03-01',
    city: 'Ankara',
    branchName: 'Merkez',
    departmentName: 'Bilgi İşlem',
    titleCode: '1',
    titleName: 'Uzman',
    statusCode: 'A',
    occupationCode: '2512.01',
    occupationName: 'Yazılım Geliştirici',
  },
  duty: { id: 'd-1', name: 'Biyolog', validFrom: '2021-03-01', validTo: null },
};

const ENDED: EmploymentCard = {
  ...ACTIVE,
  registryCode: '00004',
  hireDate: '2020-01-01',
  terminationDate: '2020-12-31',
  isActive: false,
  seniority: { years: 1, months: 0, days: 0, text: '1 Yıl 0 Ay 0 Gün' },
  workLife: null,
  duty: null,
};

function person(overrides: Partial<PersonCard> = {}): PersonCard {
  return {
    personId: 'p-1',
    firstName: 'AYŞE',
    lastName: 'DEMİR',
    nationalId: '123******01',
    isNationalIdMasked: true,
    birthDate: '1985-04-12',
    age: 41,
    email: 'ayse.demir@duzen.com.tr',
    mobilePhone: null,
    isSelf: false,
    // Sunucunun sirasi (KR-130): ilk eleman esas sicil.
    employments: [ACTIVE, ENDED],
    gender: 'female',
    previousSurname: 'KAYA',
    maritalStatus: 'married',
    educationName: 'Lisans',
    sensitive: { address: 'Kızılay Mah. 1', bloodGroup: 'A Rh+', emergencyContacts: [] },
    hasPhoto: false,
    isOrderManual: false,
    ...overrides,
  };
}

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/personnel/:personId', element: <PersonCardPage /> },
      { path: routes.profile, element: <ProfilePage /> },
      {
        path: routes.personnel,
        element: (
          <PersonnelListRoute>
            <p>Liste sayfası</p>
          </PersonnelListRoute>
        ),
      },
    ],
    { initialEntries: [path] },
  );
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('PersonCardPage', () => {
  beforeEach(async () => {
    vi.restoreAllMocks();
    vi.spyOn(personsApi, 'syncFreshness').mockResolvedValue({
      enabled: true,
      lastSucceededAt: '2026-11-04T06:15:00Z',
      lastRunFailed: false,
    });
    await setSession({ status: 'authenticated', permissions: [permissions.personView] });
  });

  it('kart basliginda son senkronizasyon bilgisi yer alir (SYG-PERS-010)', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(person());
    renderAt('/personnel/p-1');

    expect(await screen.findByText(/Son senkronizasyon/)).toBeInTheDocument();
  });

  it('genel ve iletisim bilgilerini gosterir; bos alanda "Kayitli degil" yazar', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(person());
    renderAt('/personnel/p-1');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AYŞE DEMİR' }),
    ).toBeInTheDocument();
    const general = screen.getByRole('region', { name: 'Genel Bilgiler' });
    expect(within(general).getByText('KAYA')).toBeInTheDocument();
    expect(within(general).getByText('123******01')).toBeInTheDocument();
    expect(within(general).getByText('Kadın')).toBeInTheDocument();
    expect(within(general).getByText('12.04.1985')).toBeInTheDocument();
    expect(within(general).getByText('41 yaş')).toBeInTheDocument();
    expect(within(general).getByText('Evli')).toBeInTheDocument();
    expect(within(general).getByText('A Rh+')).toBeInTheDocument();
    const contact = screen.getByRole('region', { name: 'İletişim Bilgileri' });
    expect(within(contact).getByText('Kızılay Mah. 1')).toBeInTheDocument();
    expect(within(contact).getByText('Kayıtlı değil')).toBeInTheDocument();
    expect(personsApi.card).toHaveBeenCalledWith('p-1');
  });

  it('TCKN sunucudan nasil gelirse oyle gosterilir; ekran maske uygulamaz (SYG-PERS-053)', async () => {
    // Tam TCKN'yi goren kullanici (view_national_id): sunucu tam degeri dondurur.
    vi.spyOn(personsApi, 'card').mockResolvedValue(person({ nationalId: '12345678901' }));
    renderAt('/personnel/p-1');

    const general = await screen.findByRole('region', { name: 'Genel Bilgiler' });
    expect(within(general).getByText('12345678901')).toBeInTheDocument();
    expect(within(general).queryByText(/\*/)).not.toBeInTheDocument();
  });

  it('korumali alanlari goremeyen kullanicida adres ve kan grubu alani hic yoktur', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(person({ sensitive: null }));
    renderAt('/personnel/p-1');

    const contact = await screen.findByRole('region', { name: 'İletişim Bilgileri' });
    expect(within(contact).queryByText('Adres')).not.toBeInTheDocument();
    const general = screen.getByRole('region', { name: 'Genel Bilgiler' });
    expect(within(general).queryByText('Kan grubu')).not.toBeInTheDocument();
  });

  it('kan grubu kayitli degilse "Kayitli degil" yazar (SYG-PERS-034)', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(
      person({ sensitive: { address: 'Kızılay Mah. 1', bloodGroup: null, emergencyContacts: [] } }),
    );
    renderAt('/personnel/p-1');

    const general = await screen.findByRole('region', { name: 'Genel Bilgiler' });
    expect(within(general).getByText('Kan grubu')).toBeInTheDocument();
    expect(within(general).getByText('Kayıtlı değil')).toBeInTheDocument();
  });

  it('her istihdam bir sekmedir: once aktif, sonra ayrilan; kidem yil ay gun', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(person());
    const user = userEvent.setup();
    renderAt('/personnel/p-1');

    const tabs = await screen.findAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual(['00012 · Aktif', '00004 · Ayrıldı']);
    const work = screen.getByRole('region', { name: 'Çalışma Hayatı' });
    expect(within(work).getByText('Biyolog')).toBeInTheDocument();
    expect(within(work).getByText('5 Yıl 7 Ay 30 Gün')).toBeInTheDocument();

    await user.click(tabs[1]!);
    expect(within(work).getByText('31.12.2020')).toBeInTheDocument();
    expect(within(work).getByText('1 Yıl 0 Ay 0 Gün')).toBeInTheDocument();
  });

  it('gorev girme izni olan her sicilde gorev atar; izni olmayan dugme gormez (SYG-PERS-042)', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(person());
    const view = renderAt('/personnel/p-1');

    const work = await screen.findByRole('region', { name: 'Çalışma Hayatı' });
    expect(within(work).getByText('Biyolog')).toBeInTheDocument();
    expect(within(work).queryByRole('button', { name: /görev ata/ })).not.toBeInTheDocument();
    view.unmount();

    await setSession({
      status: 'authenticated',
      permissions: [permissions.personView, permissions.personUpdate],
    });
    const user = userEvent.setup();
    renderAt('/personnel/p-1');

    const editable = await screen.findByRole('region', { name: 'Çalışma Hayatı' });
    expect(
      within(editable).getByRole('button', { name: '00012 siciline görev ata' }),
    ).toBeVisible();
    expect(within(editable).getByRole('button', { name: 'Biyolog görevini sil' })).toBeVisible();

    // Iki sicilli kiside her sicilin gorevi ayridir.
    await user.click(screen.getAllByRole('tab')[1]!);
    expect(
      within(editable).getByRole('button', { name: '00004 siciline görev ata' }),
    ).toBeVisible();
  });

  it('her sicilin tarihcesi kendi sekmesinden acilir (SYG-PERS-020)', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(person());
    const get = vi
      .spyOn(historyApi, 'get')
      .mockResolvedValue({ date: null, assignments: [], duties: [] });
    const user = userEvent.setup();
    renderAt('/personnel/p-1');

    await user.click(await screen.findByRole('button', { name: 'Tarihçe' }));
    expect(
      await screen.findByRole('dialog', { name: '00012 sicilinin tarihçesi' }),
    ).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith('p-1', '00012', null);
    await user.click(screen.getByRole('button', { name: 'Kapat' }));

    await user.click(screen.getAllByRole('tab')[1]!);
    await user.click(screen.getByRole('button', { name: 'Tarihçe' }));
    expect(
      await screen.findByRole('dialog', { name: '00004 sicilinin tarihçesi' }),
    ).toBeInTheDocument();
  });

  it('evlilik bilgisi yalnizca yanitta varsa gorunur (SYG-PERS-036)', async () => {
    // Bolum yalnizca view_sensitive izni olanin yanitinda bulunur (ADR-0019 §2).
    vi.spyOn(personsApi, 'card').mockResolvedValueOnce(person());
    const view = renderAt('/personnel/p-1');
    const plain = await screen.findByRole('region', { name: 'Genel Bilgiler' });
    expect(within(plain).queryByText('Evlilik tarihi')).not.toBeInTheDocument();
    view.unmount();

    vi.spyOn(personsApi, 'card').mockResolvedValue(
      person({ marriage: { marriageDate: null, allowanceReceived: null, editable: false } }),
    );
    renderAt('/personnel/p-1');
    const general = await screen.findByRole('region', { name: 'Genel Bilgiler' });
    expect(within(general).getByText('Evlilik tarihi').nextSibling).toHaveTextContent(
      'Kayıtlı değil',
    );
    expect(within(general).getByText('Evlilik yardımı').nextSibling).toHaveTextContent(
      'Kayıtlı değil',
    );
    // Giris izni yok: duzenleme dugmesi ve neden yazilmaz.
    expect(within(general).queryByRole('button')).not.toBeInTheDocument();
  });

  it('tek istihdamda sekme cubugu gosterilmez', async () => {
    vi.spyOn(personsApi, 'card').mockResolvedValue(person({ employments: [ACTIVE] }));
    renderAt('/personnel/p-1');

    await screen.findByRole('region', { name: 'Çalışma Hayatı' });
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('kapsam disindaki kisi "bulunamadi" gorur', async () => {
    vi.spyOn(personsApi, 'card').mockRejectedValue(
      new ApiError({ message: 'Bulunamadı', status: 404, isNetworkError: false }),
    );
    renderAt('/personnel/p-9');

    expect(await screen.findByText('Kişi bulunamadı')).toBeInTheDocument();
  });

  it('sekmeler sunucunun sirasiyla gosterilir; ekran yeniden siralamaz (KR-146)', async () => {
    // Elle sira verilmis kiside esas sicil, ise giris tarihi daha yeni olan sicil olabilir.
    const newer = { ...ACTIVE, registryCode: '00031', hireDate: '2024-01-01' };
    vi.spyOn(personsApi, 'card').mockResolvedValue(
      person({ employments: [newer, ACTIVE, ENDED], isOrderManual: true }),
    );
    renderAt('/personnel/p-1');

    const tabs = await screen.findAllByRole('tab');
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      '00031 · Aktif',
      '00012 · Aktif',
      '00004 · Ayrıldı',
    ]);
    expect(screen.getByText('Sıra elle verildi')).toBeInTheDocument();
  });

  describe('sicil sirasi (SYG-PERS-080)', () => {
    const second = { ...ACTIVE, registryCode: '00031', hireDate: '2024-01-01' };

    it('izni olmayan veya tek aktif sicilli kiside dugme yok', async () => {
      vi.spyOn(personsApi, 'card').mockResolvedValue(person({ employments: [ACTIVE, second] }));
      const { unmount } = renderAt('/personnel/p-1');
      await screen.findAllByRole('tab');
      expect(screen.queryByRole('button', { name: 'Sicil sırası' })).not.toBeInTheDocument();
      unmount();

      await setSession({
        status: 'authenticated',
        permissions: [permissions.personView, permissions.personUpdate],
      });
      vi.spyOn(personsApi, 'card').mockResolvedValue(person({ employments: [ACTIVE, ENDED] }));
      renderAt('/personnel/p-1');
      await screen.findAllByRole('tab');
      expect(screen.queryByRole('button', { name: 'Sicil sırası' })).not.toBeInTheDocument();
    });

    it('IK sicili yukari tasir ve kaydeder; kart yeniden okunur', async () => {
      await setSession({
        status: 'authenticated',
        permissions: [permissions.personView, permissions.personUpdate],
      });
      const card = vi
        .spyOn(personsApi, 'card')
        .mockResolvedValue(person({ employments: [ACTIVE, second, ENDED] }));
      const arrange = vi.spyOn(employmentOrderApi, 'arrange').mockResolvedValue();
      const user = userEvent.setup();
      renderAt('/personnel/p-1');

      await user.click(await screen.findByRole('button', { name: 'Sicil sırası' }));
      const dialog = await screen.findByRole('dialog', { name: 'Sicil sırası' });
      // Ayrilan sicil siralanmaz; yalnizca aktifler listelenir.
      expect(within(dialog).queryByText(/00004/)).not.toBeInTheDocument();
      expect(within(dialog).getByRole('button', { name: 'Sırayı kaydet' })).toBeDisabled();
      expect(
        within(dialog).queryByRole('button', { name: 'Varsayılana dön' }),
      ).not.toBeInTheDocument();

      await user.click(within(dialog).getByRole('button', { name: '00031 sicilini yukarı taşı' }));
      expect(within(dialog).getByText('1. 00031 · Esas sicil')).toBeInTheDocument();
      await user.click(within(dialog).getByRole('button', { name: 'Sırayı kaydet' }));

      await waitFor(() => expect(arrange).toHaveBeenCalledWith('p-1', ['00031', '00012']));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(card).toHaveBeenCalledTimes(2);
    });

    it('elle siralanmis kiside varsayilana donulur; sunucu hatasi pencerede gosterilir', async () => {
      await setSession({
        status: 'authenticated',
        permissions: [permissions.personView, permissions.personUpdate],
      });
      vi.spyOn(personsApi, 'card').mockResolvedValue(
        person({ employments: [second, ACTIVE], isOrderManual: true }),
      );
      const reset = vi
        .spyOn(employmentOrderApi, 'reset')
        .mockRejectedValueOnce(
          new ApiError({ message: 'Bağlantı kesildi', status: 503, isNetworkError: false }),
        )
        .mockResolvedValueOnce();
      const user = userEvent.setup();
      renderAt('/personnel/p-1');

      await user.click(await screen.findByRole('button', { name: 'Sicil sırası' }));
      const dialog = await screen.findByRole('dialog', { name: 'Sicil sırası' });
      await user.click(within(dialog).getByRole('button', { name: 'Varsayılana dön' }));
      expect(await within(dialog).findByRole('alert')).toHaveTextContent('Bağlantı kesildi');

      await user.click(within(dialog).getByRole('button', { name: 'Varsayılana dön' }));
      await waitFor(() => expect(reset).toHaveBeenCalledTimes(2));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
  });
});

describe('Profilim', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('kullanici kendi kartini acar (SYG-PERS-044)', async () => {
    await setSession({ status: 'authenticated' });
    vi.spyOn(personsApi, 'me').mockResolvedValue(person({ isSelf: true }));
    renderAt(routes.profile);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AYŞE DEMİR' }),
    ).toBeInTheDocument();
    expect(personsApi.me).toHaveBeenCalled();
  });

  it('yalnizca kendi kartinda IK-ya bildir dugmesi vardir (SYG-PERS-045)', async () => {
    await setSession({ status: 'authenticated', permissions: [permissions.personView] });
    vi.spyOn(personsApi, 'me').mockResolvedValue(person({ isSelf: true }));
    vi.spyOn(personsApi, 'card').mockResolvedValue(person({ isSelf: false }));

    const own = renderAt(routes.profile);
    expect(await screen.findByRole('button', { name: "İK'ya bildir" })).toBeInTheDocument();
    own.unmount();

    renderAt('/personnel/p-1');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'AYŞE DEMİR' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: "İK'ya bildir" })).not.toBeInTheDocument();
  });

  it('giris izni olan kendi gorevini ve acil durum kisilerini girer; izni olmayan yalnizca gorur (KR-137)', async () => {
    await setSession({ status: 'authenticated' });
    vi.spyOn(personsApi, 'me').mockResolvedValue(person({ isSelf: true }));

    const plain = renderAt(routes.profile);
    const emergency = await screen.findByRole('region', { name: 'Acil Durum Kişileri' });
    expect(within(emergency).queryByRole('button')).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Çalışma Hayatı' })).queryByRole('button', {
        name: /görev ata/,
      }),
    ).not.toBeInTheDocument();
    plain.unmount();

    await setSession({ status: 'authenticated', permissions: [permissions.personUpdate] });
    renderAt(routes.profile);
    const own = await screen.findByRole('region', { name: 'Acil Durum Kişileri' });
    expect(within(own).getByRole('button', { name: 'Acil durum kişisi ekle' })).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'Çalışma Hayatı' })).getByRole('button', {
        name: '00012 siciline görev ata',
      }),
    ).toBeVisible();
  });

  it('kendine acil durum kisisi girilince Profilim yenilenir (#357)', async () => {
    await setSession({ status: 'authenticated', permissions: [permissions.personUpdate] });
    const before = person({ isSelf: true, employments: [{ ...ACTIVE, duty: null }] });
    const after = person({
      isSelf: true,
      employments: [ACTIVE],
      sensitive: {
        address: 'Kızılay Mah. 1',
        bloodGroup: 'A Rh+',
        emergencyContacts: [
          {
            id: 'c-1',
            relationshipId: 'r-1',
            relationship: 'Eşi',
            firstName: 'Ali',
            lastName: 'Demir',
            mobilePhone: '5321112233',
          },
        ],
      },
    });
    const me = vi.spyOn(personsApi, 'me').mockResolvedValue(before);
    vi.spyOn(emergencyContactsApi, 'relationships').mockResolvedValue([{ id: 'r-1', name: 'Eşi' }]);
    vi.spyOn(emergencyContactsApi, 'add').mockImplementation(() => {
      me.mockResolvedValue(after);
      return Promise.resolve(after.sensitive!.emergencyContacts[0]!);
    });
    const user = userEvent.setup();
    renderAt(routes.profile);

    const emergency = await screen.findByRole('region', { name: 'Acil Durum Kişileri' });
    await user.click(within(emergency).getByRole('button', { name: 'Acil durum kişisi ekle' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('combobox', { name: /Yakınlığı/ }));
    await user.click(await screen.findByRole('option', { name: 'Eşi' }));
    await user.type(within(dialog).getByRole('textbox', { name: /^Adı/ }), 'Ali');
    await user.type(within(dialog).getByRole('textbox', { name: /Soyadı/ }), 'Demir');
    await user.type(within(dialog).getByRole('textbox', { name: /Cep telefonu/ }), '5321112233');
    await user.click(within(dialog).getByRole('button', { name: 'Kaydet' }));

    // Yeni kayit sayfa elle yenilenmeden gorunur; gorev de ayni yenilemeyle gelir.
    expect(await within(emergency).findByText('Ali Demir')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Çalışma Hayatı' })).getByText('Biyolog'),
    ).toBeInTheDocument();
  });

  it('kendine gorev girilince Profilim yenilenir (#357)', async () => {
    await setSession({ status: 'authenticated', permissions: [permissions.personUpdate] });
    const me = vi
      .spyOn(personsApi, 'me')
      .mockResolvedValue(person({ isSelf: true, employments: [{ ...ACTIVE, duty: null }] }));
    vi.spyOn(dutiesApi, 'options').mockResolvedValue([{ id: 'g-1', name: 'Biyolog' }]);
    vi.spyOn(dutiesApi, 'assign').mockImplementation(() => {
      me.mockResolvedValue(person({ isSelf: true, employments: [ACTIVE] }));
      return Promise.resolve(ACTIVE.duty!);
    });
    const user = userEvent.setup();
    renderAt(routes.profile);

    const work = await screen.findByRole('region', { name: 'Çalışma Hayatı' });
    expect(within(work).queryByText('Biyolog')).not.toBeInTheDocument();
    await user.click(within(work).getByRole('button', { name: '00012 siciline görev ata' }));
    const dialog = await screen.findByRole('dialog', { name: 'Görev ata' });
    await user.click(within(dialog).getByRole('combobox', { name: /Görevi/ }));
    await user.click(await screen.findByRole('option', { name: 'Biyolog' }));
    await user.click(within(dialog).getByRole('button', { name: 'Kaydet' }));

    expect(await within(work).findByText('Biyolog')).toBeInTheDocument();
  });

  it('kendi fotografi "me" ucundan gelir (SYG-PERS-041)', async () => {
    await setSession({ status: 'authenticated' });
    vi.spyOn(personsApi, 'me').mockResolvedValue(person({ isSelf: true, hasPhoto: true }));
    const myPhoto = vi
      .spyOn(personPhotosApi, 'myPhoto')
      .mockResolvedValue(new Blob(['jpeg'], { type: 'image/jpeg' }));
    const photo = vi.spyOn(personPhotosApi, 'photo');
    renderAt(routes.profile);

    await waitFor(() =>
      expect(screen.getByRole('img', { name: 'AYŞE DEMİR fotoğrafı' })).toHaveAttribute(
        'src',
        'data:image/jpeg;base64,anBlZw==',
      ),
    );
    expect(myPhoto).toHaveBeenCalled();
    expect(photo).not.toHaveBeenCalled();
  });

  it('personeli goremeyen kullanici liste adresini yazsa da profiline gider (#311)', async () => {
    await setSession({ status: 'authenticated' });
    vi.spyOn(personsApi, 'me').mockResolvedValue(person({ isSelf: true }));
    renderAt(routes.personnel);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AYŞE DEMİR' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Liste sayfası')).not.toBeInTheDocument();
  });

  it('personeli gorebilen kullanici listeye girer', async () => {
    await setSession({ status: 'authenticated', permissions: [permissions.personView] });
    renderAt(routes.personnel);

    expect(await screen.findByText('Liste sayfası')).toBeInTheDocument();
  });
});
