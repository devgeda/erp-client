import { Link } from 'react-router-dom';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/components/ui/breadcrumb.tsx';

type ProdutoBreadcrumbProps = {
  produtoId?: string;
  produtoNome?: string;
  secao: 'visualizar' | 'editar' | 'historico';
};

const nomesSecao = {
  editar: 'Editar produto',
  historico: 'Histórico',
  visualizar: 'Visualizar produto',
} as const;

export const ProdutoBreadcrumb = ({
  produtoId,
  produtoNome,
  secao,
}: ProdutoBreadcrumbProps) => {
  const visualizandoProduto = secao === 'visualizar';

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to={'/produtos/pesquisar'}>Produtos</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        {visualizandoProduto ? (
          <BreadcrumbItem>
            <BreadcrumbPage>
              {produtoNome || nomesSecao.visualizar}
            </BreadcrumbPage>
          </BreadcrumbItem>
        ) : (
          <>
            {produtoId && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to={`/produtos/${produtoId}`}>
                      {produtoNome || 'Produto'}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage>{nomesSecao[secao]}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
};