import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Stack,
  Tooltip,
} from '@mui/material';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api/problemDetails';
import type { EmploymentCard } from '../api/personsApi';
import { employmentOrderApi } from '../api/employmentOrderApi';
import { displayDate } from '../display';

interface EmploymentOrderDialogProps {
  personId: string;
  /** Aktif istihdamlar, kartin (sunucunun) sirasiyla. */
  employments: EmploymentCard[];
  /** Sira elle verilmis mi; "Varsayilana don" yalnizca o zaman anlamlidir. */
  isManual: boolean;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}

/**
 * Aktif sicillerin sirasi (degisiklik talebi #424; SYG-PERS-080). Ilk siradaki sicil esas sicildir:
 * liste karti, kartin ilk sekmesi ve kisinin LOGO'dan gelen genel bilgileri ondan gelir. Siralama
 * yukari/asagi dugmeleriyle yapilir; surukle-birak klavye ve dokunmatikte guvenilir degildir.
 */
export function EmploymentOrderDialog({
  personId,
  employments,
  isManual,
  onClose,
  onSaved,
}: EmploymentOrderDialogProps) {
  const { t } = useTranslation();
  const [order, setOrder] = useState(() => employments.map((e) => e.registryCode));
  const byCode = new Map(employments.map((e) => [e.registryCode, e]));

  const save = useMutation({
    mutationFn: () => employmentOrderApi.arrange(personId, order),
    onSuccess: onSaved,
  });
  const reset = useMutation({
    mutationFn: () => employmentOrderApi.reset(personId),
    onSuccess: onSaved,
  });

  const failure = save.error ?? reset.error;
  const busy = save.isPending || reset.isPending;
  const unchanged = order.every((code, i) => code === employments[i]?.registryCode);

  const move = (from: number, to: number) =>
    setOrder((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item!);
      return next;
    });

  return (
    <Dialog open onClose={onClose} aria-labelledby="employment-order-title" fullWidth maxWidth="sm">
      <DialogTitle id="employment-order-title">{t('personnel.order.title')}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 1.5 }}>{t('personnel.order.text')}</DialogContentText>
        <List aria-label={t('personnel.order.listLabel')} dense disablePadding>
          {order.map((code, index) => {
            const employment = byCode.get(code);
            return (
              <ListItem
                key={code}
                divider
                secondaryAction={
                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title={t('personnel.order.up')}>
                      <span>
                        <IconButton
                          aria-label={t('personnel.order.upNamed', { registryCode: code })}
                          disabled={index === 0 || busy}
                          onClick={() => move(index, index - 1)}
                        >
                          <ArrowUpwardRounded fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title={t('personnel.order.down')}>
                      <span>
                        <IconButton
                          aria-label={t('personnel.order.downNamed', { registryCode: code })}
                          disabled={index === order.length - 1 || busy}
                          onClick={() => move(index, index + 1)}
                        >
                          <ArrowDownwardRounded fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Stack>
                }
              >
                <ListItemText
                  primary={
                    index === 0
                      ? t('personnel.order.primaryItem', {
                          position: index + 1,
                          registryCode: code,
                        })
                      : t('personnel.order.item', { position: index + 1, registryCode: code })
                  }
                  secondary={
                    employment
                      ? t('personnel.order.itemDetail', {
                          company: employment.companyName,
                          hireDate: displayDate(employment.hireDate),
                        })
                      : undefined
                  }
                />
              </ListItem>
            );
          })}
        </List>
        {failure ? (
          <Alert severity="error" role="alert" sx={{ mt: 2 }}>
            {failure instanceof ApiError ? failure.message : t('error.generic')}
          </Alert>
        ) : null}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
        {isManual ? (
          <Button onClick={() => reset.mutate()} disabled={busy} sx={{ mr: 'auto' }}>
            {t('personnel.order.reset')}
          </Button>
        ) : null}
        <Button onClick={onClose} disabled={busy}>
          {t('confirm.cancel')}
        </Button>
        <Button variant="contained" onClick={() => save.mutate()} disabled={busy || unchanged}>
          {t('personnel.order.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
