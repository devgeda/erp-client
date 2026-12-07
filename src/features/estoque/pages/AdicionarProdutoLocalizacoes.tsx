import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAppToast } from '@/app/context/ToastContext.tsx';
import type { AppError } from '@/app/api/client.tsx';
import { listarLocalizacoes } from '@/features/estoque/localizacao/localizacao.service.tsx';
import type { LocalizacaoResponseDTO } from '@/features/estoque/localizacao/localizacao.types.tsx';
import { LocalizacoesAdicionarLocalizacaoDialog } from '@/features/estoque/localizacao/LocalizacaoFormDialog.tsx';
import {
  Card,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';

export const AdicionarProdutoLocalizacoes = () => {
  const { produtoId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const notify = useAppToast();
  const [localizacoes, setLocalizacoes] = useState<LocalizacaoResponseDTO[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    Array.from(new Set(searchParams.getAll('localizacaoId')))
  );
  const [carregando, setCarregando] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function carregarLocalizacoes() {
      try {
        setCarregando(true);
        const dados = await listarLocalizacoes();
        if (!mounted) return;

        const ordenadas = dados.sort((a, b) => a.codigo.localeCompare(b.codigo));
        const idsAtivos = new Set(
          ordenadas.filter((localizacao) => localizacao.ativo).map((localizacao) => localizacao.id)
        );

        setLocalizacoes(ordenadas);
        setSelectedIds((ids) => ids.filter((id) => idsAtivos.has(id)));
      } catch (e) {
        if (!mounted) return;
        const error = e as AppError;
        notify({
          intent: error.intent || 'error',
          title: 'Carregar localizações',
          body: error.message || 'Falha ao carregar as localizações.',
        });
      } finally {
        if (mounted) setCarregando(false);
      }
    }

    void carregarLocalizacoes();
    return () => {
      mounted = false;
    };
  }, [notify]);

  useEffect(() => {
    const params = new URLSearchParams();
    selectedIds.forEach((id) => params.append('localizacaoId', id));
    setSearchParams(params, { replace: true });
  }, [selectedIds, setSearchParams]);

  if (!produtoId) {
    return <Navigate to={'/produtos/adicionar'} replace />;
  }

  function alternarLocalizacao(id: string) {
    setSelectedIds((ids) =>
      ids.includes(id) ? ids.filter((selectedId) => selectedId !== id) : [...ids, id]
    );
  }

  function continuar() {
    const params = new URLSearchParams();
    selectedIds.forEach((id) => params.append('localizacaoId', id));
    navigate(`/produtos/adicionar/${produtoId}/quantidades?${params.toString()}`);
  }

  function adicionarLocalizacaoCriada(localizacao: LocalizacaoResponseDTO) {
    setLocalizacoes((existentes) =>
      [...existentes.filter((item) => item.id !== localizacao.id), localizacao].sort(
        (a, b) => a.codigo.localeCompare(b.codigo)
      )
    );
    if (localizacao.ativo) {
      setSelectedIds((ids) =>
        ids.includes(localizacao.id) ? ids : [...ids, localizacao.id]
      );
    }
  }

  return (
    <div className={'flex flex-col gap-4'}>
      <Card className={'p-4'}>
        <CardHeader>
          <CardTitle>Selecione ou crie as localizações</CardTitle>
        </CardHeader>
        <p className={'mb-4 text-sm text-muted-foreground'}>
          Escolha uma ou mais localizações ativas. Você também pode criar uma nova
          localização nesta etapa.
        </p>
        <div className={'mb-4 flex flex-wrap gap-2'}>
          <Button type={'button'} onClick={() => setIsDialogOpen(true)}>
            <Plus />
            Criar localização
          </Button>
          <Button
            type={'button'}
            variant={'secondary'}
            onClick={() => {
              setCarregando(true);
              void listarLocalizacoes()
                .then((dados) => setLocalizacoes(dados.sort((a, b) => a.codigo.localeCompare(b.codigo))))
                .catch((e: unknown) => {
                  const error = e as AppError;
                  notify({
                    intent: error.intent || 'error',
                    title: 'Carregar localizações',
                    body: error.message || 'Falha ao carregar as localizações.',
                  });
                })
                .finally(() => setCarregando(false));
            }}
            disabled={carregando}
          >
            Recarregar
          </Button>
        </div>

        {carregando ? (
          <p role={'status'}>Carregando localizações...</p>
        ) : localizacoes.length === 0 ? (
          <p>Nenhuma localização cadastrada. Crie uma para continuar.</p>
        ) : (
          <div className={'flex flex-col gap-2'}>
            {localizacoes.map((localizacao) => (
              <label
                key={localizacao.id}
                className={'flex items-center gap-3 rounded-md border p-3'}
              >
                <input
                  type={'checkbox'}
                  checked={selectedIds.includes(localizacao.id)}
                  disabled={!localizacao.ativo}
                  onChange={() => alternarLocalizacao(localizacao.id)}
                />
                <span className={'font-medium'}>{localizacao.codigo}</span>
                <span className={'text-sm text-muted-foreground'}>
                  {localizacao.ativo ? 'Ativa' : 'Inativa'}
                </span>
              </label>
            ))}
          </div>
        )}

        <p className={'mt-4 text-sm'}>
          Localizações selecionadas: {selectedIds.length}
        </p>
        <div className={'mt-4 flex justify-between gap-2'}>
          <Button
            type={'button'}
            variant={'secondary'}
            onClick={() => navigate('/produtos/pesquisar')}
          >
            <ArrowLeft />
            Cancelar
          </Button>
          <Button
            type={'button'}
            onClick={continuar}
            disabled={carregando || selectedIds.length === 0}
          >
            Continuar para quantidades
            <ArrowRight />
          </Button>
        </div>
      </Card>

      <LocalizacoesAdicionarLocalizacaoDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onCreated={adicionarLocalizacaoCriada}
      />
    </div>
  );
};