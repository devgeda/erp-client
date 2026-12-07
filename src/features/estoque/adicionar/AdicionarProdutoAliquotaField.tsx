// Formatters.
// react-hook-forms.
import { type Control, Controller, type Path } from 'react-hook-form';

// shadcn/ui.
import { Input } from '@/shared/components/ui/input.tsx';
import { InfoLabel } from '@/features/estoque/adicionar/InfoLabel.tsx';

// Custom components.
import type { ProdutoFormInput } from '@/features/estoque/adicionar/produto.types.ts';

import type { ReactElement } from 'react';

interface AdicionarProdutoAliquotaFieldProps {
  nome: Path<ProdutoFormInput>;
  label: string;
  infoLabelText: string;
  infoLabelAddon?: ReactElement;
  control: Control<ProdutoFormInput>;
  disabled: boolean;
}

export const AdicionarProdutoAliquotaField = ({
  nome,
  label,
  infoLabelText,
  infoLabelAddon,
  control,
  disabled,
}: AdicionarProdutoAliquotaFieldProps) => {
  return (
    <div className={'flex flex-col gap-1'}>
      <InfoLabel
        label={label}
        description={infoLabelText}
        addon={infoLabelAddon}
      />
      <Controller
        name={nome}
        control={control}
        defaultValue={'0.00' as never}
        render={({ field, fieldState }) => (
          <>
            <Input
              {...field}
              disabled={disabled}
              value={String(field.value ?? '')}
              aria-invalid={Boolean(fieldState.error)}
              required
            />
            {fieldState.error?.message && (
              <p role={'alert'} className={'text-sm text-destructive'}>
                {fieldState.error.message}
              </p>
            )}
          </>
        )}
      />
    </div>
  );
};
