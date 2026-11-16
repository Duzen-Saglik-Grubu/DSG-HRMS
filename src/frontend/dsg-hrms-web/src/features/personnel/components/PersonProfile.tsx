import { useState, type ReactNode } from 'react';
import { Alert, Box, Button, Chip, Grid, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import FeedbackOutlined from '@mui/icons-material/FeedbackOutlined';
import SwapVertRounded from '@mui/icons-material/SwapVertRounded';
import HistoryRounded from '@mui/icons-material/HistoryRounded';
import { alpha } from '@mui/material/styles';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { EmploymentCard, PersonCard } from '../api/personsApi';
import { queryKeys } from '@/shared/api/queryKeys';
import { displayDate, joinParts } from '../display';
import { permissions } from '@/shared/auth/permissions';
import { usePermission } from '@/shared/auth/usePermission';
import { PersonAvatar } from '@/shared/components/PersonAvatar';
import { DutyField } from './DutyField';
import { EmploymentHistoryDialog } from './EmploymentHistoryDialog';
import { EmploymentOrderDialog } from './EmploymentOrderDialog';
import { MarriageActions } from './MarriageActions';
import { EmergencyContacts } from './EmergencyContacts';
import { ReportToHrDialog } from './ReportToHrDialog';
import { SyncFreshness } from './SyncFreshness';

/**
 * Kisi karti gorunumu: "Profilim" ve listeden acilan kart ayni gorunumu kullanir (SYG-PERS-034,
 * 037, 038, 044). Gorunurluk sunucudadir: gorulemeyen bolum (ornegin adres) yanitta hic yoktur
 * ve ekranda da hic gosterilmez; "kayitli degil" yalnizca gorulebilen ama bos alanda yazar.
 */
export function PersonProfile({ person }: { person: PersonCard }) {
  const { t } = useTranslation();
  // Sira sunucudadir (KR-130, KR-146): ilk eleman esas sicildir; istemci yeniden siralamaz.
  const employments = person.employments;
  const primary = employments[0];
  const [reporting, setReporting] = useState(false);
  const [sent, setSent] = useState(false);
  // Gorev ve acil durum kisisi girisi izinle yapilir; izni olan kendi kaydini da girer (KR-137).
  // Izni olmayan kisi kendi kartinda gorur ama degistiremez (PG-PERS-44).
  const canEdit = usePermission(permissions.personUpdate);

  return (
    <Stack spacing={2.5}>
      <ProfileHeader
        person={person}
        primary={primary}
        onReport={person.isSelf ? () => setReporting(true) : undefined}
      />

      {sent ? (
        <Alert severity="success" role="status" onClose={() => setSent(false)}>
          {t('personnel.report.sent')}
        </Alert>
      ) : null}

      {reporting ? (
        <ReportToHrDialog
          onClose={() => setReporting(false)}
          onSent={() => {
            setReporting(false);
            setSent(true);
          }}
        />
      ) : null}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5}>
            <Section title={t('personnel.card.sections.general')}>
              <GeneralInfo person={person} canEdit={canEdit} />
            </Section>
            <Section title={t('personnel.card.sections.contact')}>
              <ContactInfo person={person} />
            </Section>
            {/* Acil durum kisileri gorunurluge tabidir; goremeyenin yanitinda yoktur (SYG-PERS-052). */}
            {person.sensitive ? (
              <Section title={t('personnel.card.sections.emergency')}>
                <EmergencyContacts
                  personId={person.personId}
                  contacts={person.sensitive.emergencyContacts}
                  editable={canEdit}
                />
              </Section>
            ) : null}
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Employments
            personId={person.personId}
            employments={employments}
            canAssignDuty={canEdit}
            isOrderManual={person.isOrderManual}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}

function ProfileHeader({
  person,
  primary,
  onReport,
}: {
  person: PersonCard;
  primary: EmploymentCard | undefined;
  /** "IK'ya bildir": yalnizca kisinin kendi kartinda (SYG-PERS-045). */
  onReport: (() => void) | undefined;
}) {
  const { t } = useTranslation();
  const name = `${person.firstName} ${person.lastName}`;
  const active = person.employments.some((employment) => employment.isActive);
  const work = primary?.workLife;
  const summary = [
    joinParts(work?.titleName ?? null, primary?.duty?.name ?? null),
    joinParts(work?.branchName ?? null, work?.departmentName ?? null),
  ].filter((part) => part !== '—');

  return (
    <Paper
      variant="outlined"
      sx={(theme) => ({
        p: { xs: 2.5, sm: 3 },
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.06)}, ${theme.palette.background.paper} 60%)`,
      })}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 2, sm: 3 }}
        sx={{ alignItems: 'center', textAlign: { xs: 'center', sm: 'left' } }}
      >
        <Box
          sx={{
            p: '4px',
            borderRadius: '50%',
            border: 2,
            borderColor: active ? 'primary.light' : 'warning.light',
          }}
        >
          {/* Kendi karti "me" ucundan: gorunur kalma suresi kisinin kendisine uygulanmaz. */}
          <PersonAvatar
            source={person.isSelf ? 'me' : { personId: person.personId }}
            hasPhoto={person.hasPhoto}
            firstName={person.firstName}
            lastName={person.lastName}
            size={96}
          />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
            {name}
          </Typography>
          {summary.length > 0 ? (
            <Typography color="text.secondary">{summary.join(' · ')}</Typography>
          ) : null}
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ mt: 1, flexWrap: 'wrap', justifyContent: { xs: 'center', sm: 'flex-start' } }}
          >
            <Chip
              size="small"
              color={active ? 'success' : 'warning'}
              label={active ? t('personnel.card.active') : t('personnel.card.terminated')}
            />
            {primary ? <Chip size="small" variant="outlined" label={primary.registryCode} /> : null}
            {primary ? <Chip size="small" variant="outlined" label={primary.companyName} /> : null}
          </Stack>
        </Box>
        <Stack
          spacing={1.5}
          sx={{
            flexGrow: 1,
            alignItems: { xs: 'center', sm: 'flex-end' },
            alignSelf: { sm: 'stretch' },
            justifyContent: 'space-between',
          }}
        >
          <SyncFreshness />
          {onReport ? (
            <Button variant="outlined" startIcon={<FeedbackOutlined />} onClick={onReport}>
              {t('personnel.report.open')}
            </Button>
          ) : null}
        </Stack>
      </Stack>
    </Paper>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Paper variant="outlined" component="section" aria-label={title} sx={{ p: 2.5 }}>
      <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

/**
 * Etiket ve deger cifti. Bos deger iletisim bilgilerinde "Kayitli degil" (SYG-PERS-037), calisma
 * hayatinda bos isaretidir (SYG-PERS-038: karsiligi olmayan kod bos gorunur).
 */
function Field({
  label,
  value,
  wide,
  emptyText,
}: {
  label: string;
  value: ReactNode;
  wide?: boolean;
  emptyText?: string;
}) {
  const { t } = useTranslation();
  const empty = value === null || value === undefined || value === '';

  return (
    <Grid size={{ xs: 12, sm: wide ? 12 : 6 }}>
      <Typography variant="caption" color="text.secondary" component="dt">
        {label}
      </Typography>
      <Typography
        component="dd"
        sx={{ m: 0, fontWeight: 500, color: empty ? 'text.disabled' : 'text.primary' }}
      >
        {empty ? (emptyText ?? t('personnel.card.notRegistered')) : value}
      </Typography>
    </Grid>
  );
}

function Fields({ children }: { children: ReactNode }) {
  return (
    <Grid container spacing={2} component="dl" sx={{ m: 0 }}>
      {children}
    </Grid>
  );
}

function GeneralInfo({ person, canEdit }: { person: PersonCard; canEdit: boolean }) {
  const { t } = useTranslation();
  const field = (name: string) => t(`personnel.card.fields.${name}`);

  return (
    <Fields>
      <Field label={field('firstName')} value={person.firstName} />
      <Field label={field('lastName')} value={person.lastName} />
      {/* Onceki soyadi yalnizca kadin personelde ve doluysa gosterilir (SYG-PERS-034). */}
      {person.previousSurname ? (
        <Field label={field('previousSurname')} value={person.previousSurname} />
      ) : null}
      <Field
        label={field('nationalId')}
        value={
          <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {person.nationalId}
          </Box>
        }
      />
      <Field
        label={field('gender')}
        value={person.gender ? t(`personnel.list.values.gender.${person.gender}`) : null}
      />
      <Field label={field('birthDate')} value={displayDate(person.birthDate)} />
      <Field
        label={field('age')}
        value={t('personnel.card.ageValue', { age: Number(person.age) })}
      />
      <Field label={field('education')} value={person.educationName} />
      <Field
        label={field('maritalStatus')}
        value={
          person.maritalStatus
            ? t(`personnel.list.values.maritalStatus.${person.maritalStatus}`)
            : null
        }
      />
      {/* Kan grubu yalnizca gorme hakki olana gelir (SYG-PERS-034, 052); digerinde alan yoktur. */}
      {person.sensitive ? (
        <Field label={field('bloodGroup')} value={person.sensitive.bloodGroup} />
      ) : null}
      {/* Evlilik bilgisi yalnizca view_sensitive izniyle gelir; kisinin kendisi dahil degil (SYG-PERS-036). */}
      {person.marriage ? (
        <>
          <Field
            label={field('marriageDate')}
            value={displayMarriageDate(person.marriage.marriageDate)}
          />
          <Field
            label={field('marriageAllowance')}
            value={
              person.marriage.allowanceReceived === null
                ? null
                : t(
                    person.marriage.allowanceReceived
                      ? 'personnel.marriage.received'
                      : 'personnel.marriage.notReceived',
                  )
            }
          />
          <MarriageActions
            personId={person.personId}
            marriage={person.marriage}
            canEdit={canEdit}
          />
        </>
      ) : null}
    </Fields>
  );
}

/** Evlilik tarihi; kayitli degilse alan "Kayitli degil" yazar. */
function displayMarriageDate(value: string | null): string | null {
  return value ? displayDate(value) : null;
}

function ContactInfo({ person }: { person: PersonCard }) {
  const { t } = useTranslation();
  const field = (name: string) => t(`personnel.card.fields.${name}`);

  return (
    <Fields>
      <Field label={field('email')} value={person.email} wide />
      <Field label={field('phone')} value={person.mobilePhone} wide />
      {/* Adres gorunurluge tabidir; goremeyenin yanitinda bolum hic yoktur (SYG-PERS-052). */}
      {person.sensitive ? (
        <Field label={field('address')} value={person.sensitive.address} wide />
      ) : null}
    </Fields>
  );
}

/**
 * Her istihdam bir sekmedir; tek istihdamda sekme cubugu gosterilmez (SYG-PERS-017).
 */
function Employments({
  personId,
  employments,
  canAssignDuty,
  isOrderManual,
}: {
  personId: string;
  employments: EmploymentCard[];
  /** Gorev girisi ve sicil sirasi (SYG-PERS-042, 080; `personnel.person.update`). */
  canAssignDuty: boolean;
  /** Aktif sicillerin sirasi elle verilmis mi (SYG-PERS-080). */
  isOrderManual: boolean;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [index, setIndex] = useState(0);
  const [ordering, setOrdering] = useState(false);
  const current = employments[Math.min(index, employments.length - 1)];
  const active = employments.filter((employment) => employment.isActive);
  // Sira yalnizca birden fazla aktif sicilde anlamlidir (SYG-PERS-080).
  const canOrder = canAssignDuty && active.length > 1;

  return (
    <Paper variant="outlined" component="section" aria-label={t('personnel.card.sections.work')}>
      <Box
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: employments.length > 1 ? 0 : 2,
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, flexGrow: 1 }}>
          {t('personnel.card.sections.work')}
        </Typography>
        {isOrderManual && active.length > 1 ? (
          <Chip size="small" variant="outlined" label={t('personnel.order.manual')} />
        ) : null}
        {canOrder ? (
          <Button
            size="small"
            startIcon={<SwapVertRounded />}
            onClick={() => setOrdering(true)}
            sx={{ minHeight: 44 }}
          >
            {t('personnel.order.open')}
          </Button>
        ) : null}
      </Box>
      {ordering ? (
        <EmploymentOrderDialog
          personId={personId}
          employments={active}
          isManual={isOrderManual}
          onClose={() => setOrdering(false)}
          onSaved={async () => {
            setOrdering(false);
            setIndex(0);
            // Esas sicil kartta, Profilim'de ve listede degisir (#357 dersi: iki kart anahtari da).
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: queryKeys.personnel.cards }),
              queryClient.invalidateQueries({ queryKey: queryKeys.personnel.persons }),
            ]);
          }}
        />
      ) : null}
      {employments.length > 1 ? (
        <Tabs
          value={index}
          onChange={(_, value: number) => setIndex(value)}
          variant="scrollable"
          aria-label={t('personnel.card.employments')}
          sx={{ px: 1.5, borderBottom: 1, borderColor: 'divider' }}
        >
          {employments.map((employment) => (
            <Tab
              key={employment.registryCode}
              label={t('personnel.card.employmentTab', {
                registryCode: employment.registryCode,
                status: employment.isActive
                  ? t('personnel.card.active')
                  : t('personnel.card.terminated'),
              })}
            />
          ))}
        </Tabs>
      ) : null}
      <Box sx={{ p: 2.5 }} role={employments.length > 1 ? 'tabpanel' : undefined}>
        {current ? (
          <WorkLife personId={personId} employment={current} canAssignDuty={canAssignDuty} />
        ) : null}
      </Box>
    </Paper>
  );
}

/** "Calisma Hayati" (SYG-PERS-038, 039). */
function WorkLife({
  personId,
  employment,
  canAssignDuty,
}: {
  personId: string;
  employment: EmploymentCard;
  canAssignDuty: boolean;
}) {
  const { t } = useTranslation();
  const field = (name: string) => t(`personnel.card.fields.${name}`);
  const work = employment.workLife;
  const [showHistory, setShowHistory] = useState(false);

  return (
    <>
      <Fields>
        <WorkField label={field('city')} value={work?.city} />
        <WorkField label={field('company')} value={employment.companyName} />
        <WorkField label={field('branch')} value={work?.branchName} />
        <WorkField label={field('department')} value={work?.departmentName} />
        {/* Unvan referans verideki karsiligiyla; karsiligi olmayan kod bos gorunur (SYG-PERS-038). */}
        <WorkField label={field('title')} value={work?.titleName} />
        {/* Gorev HRMS'te girilir; izni olan alandan atar veya yanlis girisi siler (SYG-PERS-042). */}
        <WorkField
          label={field('duty')}
          value={
            canAssignDuty ? (
              <DutyField
                personId={personId}
                registryCode={employment.registryCode}
                duty={employment.duty}
              />
            ) : (
              employment.duty?.name
            )
          }
        />
        <WorkField
          label={field('status')}
          value={employment.isActive ? t('personnel.card.active') : t('personnel.card.terminated')}
        />
        <WorkField label={field('statusCode')} value={work?.statusCode} />
        <WorkField label={field('registryCode')} value={employment.registryCode} />
        <WorkField label={field('occupationCode')} value={work?.occupationCode} />
        <WorkField label={field('occupationName')} value={work?.occupationName} wide />
        <WorkField label={field('hireDate')} value={displayDate(employment.hireDate)} />
        <WorkField
          label={field('terminationDate')}
          value={employment.terminationDate ? displayDate(employment.terminationDate) : null}
        />
        <WorkField
          label={field('seniority')}
          // Metin sunucuda kuralla uretilir: sifir olan bas birimler yazilmaz (SYG-PERS-039).
          value={employment.seniority.text}
          wide
        />
      </Fields>
      {/* Tarihce: firma, sube, birim, unvan ve gorev donemleri (SYG-PERS-020). */}
      <Button
        startIcon={<HistoryRounded />}
        onClick={() => setShowHistory(true)}
        sx={{ mt: 2 }}
        size="small"
      >
        {t('personnel.history.open')}
      </Button>
      {showHistory ? (
        <EmploymentHistoryDialog
          personId={personId}
          registryCode={employment.registryCode}
          onClose={() => setShowHistory(false)}
        />
      ) : null}
    </>
  );
}

function WorkField(props: { label: string; value: ReactNode; wide?: boolean }) {
  return <Field {...props} emptyText="—" />;
}
