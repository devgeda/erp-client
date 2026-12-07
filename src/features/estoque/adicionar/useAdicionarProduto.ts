import { useAppToast } from '@/app/context/ToastContext.tsx';
import { produtoFormSchema } from '@/features/estoque/produto.schemas.tsx';
import { zodResolver } from '@hookform/resolvers/zod';
import type {
  ProdutoFormInput,
  ProdutoFormOutput,
} from '@/features/estoque/adicionar/produto.types.ts';
import { useForm } from 'react-hook-form';
import type { AppError } from '@/app/api/client.tsx';
import { criarProduto } from '@/features/estoque/produto.service.tsx';
import { parseCurrencyToNumber } from '@/shared/utils/formatters.tsx';
import type { ProdutoRequestDTO } from '@/features/estoque/produto.types.tsx';

/**
 * Hook customizado para a lógica do componente de criação de produtos.
 *
 * -> Gerencia o estado do componente.
 *
 * -> Valida o formulário do produto.
 *
 * -> Validação do formulário de criação.
 *
 * -> Gerencia o evento de envio para o backend.
 */
export const useAdicionarProduto = () => {
  /** Implementa o hook useAppToast para gerenciar as notificações via Toast. */
  const notify = useAppToast();

  /** Condiguração do formulário. */
  const form = useForm<ProdutoFormInput>({
    mode: 'onChange',
    resolver: zodResolver(produtoFormSchema),
    defaultValues: { categoriaId: '' },
  });

  /**
   * Salva o produto no backend.
   *
   * Corrige os dados usando um payload antes de enviar ao backend.
   * */
  async function salvarProduto(data: ProdutoFormOutput): Promise<string | null> {
    const payloadParaBackend: ProdutoRequestDTO = {
      ...data,

      codigoAdicional: data.codigoAdicional ?? '',
      valor: data.valor ? parseCurrencyToNumber(data.valor).toFixed(2) : '',
      valorPromocional: data.valorPromocional
        ? parseCurrencyToNumber(data.valorPromocional).toFixed(2)
        : '',
      ncm: data.ncm ? data.ncm.replaceAll('.', '') : '00000000',
      cest: data.cest ? data.cest.replaceAll('.', '') : '0000000',
      origemDoProduto: data.origemDoProduto ? data.origemDoProduto : '0',
      cfopInterno: data.cfopInterno ? data.cfopInterno : '5101',
      cfopInterestadual: data.cfopInterestadual
        ? data.cfopInterestadual
        : '6101',
      cstIcms: data.cstIcms ? data.cstIcms : '00',
      csosn: data.csosn ? data.csosn : '101',
      cstPis: data.cstPis ? data.cstPis : '01',
      cstCofins: data.cstCofins ? data.cstCofins : '01',
    };

    try {
      const produtoSalvo = await criarProduto(payloadParaBackend);

      notify({
        intent: 'success',
        title: 'Adicionar produto',
        body: 'Produto adicionado com sucesso.',
        subtitle: `Código: ${data.codigo}, Descrição: ${data.nome}.`,
      });
      return produtoSalvo.id;
    } catch (e) {
      const error = e as AppError;

      notify({
        intent: error.intent || 'error',
        title: 'Adicionar produto',
        body: error.message || 'Falha ao processar a requisição.',
      });
      console.error(error);
      return null;
    }
  }

  return {
    form,
    salvarProduto,
  };
};
