import { useParams } from 'react-router-dom';
import { StockFeaturePlaceholder } from '@/features/estoque/components/StockFeaturePlaceholder.tsx';
import { ProdutoBreadcrumb } from '@/features/estoque/components/ProdutoBreadcrumb.tsx';

export const EditarProduto = () => {
  const { produtoId } = useParams();

  return (
    <div className={'grid gap-4'}>
      <ProdutoBreadcrumb produtoId={produtoId} secao={'editar'} />
      <StockFeaturePlaceholder
        title={'Edição de produto em preparação'}
        description={
          'O cliente ainda não possui um fluxo de atualização nem um endpoint de edição conectado.'
        }
        produtoId={produtoId}
      />
    </div>
  );
};
