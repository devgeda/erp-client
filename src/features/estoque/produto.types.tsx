export interface ProdutoRequestDTO {
  nome: string;
  codigo: string;
  codigoAdicional?: string;
  valor: string;
  valorPromocional: string;
  categoriaId: string;
  ativo: boolean;
  ncm: string;
  cest: string;
  origemDoProduto?: string;
  cfopInterno?: string;
  cfopInterestadual?: string;
  cstIcms?: string;
  csosn?: string;
  cstPis?: string;
  cstCofins?: string;
  aliquotaIcms?: string;
  aliquotaPis?: string;
  aliquotaCofins?: string;
  aliquotaIpi?: string;
  aliquotaFcp?: string;
  ivaSt?: string;
}

export interface ProdutoResponseDTO {
  id: string;
  nome: string;
  codigo: string;
  codigoAdicional?: string;
  valor: string;
  valorPromocional: string;
  categoriaId: string;
  ativo: boolean;
  ncm: string;
  cest: string;
  origemDoProduto: string;
  cfopInterno: string;
  cfopInterestadual: string;
  cstIcms: string;
  csosn: string;
  cstPis: string;
  cstCofins: string;
  aliquotaIcms: string;
  aliquotaPis: string;
  aliquotaCofins: string;
  aliquotaIpi: string;
  aliquotaFcp: string;
  ivaSt: string;
}

export interface ProdutoRecenteResponseDTO {
  id: string;
  nome: string;
  codigo: string;
  codigoAdicional?: string;
  ativo: boolean;
  dataCriacao: string;
}

export type ProdutoBaseDTO = {
  id: string;
  nome: string;
  codigo: string;
  codigoAdicional: string;
  valor: string;
  valorPromocional: string;
  categoriaId: string;
  localizacao: string[];
  ativo: string;
};

export interface ProdutoFiscalDTO {
  codigo: string;
  descricao: string;
  grupo: string;
}
