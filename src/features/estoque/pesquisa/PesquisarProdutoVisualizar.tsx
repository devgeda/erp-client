import type { ReactNode } from 'react';
import type { ProdutoResponseDTO } from '@/features/estoque/produto.types.tsx';
import {
  formatCurrencyBRL,
  formatPercent,
} from '@/shared/utils/formatters.tsx';
import type { EstoqueResponseDTO } from '@/features/estoque/pesquisa/estoque.types.tsx';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card.tsx';
import { Badge } from '@/shared/components/ui/badge.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table.tsx';

type PesquisarProdutoVisualizarProps = {
  produto: ProdutoResponseDTO;
  estoques: (EstoqueResponseDTO & { localizacaoCodigo: string })[];
  categoria: string;
};

const DetailField = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className={'grid min-w-0 gap-1'}>
    <dt className={'text-xs font-medium uppercase text-muted-foreground'}>
      {label}
    </dt>
    <dd className={'break-words'}>{children || '—'}</dd>
  </div>
);

export const PesquisarProdutoVisualizar = ({
  produto,
  estoques,
  categoria,
}: PesquisarProdutoVisualizarProps) => {
  return (
    <div className={'flex flex-col gap-4'}>
      <Card className={'p-4'}>
        <CardHeader className={'flex flex-row items-center justify-between p-0'}>
          <CardTitle>Informações gerais</CardTitle>
          <Badge variant={produto.ativo ? 'secondary' : 'outline'}>
            {produto.ativo ? 'Ativo' : 'Inativo'}
          </Badge>
        </CardHeader>
        <CardContent className={'p-0'}>
          <dl className={'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'}>
            <DetailField label={'Produto'}>{produto.nome}</DetailField>
            <DetailField label={'Código'}>{produto.codigo}</DetailField>
            <DetailField label={'Código adicional'}>
              {produto.codigoAdicional}
            </DetailField>
            <DetailField label={'Categoria'}>{categoria}</DetailField>
          </dl>
        </CardContent>
      </Card>

      <Card className={'p-4'}>
        <CardHeader className={'p-0'}>
          <CardTitle>Estoque por localização</CardTitle>
        </CardHeader>
        <CardContent className={'p-0'}>
          <div className={'overflow-hidden rounded-md border'}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope={'col'}>Localização</TableHead>
                  <TableHead scope={'col'}>Quantidade</TableHead>
                  <TableHead scope={'col'}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {estoques.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className={'h-20 text-center text-muted-foreground'}
                    >
                      Nenhum estoque cadastrado para este produto.
                    </TableCell>
                  </TableRow>
                ) : (
                  estoques.map((estoque) => (
                    <TableRow key={estoque.id}>
                      <TableCell>{estoque.localizacaoCodigo}</TableCell>
                      <TableCell>{estoque.quantidade}</TableCell>
                      <TableCell>{estoque.ativo ? 'Ativo' : 'Inativo'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className={'p-4'}>
        <CardHeader className={'p-0'}>
          <CardTitle>Precificação</CardTitle>
        </CardHeader>
        <CardContent className={'p-0'}>
          <dl className={'grid grid-cols-1 gap-4 sm:grid-cols-2'}>
            <DetailField label={'Valor'}>
              {formatCurrencyBRL(produto.valor)}
            </DetailField>
            <DetailField label={'Valor promocional'}>
              {formatCurrencyBRL(produto.valorPromocional)}
            </DetailField>
          </dl>
        </CardContent>
      </Card>

      <Card className={'p-4'}>
        <CardHeader className={'p-0'}>
          <CardTitle>Informações fiscais</CardTitle>
        </CardHeader>
        <CardContent className={'grid gap-6 p-0'}>
          <dl className={'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'}>
            <DetailField label={'Origem do produto'}>
              {produto.origemDoProduto}
            </DetailField>
            <DetailField label={'NCM'}>{produto.ncm}</DetailField>
            <DetailField label={'CEST'}>{produto.cest}</DetailField>
            <DetailField label={'CFOP interno'}>{produto.cfopInterno}</DetailField>
            <DetailField label={'CFOP interestadual'}>
              {produto.cfopInterestadual}
            </DetailField>
            <DetailField label={'CST ICMS'}>{produto.cstIcms}</DetailField>
            <DetailField label={'CSOSN'}>{produto.csosn}</DetailField>
            <DetailField label={'CST PIS'}>{produto.cstPis}</DetailField>
            <DetailField label={'CST COFINS'}>{produto.cstCofins}</DetailField>
          </dl>
          <div className={'grid gap-2'}>
            <h3 className={'text-sm font-medium'}>Alíquotas</h3>
            <dl className={'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'}>
              <DetailField label={'ICMS'}>
                {`${formatPercent(produto.aliquotaIcms)}%`}
              </DetailField>
              <DetailField label={'PIS'}>
                {`${formatPercent(produto.aliquotaPis)}%`}
              </DetailField>
              <DetailField label={'COFINS'}>
                {`${formatPercent(produto.aliquotaCofins)}%`}
              </DetailField>
              <DetailField label={'IPI'}>
                {`${formatPercent(produto.aliquotaIpi)}%`}
              </DetailField>
              <DetailField label={'FCP'}>
                {`${formatPercent(produto.aliquotaFcp)}%`}
              </DetailField>
              <DetailField label={'IVA-ST'}>
                {`${formatPercent(produto.ivaSt)}%`}
              </DetailField>
            </dl>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
