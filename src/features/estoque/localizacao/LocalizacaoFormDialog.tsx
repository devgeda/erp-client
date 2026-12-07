import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { localizacaoFormSchema } from '@/features/estoque/localizacao/localizacao.schemas.tsx';
import type {
  LocalizacaoRequestDTO,
  LocalizacaoResponseDTO,
} from '@/features/estoque/localizacao/localizacao.types.tsx';

import { z } from 'zod';
import { useEffect, useState } from 'react';
import { criarLocalizacao } from '@/features/estoque/localizacao/localizacao.service.tsx';
import { useAppToast } from '@/app/context/ToastContext.tsx';
import type { AppError } from '@/app/api/client.tsx';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';

interface LocalizacoesAdicionarLocalizacaoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (localizacao: LocalizacaoResponseDTO) => void;
}

export type LocalizacaoFormInput = z.input<typeof localizacaoFormSchema>;

export const LocalizacoesAdicionarLocalizacaoDialog = ({
  isOpen,
  onClose,
  onCreated,
}: LocalizacoesAdicionarLocalizacaoDialogProps) => {
  const notify = useAppToast();

  const [prateleira, setPrateleira] = useState('');
  const [fileira, setFileira] = useState('');
  const [coluna, setColuna] = useState('');
  const [caixa, setCaixa] = useState('');
  const [codigoAcc, setCodigoAcc] = useState('');

  const {
    handleSubmit,
    register,
    control,
    reset,
    setValue,
    formState: { isSubmitting },
  } = useForm<LocalizacaoFormInput>({
    resolver: zodResolver(localizacaoFormSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    register('codigo');

    if (codigoAcc) {
      setValue('codigo', codigoAcc, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [codigoAcc, register, setValue]);

  async function onLocalizacaoFormSubmit(data: LocalizacaoRequestDTO) {
    const payload = {
      ...data,
      caixa: data.caixa?.trim() ? data.caixa : undefined,
      ativo: data.ativo,
    };
    try {
      const localizacaoCriada = await criarLocalizacao(payload);

      notify({
        intent: 'success',
        title: 'Adicionar localização',
        body: 'Localização adicionada com sucesso.',
        subtitle: `Código: ${data.codigo}.`,
      });
      onCreated?.(localizacaoCriada);
      dialogOnClose();
    } catch (error) {
      const err = error as AppError;

      notify({
        intent: err.intent || 'error',
        title: 'Adicionar localização',
        body: err.message || 'Falha ao processar a requisição.',
      });
      console.error(error);
    }
  }

  const gerarCodigoLocalizacao = () => {
    if (!prateleira || !fileira || !coluna) {
      return;
    }

    let codigo = `${prateleira.trim()}-${fileira.trim()}-${coluna.trim()}`;

    if (caixa.trim() !== '') {
      codigo += `-${caixa.trim()}`;
    }

    setCodigoAcc(codigo);
  };

  const dialogOnClose = () => {
    setPrateleira('');
    setFileira('');
    setColuna('');
    setCaixa('');
    setCodigoAcc('');

    reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && dialogOnClose()}>
      <DialogContent className={'sm:max-w-2xl'}>
        <form
          id={'form-dialog-localizacao'}
          onSubmit={handleSubmit(onLocalizacaoFormSubmit, (zodValidation) =>
            zodValidation.codigo?.type == 'invalid_type'
              ? notify({
                  intent: 'warning',
                  title: 'Adicionar localização',
                  body: 'Gere um código usando o botão "Gerar Código" antes de salvar a localização.',
                })
              : ''
          )}
          noValidate
          className={'flex flex-col gap-6'}
        >
          <div className={'flex items-center justify-between pr-8'}>
            <DialogHeader>
              <DialogTitle>Adicionar Localização</DialogTitle>
            </DialogHeader>
            <div className={'flex items-center gap-2'}>
              <Label htmlFor={'localizacaoAtiva'}>Localização Ativa</Label>
              <Controller
                name={'ativo'}
                control={control}
                defaultValue={true}
                render={({ field }) => (
                  <Switch
                    id={'localizacaoAtiva'}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          </div>
          <div className={'grid grid-cols-2 gap-4'}>
            <Controller
              name={'prateleira'}
              control={control}
              defaultValue={''}
              render={({ field, fieldState }) => (
                <div className={'flex flex-col gap-1'}>
                  <Label htmlFor={'prateleira'}>Prateleira</Label>
                  <Input
                    {...field}
                    id={'prateleira'}
                    value={field.value || ''}
                    onChange={(event) => {
                      const value = event.target.value.toUpperCase();
                      field.onChange(value);
                      setPrateleira(value);
                    }}
                    aria-invalid={Boolean(fieldState.error)}
                    aria-describedby={
                      fieldState.error ? 'prateleira-error' : undefined
                    }
                    required
                  />
                  {fieldState.error?.message && (
                    <p
                      id={'prateleira-error'}
                      role={'alert'}
                      className={'text-sm text-destructive'}
                    >
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />
            <Controller
              name={'fileira'}
              control={control}
              defaultValue={''}
              render={({ field, fieldState }) => (
                <div className={'flex flex-col gap-1'}>
                  <Label htmlFor={'fileira'}>Fileira</Label>
                  <Input
                    {...field}
                    id={'fileira'}
                    value={field.value || ''}
                    onChange={(event) => {
                      const value = event.target.value.toUpperCase();
                      field.onChange(value);
                      setFileira(value);
                    }}
                    aria-invalid={Boolean(fieldState.error)}
                    aria-describedby={
                      fieldState.error ? 'fileira-error' : undefined
                    }
                    required
                  />
                  {fieldState.error?.message && (
                    <p
                      id={'fileira-error'}
                      role={'alert'}
                      className={'text-sm text-destructive'}
                    >
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />
            <Controller
              name={'coluna'}
              control={control}
              defaultValue={''}
              render={({ field, fieldState }) => (
                <div className={'flex flex-col gap-1'}>
                  <Label htmlFor={'coluna'}>Coluna</Label>
                  <Input
                    {...field}
                    id={'coluna'}
                    value={field.value || ''}
                    onChange={(event) => {
                      const value = event.target.value.toUpperCase();
                      field.onChange(value);
                      setColuna(value);
                    }}
                    aria-invalid={Boolean(fieldState.error)}
                    aria-describedby={
                      fieldState.error ? 'coluna-error' : undefined
                    }
                    required
                  />
                  {fieldState.error?.message && (
                    <p
                      id={'coluna-error'}
                      role={'alert'}
                      className={'text-sm text-destructive'}
                    >
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />
            <Controller
              name={'caixa'}
              control={control}
              defaultValue={''}
              render={({ field, fieldState }) => (
                <div className={'flex flex-col gap-1'}>
                  <Label htmlFor={'caixa'}>Caixa (opcional)</Label>
                  <Input
                    {...field}
                    id={'caixa'}
                    value={field.value || ''}
                    onChange={(event) => {
                      const value = event.target.value.toUpperCase();
                      field.onChange(value);
                      setCaixa(value);
                    }}
                    aria-invalid={Boolean(fieldState.error)}
                    aria-describedby={
                      fieldState.error ? 'caixa-error' : undefined
                    }
                  />
                  {fieldState.error?.message && (
                    <p
                      id={'caixa-error'}
                      role={'alert'}
                      className={'text-sm text-destructive'}
                    >
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />
            <div
              className={
                'col-span-full grid grid-cols-[1fr_auto] items-end gap-3'
              }
            >
              <div className={'flex flex-col gap-1'}>
                <p className={'text-sm font-medium'}>Código da prateleira</p>
                <p className={'min-h-8 rounded-md border px-3 py-1.5 text-sm'}>
                  {codigoAcc || 'Preencha os campos.'}
                </p>
              </div>
              <Button type={'button'} onClick={gerarCodigoLocalizacao}>
                Gerar Código
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button type={'submit'} disabled={isSubmitting}>
              {isSubmitting ? 'Salvando...' : 'Salvar'}
            </Button>
            <DialogClose asChild>
              <Button type={'button'} variant={'secondary'}>
                Fechar
              </Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
