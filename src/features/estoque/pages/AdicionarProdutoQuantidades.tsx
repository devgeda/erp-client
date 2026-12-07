import { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useAppToast } from '@/app/context/ToastContext.tsx';
import type { AppError } from '@/app/api/client.tsx';
import { estoqueLoteFormSchema } from '@/features/estoque/localizacao/estoque.schemas.tsx';
import type { LocalizacaoResponseDTO } from '@/features/estoque/localizacao/localizacao.types.tsx';
import type { EstoqueResponseDTO } from '@/features/estoque/pesquisa/estoque.types.tsx';
import {
  listarLocalizacoes,
} from '@/features/estoque/localizacao/localizacao.service.tsx';
import {
  criarEstoque,
  getEstoques,
} from '@/features/estoque/pesquisa/estoque.service.tsx';
import {
  Card,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { ArrowLeft } from 'lucide-react';
import { z } from 'zod';

type EstoqueLoteFormInput = z.input<typeof estoqueLoteFormSchema>;

export const AdicionarProdutoQuantidades = () => {
  const { produtoId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const notify = useAppToast();
  const localizacaoIds = useMemo(
    () => Array.from(new Set(searchParams.getAll('localizacaoId'))),
    [searchParams]
  );
  const [localizacoes, setLocalizacoes] = useState<LocalizacaoResponseDTO[]>([]);
  const [estoquesExistentes, setEstoquesExistentes] = useState<EstoqueResponseDTO[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(false);

  const form = useForm<EstoqueLoteFormInput>({
    resolver: zodResolver(estoqueLoteFormSchema),
    mode: 'onChange',
    defaultValues: { estoques: [] },
  });
  const {
    control,
    handleSubmit,
    register,
    reset,
    formState: { isSubmitting },
  } = form;
  const { fields } = useFieldArray({ control, name: 'estoques' });

  useEffect(() => {
    let mounted = true;

    async function carregarDados() {
      if (!produtoId || localizacaoIds.length === 0) {
        setLocalizacoes([]);
        setEstoquesExistentes([]);
        reset({ estoques: [] });
        setCarregando(false);
        return;
      }

      try {
        setCarregando(true);
        setErroCarregamento(false);
        const [todasLocalizacoes, todosEstoques] = await Promise.all([
          listarLocalizacoes(),
          getEstoques(),
        ]);
        if (!mounted) return;

        const selecionadas = localizacaoIds
          .map((id) => todasLocalizacoes.find((localizacao) => localizacao.id === id))
          .filter(
            (localizacao): localizacao is LocalizacaoResponseDTO =>
              localizacao !== undefined && localizacao.ativo
          );
        const estoquesDoProduto = todosEstoques.filter(
          (estoque) =>
            estoque.produtoId === produtoId &&
            localizacaoIds.includes(estoque.localizacaoId)
        );
        const estoquePorLocalizacao = new Map(
          estoquesDoProduto.map((estoque) => [estoque.localizacaoId, estoque])
        );

        setLocalizacoes(selecionadas);
        setEstoquesExistentes(estoquesDoProduto);
        reset({
          estoques: selecionadas.map((localizacao) => {
            const existente = estoquePorLocalizacao.get(localizacao.id);
            return {
              localizacaoId: localizacao.id,
              quantidade: existente?.quantidade ?? 0,
              ativo: existente?.ativo ?? true,
            };
          }),
        });
      } catch (e) {
        if (!mounted) return;
        const error = e as AppError;
        setErroCarregamento(true);
        notify({
          intent: error.intent || 'error',
          title: 'Carregar estoques',
          body: error.message || 'Falha ao carregar os dados do estoque.',
        });
      } finally {
        if (mounted) setCarregando(false);
      }
    }

    void carregarDados();
    return () => {
      mounted = false;
    };
  }, [produtoId, localizacaoIds, notify, reset]);

  if (!produtoId) {
    return <Navigate to={'/produtos/adicionar'} replace />;
  }

  const jaCadastradas = new Set(
    estoquesExistentes.map((estoque) => estoque.localizacaoId)
  );
  const todasQuantidadesCadastradas =
    localizacoes.length > 0 &&
    localizacoes.every((localizacao) => jaCadastradas.has(localizacao.id));

  async function salvarQuantidades(data: EstoqueLoteFormInput) {
    const idProduto = produtoId;
    if (!idProduto) return;

    const pendentes = data.estoques.filter(
      (estoque) => !jaCadastradas.has(estoque.localizacaoId)
    );
    if (pendentes.length === 0) return;

    const resultados = await Promise.allSettled(
      pendentes.map((estoque) => criarEstoque({ produtoId: idProduto, ...estoque }))
    );
    const criados = resultados.flatMap((resultado) =>
      resultado.status === 'fulfilled' ? [resultado.value] : []
    );
    const falhas = resultados.filter(
      (resultado): resultado is PromiseRejectedResult =>
        resultado.status === 'rejected'
    );

    setEstoquesExistentes((atuais) => {
      const idsExistentes = new Set(atuais.map((estoque) => estoque.localizacaoId));
      return [...atuais, ...criados.filter((estoque) => !idsExistentes.has(estoque.localizacaoId))];
    });

    if (falhas.length > 0) {
      try {
        const atualizados = await getEstoques();
        setEstoquesExistentes(
          atualizados.filter(
            (estoque) =>
              estoque.produtoId === idProduto &&
              localizacaoIds.includes(estoque.localizacaoId)
          )
        );
      } catch (error) {
        console.error('Falha ao confirmar os estoques criados:', error);
      }

      const error = falhas[0]?.reason as AppError | undefined;
      notify({
        intent: 'error',
        title: 'Adicionar quantidades',
        body: `${criados.length} estoque(s) criado(s); ${falhas.length} falharam. ${error?.message || 'Você pode tentar novamente as localizações pendentes.'}`,
      });
      return;
    }

    notify({
      intent: 'success',
      title: 'Adicionar quantidades',
      body: `${criados.length} estoque(s) adicionado(s) com sucesso.`,
    });
  }

  function voltarParaLocalizacoes() {
    const params = new URLSearchParams();
    localizacaoIds.forEach((id) => params.append('localizacaoId', id));
    navigate(`/produtos/adicionar/${produtoId}/localizacoes?${params.toString()}`);
  }

  return (
    <Card className={'p-4'}>
      <CardHeader>
        <CardTitle>Defina as quantidades por localização</CardTitle>
      </CardHeader>
      <p className={'mb-4 text-sm text-muted-foreground'}>
        Informe a quantidade inicial para cada localização selecionada. Se uma
        localização já tiver estoque para este produto, ela será mantida sem criar
        um registro duplicado.
      </p>

      {carregando ? (
        <p role={'status'}>Carregando localizações e estoques...</p>
      ) : erroCarregamento ? (
        <p role={'alert'}>Não foi possível carregar os dados. Atualize a página para tentar novamente.</p>
      ) : localizacoes.length === 0 ? (
        <p role={'alert'}>
          Nenhuma localização válida foi selecionada. Volte e selecione ao menos
          uma localização ativa.
        </p>
      ) : (
        <form onSubmit={handleSubmit(salvarQuantidades)} noValidate>
          <div className={'flex flex-col gap-3'}>
            {fields.map((field, index) => {
              const estoqueExistente = estoquesExistentes.find(
                (estoque) => estoque.localizacaoId === field.localizacaoId
              );

              return (
                <div
                  key={field.id}
                  className={'grid gap-3 rounded-md border p-3 md:grid-cols-[1fr_1fr_auto] md:items-center'}
                >
                  <input
                    type={'hidden'}
                    {...register(`estoques.${index}.localizacaoId`)}
                  />
                  <div>
                    <p className={'font-medium'}>
                      {localizacoes.find((localizacao) => localizacao.id === field.localizacaoId)?.codigo ??
                        'Localização indisponível'}
                    </p>
                    {estoqueExistente && (
                      <p className={'text-sm text-muted-foreground'}>
                        Estoque existente: {estoqueExistente.quantidade} unidade(s)
                      </p>
                    )}
                  </div>
                  {estoqueExistente ? (
                    <p className={'text-sm'}>
                      Quantidade já cadastrada: {estoqueExistente.quantidade}
                    </p>
                  ) : (
                    <Controller
                      name={`estoques.${index}.quantidade`}
                      control={control}
                      render={({ field: quantidadeField, fieldState }) => (
                        <div>
                          <label
                            htmlFor={`quantidade-${field.id}`}
                            className={'mb-1 block text-sm'}
                          >
                            Quantidade
                          </label>
                          <Input
                            id={`quantidade-${field.id}`}
                            type={'number'}
                            min={0}
                            max={999}
                            step={1}
                            value={quantidadeField.value ?? ''}
                            onChange={(event) =>
                              quantidadeField.onChange(
                                event.target.value === ''
                                  ? undefined
                                  : event.target.valueAsNumber
                              )
                            }
                            aria-invalid={Boolean(fieldState.error)}
                          />
                          {fieldState.error?.message && (
                            <p role={'alert'} className={'mt-1 text-sm text-destructive'}>
                              {fieldState.error.message}
                            </p>
                          )}
                        </div>
                      )}
                    />
                  )}
                  {!estoqueExistente && (
                    <Controller
                      name={`estoques.${index}.ativo`}
                      control={control}
                      render={({ field: ativoField }) => (
                        <label className={'flex items-center gap-2 text-sm'}>
                          <input
                            type={'checkbox'}
                            checked={ativoField.value}
                            onChange={(event) => ativoField.onChange(event.target.checked)}
                          />
                          Ativo
                        </label>
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className={'mt-4 flex justify-between gap-2'}>
            <Button
              type={'button'}
              variant={'secondary'}
              onClick={voltarParaLocalizacoes}
            >
              <ArrowLeft />
              Voltar para localizações
            </Button>
            {todasQuantidadesCadastradas ? (
              <Button
                type={'button'}
                onClick={() => navigate('/produtos/pesquisar')}
              >
                Finalizar cadastro
              </Button>
            ) : (
              <Button type={'submit'} disabled={isSubmitting}>
                {isSubmitting ? 'Salvando...' : 'Adicionar quantidades'}
              </Button>
            )}
          </div>
        </form>
      )}
    </Card>
  );
};