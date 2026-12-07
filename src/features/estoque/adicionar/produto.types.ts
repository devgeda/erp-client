import { z } from 'zod';
import { produtoFormSchema } from '@/features/estoque/produto.schemas.tsx';

export type ProdutoFormInput = z.input<typeof produtoFormSchema>;
export type ProdutoFormOutput = z.output<typeof produtoFormSchema>;

export interface ProdutoCategoriaNavigationState {
  productData?: ProdutoFormInput;
  categoriaId?: string;
  categoriaNome?: string;
}
