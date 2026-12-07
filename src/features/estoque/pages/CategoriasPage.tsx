import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppToast } from '@/app/context/ToastContext.tsx';
import type { AppError } from '@/app/api/client.tsx';
import { categoriaFormSchema } from '@/features/estoque/categorias/categoria.schemas.tsx';
import {
  criarCategoria,
  getCategorias,
} from '@/features/estoque/categorias/categoria.service.tsx';
import type {
  CategoriaRequestDTO,
  CategoriaResponseDTO,
} from '@/features/estoque/categorias/categoria.types.tsx';
import type { ProdutoCategoriaNavigationState } from '@/features/estoque/adicionar/produto.types.ts';
import { Card, CardHeader, CardTitle } from '@/shared/components/ui/card.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';

export const CategoriasPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationState =
    location.state as ProdutoCategoriaNavigationState | null;
  const notify = useAppToast();
  const [categorias, setCategorias] = useState<CategoriaResponseDTO[]>([]);
  const [categoriaSelecionadaId, setCategoriaSelecionadaId] = useState(
    navigationState?.categoriaId ?? ''
  );
  const [carregando, setCarregando] = useState(true);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<CategoriaRequestDTO>({
    resolver: zodResolver(categoriaFormSchema),
    mode: 'onChange',
    defaultValues: { nome: '', ativo: true },
  });

  useEffect(() => {
    let mounted = true;

    async function carregarCategorias() {
      try {
        setCarregando(true);
        const dados = await getCategorias();
        if (!mounted) return;
        setCategorias(dados.sort((a, b) => a.nome.localeCompare(b.nome)));
      } catch (error) {
        if (!mounted) return;
        const appError = error as AppError;
        notify({
          intent: appError.intent || 'error',
          title: 'Carregar categorias',
          body: appError.message || 'Falha ao carregar as categorias.',
        });
      } finally {
        if (mounted) setCarregando(false);
      }
    }

    void carregarCategorias();
    return () => {
      mounted = false;
    };
  }, [notify]);

  async function onSubmit(data: CategoriaRequestDTO) {
    try {
      const criada = await criarCategoria(data);
      setCategorias((atuais) =>
        [
          ...atuais.filter((categoria) => categoria.id !== criada.id),
          criada,
        ].sort((a, b) => a.nome.localeCompare(b.nome))
      );
      setCategoriaSelecionadaId(criada.id);
      reset({ nome: '', ativo: true });
      notify({
        intent: 'success',
        title: 'Adicionar categoria',
        body: 'Categoria adicionada e selecionada com sucesso.',
        subtitle: `Nome: ${criada.nome}.`,
      });
    } catch (error) {
      const appError = error as AppError;
      notify({
        intent: appError.intent || 'error',
        title: 'Adicionar categoria',
        body: appError.message || 'Falha ao processar a requisição.',
      });
      console.error(error);
    }
  }

  function voltarParaProduto(categoria?: CategoriaResponseDTO) {
    navigate('/produtos/adicionar', {
      state: {
        productData: navigationState?.productData,
        categoriaId: categoria?.id ?? navigationState?.categoriaId,
        categoriaNome: categoria?.nome ?? navigationState?.categoriaNome,
      } satisfies ProdutoCategoriaNavigationState,
    });
  }

  const categoriaSelecionada = categorias.find(
    (categoria) => categoria.id === categoriaSelecionadaId
  );

  return (
    <div className={'flex flex-col gap-4'}>
      <Card className={'p-4'}>
        <CardHeader className={'p-0'}>
          <CardTitle>Selecione ou crie uma categoria</CardTitle>
        </CardHeader>
        <p className={'mt-2 text-sm text-muted-foreground'}>
          Escolha uma categoria existente ou cadastre uma nova. A categoria será
          vinculada ao produto quando você retornar ao formulário.
        </p>

        <div className={'mt-4 flex flex-wrap gap-2'}>
          <Button
            type={'button'}
            variant={'secondary'}
            onClick={() => {
              setCarregando(true);
              void getCategorias()
                .then((dados) =>
                  setCategorias(
                    dados.sort((a, b) => a.nome.localeCompare(b.nome))
                  )
                )
                .catch((error: unknown) => {
                  const appError = error as AppError;
                  notify({
                    intent: appError.intent || 'error',
                    title: 'Carregar categorias',
                    body:
                      appError.message || 'Falha ao carregar as categorias.',
                  });
                })
                .finally(() => setCarregando(false));
            }}
            disabled={carregando}
          >
            <RotateCcw />
            Recarregar
          </Button>
        </div>

        <div className={'mt-4 flex flex-col gap-2'}>
          {carregando ? (
            <p role={'status'}>Carregando categorias...</p>
          ) : categorias.length === 0 ? (
            <p>Nenhuma categoria cadastrada. Crie uma para continuar.</p>
          ) : (
            categorias.map((categoria) => (
              <label
                key={categoria.id}
                className={
                  'flex cursor-pointer items-center justify-between gap-3 rounded-md border p-3'
                }
              >
                <span className={'flex items-center gap-3'}>
                  <input
                    type={'radio'}
                    name={'categoria-selecionada'}
                    value={categoria.id}
                    checked={categoriaSelecionadaId === categoria.id}
                    onChange={() => setCategoriaSelecionadaId(categoria.id)}
                    className={'accent-primary'}
                  />
                  <span className={'font-medium'}>{categoria.nome}</span>
                </span>
                <span className={'text-sm text-muted-foreground'}>
                  {categoria.ativo ? 'Ativa' : 'Inativa'}
                </span>
              </label>
            ))
          )}
        </div>

        <div className={'mt-4 flex justify-between gap-2'}>
          <Button
            type={'button'}
            variant={'secondary'}
            onClick={() => voltarParaProduto()}
          >
            <ArrowLeft />
            Voltar ao produto
          </Button>
          <Button
            type={'button'}
            onClick={() => voltarParaProduto(categoriaSelecionada)}
            disabled={carregando || !categoriaSelecionada}
          >
            Usar categoria
            <ArrowRight />
          </Button>
        </div>
      </Card>

      <Card className={'p-4'}>
        <CardHeader
          className={'flex flex-row items-center justify-between p-0'}
        >
          <CardTitle>Criar categoria</CardTitle>
          <Controller
            name={'ativo'}
            control={control}
            render={({ field }) => (
              <div className={'flex col gap-4'}>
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
        </CardHeader>
        <p className={'mt-2 text-sm text-muted-foreground'}>
          Após criar, a nova categoria ficará selecionada automaticamente.
        </p>
        <form
          className={'mt-4 flex flex-col gap-4'}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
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
                  onChange={(event) =>
                    field.onChange(event.target.value.toUpperCase())
                  }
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
          <div className={'flex justify-end'}>
            <Button type={'submit'} disabled={isSubmitting}>
              {isSubmitting ? 'Salvando...' : 'Criar e selecionar categoria'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
