// react-hook-form.
import { type Control, Controller, type Path } from 'react-hook-form';

// Custom components.
import type { ProdutoFormInput } from '@/features/estoque/adicionar/produto.types.ts';
import { InfoLabel } from '@/features/estoque/adicionar/InfoLabel.tsx';

// shadcn/ui.
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select.tsx';

import { listarProdutoFiscal } from '@/features/estoque/produto.service.tsx';
import type { ProdutoFiscalDTO } from '@/features/estoque/produto.types.tsx';

import { type ReactElement, useEffect, useState } from 'react';

export interface AdicionarProdutoFiscalSelectProps {
  endPointPath: string;
  label: string;
  infoLabelText: string;
  infoLabelAddon?: ReactElement;
  nome: Path<ProdutoFormInput>;
  control: Control<ProdutoFormInput>;
  disabled: boolean;
}

export const AdicionarProdutoFiscalSelect = ({
  endPointPath,
  label,
  infoLabelText,
  infoLabelAddon,
  nome,
  control,
  disabled,
}: AdicionarProdutoFiscalSelectProps) => {
  // const styles = sharedStyles();
  const [fiscal, setFiscal] = useState<ProdutoFiscalDTO[]>([]);
  const [carregandoFiscal, setCarregandoFiscal] = useState(true);

  useEffect(() => {
    async function carregarFiscal() {
      try {
        const fiscalData = await listarProdutoFiscal(endPointPath);
        if (!fiscalData) return;
        setFiscal(fiscalData);
      } catch (error) {
        console.error(
          `Erro ao carregar dados fiscais de ${endPointPath}:`,
          error
        );
      } finally {
        setCarregandoFiscal(false);
      }
    }
    void carregarFiscal();
  }, [endPointPath]);

  const fiscalAgrupado = (fiscal || []).reduce<
    Record<string, ProdutoFiscalDTO[]>
  >((acc, atual) => {
    if (!acc[atual.grupo]) {
      acc[atual.grupo] = [];
    }
    acc[atual.grupo].push(atual);

    return acc;
  }, {});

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
        render={({ field, fieldState }) => (
          <Select
            disabled={carregandoFiscal || disabled}
            value={(field.value as string) ?? ''}
            onValueChange={field.onChange}
          >
            <SelectTrigger aria-invalid={Boolean(fieldState.error)}>
              <SelectValue
                placeholder={
                  carregandoFiscal ? 'Carregando...' : `Selecione ${label}`
                }
              />
            </SelectTrigger>
            <SelectContent>
              {fiscal.find((value) => value.grupo)
                ? Object.entries(fiscalAgrupado).map(
                    ([nomeDoGrupo, itensDoGrupo]) => (
                      <SelectGroup key={nomeDoGrupo}>
                        <SelectLabel>{nomeDoGrupo}</SelectLabel>
                        {itensDoGrupo.map((f) => (
                          <SelectItem key={f.codigo} value={f.codigo}>
                            {`${f.codigo} - ${f.descricao}`}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    )
                  )
                : fiscal.map((f) => (
                    <SelectItem key={f.codigo} value={f.codigo}>
                      {`${f.codigo} - ${f.descricao}`}
                    </SelectItem>
                  ))}
            </SelectContent>
          </Select>
        )}
      />
    </div>
  );
};
