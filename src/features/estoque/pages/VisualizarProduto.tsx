import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import type { AppError } from '@/app/api/client.tsx';
import { getCategorias } from '@/features/estoque/categorias/categoria.service.tsx';
import { obterLocalizacaoPorId } from '@/features/estoque/localizacao/localizacao.service.tsx';
import { getEstoques } from '@/features/estoque/pesquisa/estoque.service.tsx';
import { PesquisarProdutoVisualizar } from '@/features/estoque/pesquisa/PesquisarProdutoVisualizar.tsx';
import { ProdutoBreadcrumb } from '@/features/estoque/components/ProdutoBreadcrumb.tsx';
import {
  obterProdutoById,
} from '@/features/estoque/produto.service.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { Card, CardContent } from '@/shared/components/ui/card.tsx';
import { Skeleton } from '@/shared/components/ui/skeleton.tsx';

export const VisualizarProduto = () => {
  const { produtoId } = useParams();
  const navigate = useNavigate();

  const produtoQuery = useQuery({
    queryKey: ['produto', produtoId],
    queryFn: () => obterProdutoById(produtoId!),
    enabled: Boolean(produtoId),
  });
  const categoriasQuery = useQuery({
    queryKey: ['categorias'],
    queryFn: getCategorias,
  });
  const estoquesQuery = useQuery({
    queryKey: ['estoques', 'produto', produtoId],
    queryFn: async () => {
      const estoques = await getEstoques();
      const estoquesProduto = estoques.filter(
        (estoque) => estoque.produtoId === produtoId
      );

      return Promise.all(
        estoquesProduto.map(async (estoque) => {
          const localizacao = await obterLocalizacaoPorId(estoque.localizacaoId);
          return { ...estoque, localizacaoCodigo: localizacao.codigo };
        })
      );
    },
    enabled: Boolean(produtoId),
  });

  const carregando =
    produtoQuery.isPending || categoriasQuery.isPending || estoquesQuery.isPending;
  const erro = produtoQuery.error ?? categoriasQuery.error ?? estoquesQuery.error;

  if (carregando) {
    return (
      <div className={'grid gap-4'}>
        <ProdutoBreadcrumb produtoId={produtoId} secao={'visualizar'} />
        <div role={'status'} aria-label={'Carregando produto'} className={'grid gap-4'}>
          <Skeleton className={'h-36 w-full'} />
          <Skeleton className={'h-48 w-full'} />
          <Skeleton className={'h-36 w-full'} />
        </div>
      </div>
    );
  }

  if (erro || !produtoQuery.data) {
    const mensagem = (erro as Partial<AppError> | null)?.message;
    return (
      <div className={'grid gap-4'}>
        <ProdutoBreadcrumb produtoId={produtoId} secao={'visualizar'} />
        <Card className={'p-4'}>
          <CardContent className={'grid justify-items-start gap-3 p-0'}>
            <p role={'alert'} className={'text-sm text-destructive'}>
              {mensagem ?? 'Não foi possível carregar os dados deste produto.'}
            </p>
            <Button type={'button'} onClick={() => navigate('/produtos/pesquisar')}>
              Voltar à pesquisa
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const categoria = categoriasQuery.data?.find(
    (item) => item.id === produtoQuery.data.categoriaId
  )?.nome;

  return (
    <div className={'grid gap-4'}>
      <ProdutoBreadcrumb
        produtoId={produtoId}
        produtoNome={produtoQuery.data.nome}
        secao={'visualizar'}
      />
      <PesquisarProdutoVisualizar
        produto={produtoQuery.data}
        estoques={estoquesQuery.data ?? []}
        categoria={categoria ?? 'Sem categoria'}
      />
    </div>
  );
};
