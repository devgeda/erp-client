import { useQuery } from '@tanstack/react-query';
import { Clock3, Eye, Pencil, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { AppError } from '@/app/api/client.tsx';
import { getProdutosRecentes } from '@/features/estoque/produto.service.tsx';
import { Badge } from '@/shared/components/ui/badge.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card.tsx';
import { Skeleton } from '@/shared/components/ui/skeleton.tsx';

function formatarData(data: string) {
  const dataCriacao = new Date(data);

  if (Number.isNaN(dataCriacao.getTime())) return 'Data indisponível';

  return dataCriacao.toLocaleString('pt-BR');
}

export const ProdutosRecentesPage = () => {
  const navigate = useNavigate();
  const produtosQuery = useQuery({
    queryKey: ['produtos', 'recentes'],
    queryFn: () => getProdutosRecentes(),
  });

  const mensagemErro = (produtosQuery.error as Partial<AppError> | null)?.message;

  return (
    <div className={'grid gap-4'}>
      <Card className={'p-4'}>
        <CardHeader className={'flex flex-row items-start justify-between gap-4 p-0'}>
          <div className={'grid gap-1'}>
            <CardTitle>Produtos adicionados recentemente</CardTitle>
            <CardDescription>
              Acesse os últimos produtos cadastrados por você sem precisar
              pesquisá-los.
            </CardDescription>
          </div>
          <Button
            type={'button'}
            variant={'outline'}
            onClick={() => void produtosQuery.refetch()}
            disabled={produtosQuery.isFetching}
          >
            <RotateCcw />
            Atualizar
          </Button>
        </CardHeader>
      </Card>

      {produtosQuery.isPending ? (
        <div role={'status'} aria-label={'Carregando produtos recentes'} className={'grid gap-3'}>
          <Skeleton className={'h-28 w-full'} />
          <Skeleton className={'h-28 w-full'} />
          <Skeleton className={'h-28 w-full'} />
        </div>
      ) : produtosQuery.isError ? (
        <Card className={'p-4'}>
          <CardContent className={'grid justify-items-start gap-3 p-0'}>
            <p role={'alert'} className={'text-sm text-destructive'}>
              {mensagemErro ??
                'Não foi possível carregar os produtos recentes. Verifique se o endpoint está disponível.'}
            </p>
            <Button
              type={'button'}
              variant={'outline'}
              onClick={() => void produtosQuery.refetch()}
              disabled={produtosQuery.isFetching}
            >
              <RotateCcw />
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      ) : produtosQuery.data.length === 0 ? (
        <Card className={'p-4'}>
          <CardContent className={'p-0 text-sm text-muted-foreground'}>
            Você ainda não adicionou produtos.
          </CardContent>
        </Card>
      ) : (
        <div className={'grid gap-3'}>
          {produtosQuery.data.map((produto) => (
            <Card key={produto.id} className={'p-4'}>
              <CardHeader className={'flex flex-row items-start justify-between gap-4 p-0'}>
                <div className={'grid gap-1'}>
                  <CardTitle>{produto.nome}</CardTitle>
                  <CardDescription>Código: {produto.codigo}</CardDescription>
                </div>
                <Badge variant={produto.ativo ? 'default' : 'secondary'}>
                  {produto.ativo ? 'Ativo' : 'Inativo'}
                </Badge>
              </CardHeader>
              <CardContent className={'mt-3 flex flex-col gap-3 p-0 sm:flex-row sm:items-center sm:justify-between'}>
                <p className={'flex items-center gap-2 text-sm text-muted-foreground'}>
                  <Clock3 aria-hidden={'true'} className={'size-4'} />
                  Adicionado em {formatarData(produto.dataCriacao)}
                </p>
                <div className={'flex flex-wrap gap-2'}>
                  <Button
                    type={'button'}
                    variant={'outline'}
                    onClick={() => navigate(`/produtos/${produto.id}`)}
                  >
                    <Eye />
                    Visualizar
                  </Button>
                  <Button
                    type={'button'}
                    variant={'secondary'}
                    onClick={() => navigate(`/produtos/${produto.id}/editar`)}
                  >
                    <Pencil />
                    Editar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};