import { useParams } from 'react-router-dom';
import { StockFeaturePlaceholder } from '@/features/estoque/components/StockFeaturePlaceholder.tsx';
import { ProdutoBreadcrumb } from '@/features/estoque/components/ProdutoBreadcrumb.tsx';

export const HistoricoProduto = () => {
  const { produtoId } = useParams();

  return (
    <div className={'grid gap-4'}>
      <ProdutoBreadcrumb produtoId={produtoId} secao={'historico'} />
      <StockFeaturePlaceholder
        title={'Histórico do produto em preparação'}
        description={
          'A consulta do histórico depende de um serviço e de um contrato de API ainda não disponíveis no cliente.'
        }
        produtoId={produtoId}
      />
    </div>
  );
};
