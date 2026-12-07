import { categoriaFormSchema } from '@/features/estoque/categorias/categoria.schemas.tsx';
import { criarCategoria } from '@/features/estoque/categorias/categoria.service.tsx';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { CategoriaRequestDTO } from '@/features/estoque/categorias/categoria.types.tsx';
import { onNestedSubmit } from '@/shared/utils/nestedFormSubmit.tsx';
import { useAppToast } from '@/app/context/ToastContext.tsx';
import type { AppError } from '@/app/api/client.tsx';

// shadcn/ui.
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';

interface AdicionarProdutoCategoriaDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdicionarProdutoCategoriaDialog = ({
  isOpen,
  onClose,
}: AdicionarProdutoCategoriaDialogProps) => {
  const notify = useAppToast();

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm<CategoriaRequestDTO>({
    resolver: zodResolver(categoriaFormSchema),
    mode: 'onChange',
    defaultValues: { nome: '', ativo: true },
  });

  async function onCategoriaFormSubmit(data: CategoriaRequestDTO) {
    try {
      await criarCategoria(data);

      notify({
        intent: 'success',
        title: 'Adicionar categoria',
        body: 'Categoria adicionada com sucesso.',
        subtitle: `Nome: ${data.nome}.`,
      });
      reset();
      onClose();
    } catch (error) {
      const err = error as AppError;

      notify({
        intent: err.intent || 'error',
        title: 'Adicionar categoria',
        body: err.message || 'Falha ao processar a requisição.',
      });

      console.error(error);
    }
  }

  const onInnerSubmit = onNestedSubmit({
    handleSubmit,
    submitFunction: onCategoriaFormSubmit,
  });

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          reset();
          onClose();
        }
      }}
    >
      <form id={'form-dialog-categoria'} onSubmit={onInnerSubmit} noValidate>
        <DialogContent>
          <DialogHeader>
            <div
              className={'flex flex-row items-center justify-between pt-8 pr-8'}
            >
              <DialogTitle>Adicionar categoria</DialogTitle>
              <Controller
                name={'ativo'}
                control={control}
                render={({ field }) => (
                  <div
                    className={
                      'flex flex-row items-center justify-between gap-2'
                    }
                  >
                    <Label htmlFor={'categoria-ativa'}>Categoria ativa</Label>
                    <Switch
                      id={'categoria-ativa'}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting}
                    />
                  </div>
                )}
              />
            </div>
            <DialogDescription>
              Informe o nome e o status da nova categoria.
            </DialogDescription>
          </DialogHeader>
          <Controller
            name={'nome'}
            control={control}
            render={({ field, fieldState }) => (
              <div className={'grid gap-2'}>
                <Label htmlFor={'categoria-nome'}>Nome da categoria</Label>
                <Input
                  {...field}
                  id={'categoria-nome'}
                  value={field.value || ''}
                  aria-invalid={Boolean(fieldState.error)}
                  aria-describedby={
                    fieldState.error ? 'categoria-nome-erro' : undefined
                  }
                  disabled={isSubmitting}
                  onChange={(e) => {
                    field.onChange(e.target.value.toUpperCase());
                  }}
                />
                {fieldState.error && (
                  <p
                    id={'categoria-nome-erro'}
                    role={'alert'}
                    className={'text-sm text-destructive'}
                  >
                    {fieldState.error.message}
                  </p>
                )}
              </div>
            )}
          />

          <DialogFooter>
            <Button variant={'default'} type={'submit'} disabled={isSubmitting}>
              {isSubmitting ? 'Salvando...' : 'Salvar'}
            </Button>
            <Button
              variant={'secondary'}
              type={'button'}
              disabled={isSubmitting}
              onClick={() => {
                reset();
                onClose();
              }}
            >
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
};
