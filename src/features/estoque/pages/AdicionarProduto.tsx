// react-hook-form.
import { Controller } from 'react-hook-form';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// Formatters.
import {
  formatFiscalField,
  formatInputCurrencyBRL,
} from '@/shared/utils/formatters.tsx';

// Constants.
import { FISCAL_INFO } from '@/shared/constants/fiscalInfo.ts';

// Custom hooks.
import { useAdicionarProduto } from '@/features/estoque/adicionar/useAdicionarProduto.ts';
import type { ProdutoCategoriaNavigationState } from '@/features/estoque/adicionar/produto.types.ts';

// Custom components.
import { AdicionarProdutoFiscalSelect } from '@/features/estoque/adicionar/AdicionarProdutoFiscalSelect.tsx';
import { AdicionarProdutoAliquotaField } from '@/features/estoque/adicionar/AdicionarProdutoAliquotaField.tsx';

// shadcn/ui.
import { Card, CardHeader, CardTitle } from '@/shared/components/ui/card.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { Label } from '@/shared/components/ui/label.tsx';

// Lucide-icons
import { ArrowRight, SaveCheck, Tags, X } from 'lucide-react';

export const AdicionarProduto = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const categoriaNavigation =
    location.state as ProdutoCategoriaNavigationState | null;
  const categoriaNome = categoriaNavigation?.categoriaNome ?? '';

  const {
    form: {
      control,
      getValues,
      reset,
      setValue,
      handleSubmit,
      formState: { errors, isSubmitting },
    },
    salvarProduto,
  } = useAdicionarProduto();

  useEffect(() => {
    if (!categoriaNavigation) return;

    if (categoriaNavigation.productData) {
      reset(categoriaNavigation.productData);
    }
    if (categoriaNavigation.categoriaId) {
      setValue('categoriaId', categoriaNavigation.categoriaId, {
        shouldValidate: true,
      });
    }
  }, [categoriaNavigation, location.key, reset, setValue]);

  const mensagensValidacao = Object.values(errors)
    .map((error) => error?.message)
    .filter((message): message is string => typeof message === 'string');

  const onSubmit = handleSubmit(async (data) => {
    const produtoId = await salvarProduto(data);
    if (produtoId) {
      navigate(`/produtos/adicionar/${produtoId}/localizacoes`);
    }
  });

  return (
    <form
      id={'form-adicionar-produto'}
      onSubmit={onSubmit}
      noValidate
      className={'flex flex-col gap-4'}
    >
      {mensagensValidacao.length > 0 && (
        <div
          role={'alert'}
          className={'rounded-md border border-destructive p-3 text-sm'}
        >
          <p>Revise os campos do produto antes de continuar:</p>
          <ul className={'list-disc pl-5'}>
            {mensagensValidacao.map((message, index) => (
              <li key={`${message}-${index}`}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      <Card className={'p-4'}>
        <CardHeader
          className={'flex flex-row items-center justify-between p-0'}
        >
          <CardTitle>Informações Gerais</CardTitle>
          <div
            className={'flex flex-row items-center justify-between p-0 gap-2'}
          >
            <Label htmlFor={'produto-ativo'}>Produto Ativo</Label>
            <Controller
              name={'ativo'}
              control={control}
              defaultValue={true}
              render={({ field }) => (
                <Switch
                  id={'produto-ativo'}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isSubmitting}
                />
              )}
            />
          </div>
        </CardHeader>

        <div
          className={
            'grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3'
          }
        >
          <Controller
            name={'nome'}
            control={control}
            defaultValue={''}
            render={({ field }) => (
              <div className={'flex flex-col gap-2'}>
                <Label htmlFor={'nome'}>Nome (Descrição):</Label>
                <Input
                  {...field}
                  id={'nome'}
                  value={field.value || ''}
                  onChange={(e) => {
                    field.onChange(e.target.value.toUpperCase());
                  }}
                  required
                />
              </div>
            )}
          />

          <Controller
            name={'codigo'}
            control={control}
            defaultValue={''}
            render={({ field }) => (
              <div className={'flex flex-col gap-2'}>
                <Label htmlFor={'codigo'}>Código:</Label>
                <Input
                  {...field}
                  id={'codigo'}
                  value={field.value || ''}
                  onChange={(e) => {
                    field.onChange(e.target.value.toUpperCase());
                  }}
                  required
                />
              </div>
            )}
          />
          <Controller
            name={'codigoAdicional'}
            control={control}
            defaultValue={''}
            render={({ field }) => (
              <div className={'flex flex-col gap-2'}>
                <Label htmlFor={'codigoAdicional'}>Código adicional:</Label>
                <Input
                  {...field}
                  id={'codigoAdicional'}
                  value={field.value || ''}
                  onChange={(e) => {
                    field.onChange(e.target.value.toUpperCase());
                  }}
                />
              </div>
            )}
          />
        </div>
      </Card>

      <Card className={'p-4'}>
        <CardHeader
          className={'flex flex-row items-center justify-between p-0'}
        >
          <CardTitle>Categoria</CardTitle>
        </CardHeader>

        <Controller
          name={'categoriaId'}
          control={control}
          render={({ field, fieldState }) => (
            <div className={'flex flex-col items-start gap-3'}>
              <p className={'text-sm text-muted-foreground'}>
                {field.value
                  ? categoriaNome || 'Categoria selecionada'
                  : 'Nenhuma categoria selecionada.'}
              </p>
              <Button
                type={'button'}
                variant={'secondary'}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldState.error)}
                onClick={() =>
                  navigate('/categorias', {
                    state: {
                      productData: getValues(),
                      categoriaId: field.value || undefined,
                      categoriaNome: categoriaNome || undefined,
                    } satisfies ProdutoCategoriaNavigationState,
                  })
                }
              >
                <Tags />
                {field.value ? 'Alterar categoria' : 'Selecionar categoria'}
                <ArrowRight />
              </Button>
              {fieldState.error && (
                <p role={'alert'} className={'text-sm text-destructive'}>
                  Selecione uma categoria para continuar.
                </p>
              )}
            </div>
          )}
        />
      </Card>

      {/* PRECIFICAÇÃO */}
      <Card className={'p-4'}>
        <CardHeader className={'p-0'}>
          <CardTitle>Precificação</CardTitle>
        </CardHeader>

        <div className={'grid grid-cols-1 items-start gap-4 sm:grid-cols-2'}>
          <Controller
            name={'valor'}
            control={control}
            defaultValue={''}
            render={({ field }) => (
              <Input
                {...field}
                disabled={isSubmitting}
                placeholder={'R$ 0,00'}
                value={field.value.toString() || ''}
                onChange={(e) => {
                  const formatted = formatInputCurrencyBRL(e.target.value);
                  field.onChange(formatted);
                }}
              />
            )}
          />
          <Controller
            name={'valorPromocional'}
            control={control}
            defaultValue={''}
            render={({ field }) => (
              <Input
                {...field}
                disabled={isSubmitting}
                placeholder={'R$ 0,00'}
                value={field.value.toString() || ''}
                onChange={(e) => {
                  const formatted = formatInputCurrencyBRL(e.target.value);
                  field.onChange(formatted);
                }}
              />
            )}
          />
        </div>
      </Card>

      <Card className={'p-4'}>
        <CardHeader className={'p-0'}>
          <CardTitle>Informações Fiscais</CardTitle>
        </CardHeader>
        <div
          className={
            'grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3'
          }
        >
          <AdicionarProdutoFiscalSelect
            disabled={isSubmitting}
            endPointPath={'/produtos/origem-do-produto'}
            label={'Origem do Produto'}
            infoLabelText={FISCAL_INFO.ORIGEM_DO_PRODUTO}
            infoLabelAddon={
              <a
                href={
                  'https://app1.sefaz.mt.gov.br/Sistema/legislacao/regulamentoicms.nsf/cc90333e16d28a8c0425736e0076800a/c560e4b8bc6af2ea04256f0f006df104?OpenDocument'
                }
                target={'_blank'}
                rel={'noopener noreferrer'}
              >
                Tabela A do ICMS - Fonte: sefaz.mt.gov.br
              </a>
            }
            nome={'origemDoProduto'}
            control={control}
          />
          <Controller
            name={'ncm'}
            control={control}
            defaultValue={''}
            render={({ field }) => (
              <Input
                {...field}
                disabled={isSubmitting}
                placeholder={'0000.00.00'}
                value={field.value || ''}
                onChange={(e) => {
                  const maskValue = formatFiscalField(e.target.value, 'ncm');
                  field.onChange(maskValue);
                }}
              />
            )}
          />
          <Controller
            name={'cest'}
            control={control}
            defaultValue={''}
            render={({ field }) => (
              <Input
                {...field}
                disabled={isSubmitting}
                value={field.value || ''}
                placeholder={'00.000.00'}
                onChange={(e) => {
                  const maskValue = formatFiscalField(e.target.value, 'cest');
                  field.onChange(maskValue);
                }}
              />
            )}
          />
        </div>
        <div
          className={
            'grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3'
          }
        >
          <AdicionarProdutoFiscalSelect
            nome={'cfopInterno'}
            infoLabelText={FISCAL_INFO.CFOP_INTERNO}
            endPointPath={'/produtos/cfop-interno'}
            label={'CFOP Interno'}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoFiscalSelect
            endPointPath={'/produtos/cfop-interestadual'}
            label={'CFOP Interestadual'}
            infoLabelText={FISCAL_INFO.CFOP_INTERESTADUAL}
            nome={'cfopInterestadual'}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoFiscalSelect
            endPointPath={'/produtos/cst-icms'}
            label={'CST ICMS'}
            infoLabelText={FISCAL_INFO.CST_ICMS}
            nome={'cstIcms'}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoFiscalSelect
            endPointPath={'/produtos/csosn'}
            label={'CSOSN'}
            infoLabelText={FISCAL_INFO.CSOSN}
            nome={'csosn'}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoFiscalSelect
            endPointPath={'/produtos/cst-pis'}
            label={'CST Pis'}
            infoLabelText={FISCAL_INFO.CST_PIS}
            nome={'cstPis'}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoFiscalSelect
            endPointPath={'/produtos/cst-cofins'}
            label={'CST Cofins'}
            infoLabelText={FISCAL_INFO.CST_COFINS}
            nome={'cstCofins'}
            control={control}
            disabled={isSubmitting}
          />
        </div>

        <CardHeader className={'p-0'}>
          <CardTitle>Alíquotas</CardTitle>
        </CardHeader>

        <div
          className={
            'grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3'
          }
        >
          <AdicionarProdutoAliquotaField
            nome={'aliquotaIcms'}
            label={'ICMS'}
            infoLabelText={FISCAL_INFO.ICMS}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoAliquotaField
            nome={'aliquotaPis'}
            label={'PIS'}
            infoLabelText={FISCAL_INFO.PIS}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoAliquotaField
            nome={'aliquotaCofins'}
            label={'COFINS'}
            infoLabelText={FISCAL_INFO.COFINS}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoAliquotaField
            nome={'aliquotaIpi'}
            label={'IPI'}
            infoLabelText={FISCAL_INFO.IPI}
            infoLabelAddon={
              <a
                href={
                  'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/documentos-e-arquivos/tipi.pdf'
                }
                target={'_blank'}
                rel={'noopener noreferrer'}
              >
                Tabela TIPI - Fonte: Gov.br
              </a>
            }
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoAliquotaField
            nome={'aliquotaFcp'}
            label={'FCP'}
            infoLabelText={FISCAL_INFO.FCP}
            control={control}
            disabled={isSubmitting}
          />
          <AdicionarProdutoAliquotaField
            nome={'ivaSt'}
            label={'IVA-ST'}
            infoLabelText={FISCAL_INFO.IVA_ST}
            control={control}
            disabled={isSubmitting}
          />
        </div>
      </Card>
      <div className={'flex justify-end gap-3 border-t border-neutral-200 p-4'}>
        <Button
          type={'reset'}
          variant={'secondary'}
          onClick={() => reset()}
          disabled={isSubmitting}
        >
          <X />
          Cancelar
        </Button>
        <Button type={'submit'} variant={'default'} disabled={isSubmitting}>
          <SaveCheck />
          {isSubmitting ? 'Salvando...' : 'Adicionar Produto'}
        </Button>
      </div>
    </form>
  );
};
