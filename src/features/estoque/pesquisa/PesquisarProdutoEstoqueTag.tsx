import { Badge } from '@/shared/components/ui/badge.tsx';

type PesquisarProdutoEstoqueTagProps = {
  label: string;
};

export const PesquisarProdutoEstoqueTag = ({
  label,
}: PesquisarProdutoEstoqueTagProps) => {
  return <Badge variant={'secondary'}>{label}</Badge>;
};
