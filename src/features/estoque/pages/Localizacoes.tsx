import { useEffect, useState } from 'react';
import type { LocalizacaoResponseDTO } from '@/features/estoque/localizacao/localizacao.types.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table.tsx';
import { Plus, RefreshCw } from 'lucide-react';
import { LocalizacoesAdicionarLocalizacaoDialog } from '@/features/estoque/localizacao/LocalizacaoFormDialog.tsx';
import { listarLocalizacoes } from '@/features/estoque/localizacao/localizacao.service.tsx';
import type { AppError } from '@/app/api/client.tsx';
import { useAppToast } from '@/app/context/ToastContext.tsx';

export const Localizacoes = () => {
  const [localizacoes, setLocalizacoes] = useState<LocalizacaoResponseDTO[]>(
    []
  );
  const [carregandoLocalizacoes, setCarregandoLocalizacoes] = useState(false);

  const [updateLocalizacoes, setUpdateLocalizacoes] = useState(0);

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const notify = useAppToast();

  useEffect(() => {
    async function carregarLocalizacoes() {
      try {
        setCarregandoLocalizacoes(true);
        const localizacoesData = await listarLocalizacoes();
        setLocalizacoes(localizacoesData);
      } catch (error) {
        setLocalizacoes([]);
        const err = error as Partial<AppError>;
        notify({
          intent: err.intent ?? 'error',
          title: 'Localizações',
          body: err.message ?? 'Falha ao carregar as localizações.',
        });
      } finally {
        setCarregandoLocalizacoes(false);
      }
    }
    void carregarLocalizacoes();
  }, [notify, updateLocalizacoes]);

  return (
    <Card className={'p-4'}>
      <CardHeader
        className={
          'flex flex-col items-start justify-between gap-4 p-0 sm:flex-row sm:items-center'
        }
      >
        <div className={'grid gap-1'}>
          <CardTitle>Localizações cadastradas</CardTitle>
          <CardDescription>
            Consulte e cadastre posições de armazenamento.
          </CardDescription>
        </div>
        <div className={'flex gap-2'}>
          <Button
            type={'button'}
            variant={'outline'}
            aria-label={'Atualizar localizações'}
            disabled={carregandoLocalizacoes}
            onClick={() => setUpdateLocalizacoes((prev) => prev + 1)}
          >
            <RefreshCw aria-hidden={'true'} />
            <span className={'hidden sm:inline'}>Atualizar</span>
          </Button>
          <Button type={'button'} onClick={() => setIsDialogOpen(true)}>
            <Plus aria-hidden={'true'} />
            Adicionar localização
          </Button>
        </div>
      </CardHeader>
      <CardContent className={'p-0'}>
        <div className={'overflow-x-auto rounded-md border'}>
          <Table className={'min-w-[36rem]'}>
            <TableHeader>
              <TableRow>
                <TableHead scope={'col'}>Código</TableHead>
                <TableHead scope={'col'}>Prateleira</TableHead>
                <TableHead scope={'col'}>Fileira</TableHead>
                <TableHead scope={'col'}>Coluna</TableHead>
                <TableHead scope={'col'}>Caixa</TableHead>
                <TableHead scope={'col'}>Ativo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {carregandoLocalizacoes ? (
                <TableRow>
                  <TableCell colSpan={6} className={'h-24 text-center'}>
                    <span role={'status'}>Carregando localizações...</span>
                  </TableCell>
                </TableRow>
              ) : localizacoes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className={'h-24 text-center text-muted-foreground'}>
                    Nenhuma localização cadastrada.
                  </TableCell>
                </TableRow>
              ) : (
                localizacoes.map((localizacao) => (
                  <TableRow key={localizacao.id}>
                    <TableCell className={'font-medium'}>{localizacao.codigo}</TableCell>
                    <TableCell>{localizacao.prateleira}</TableCell>
                    <TableCell>{localizacao.fileira}</TableCell>
                    <TableCell>{localizacao.coluna}</TableCell>
                    <TableCell>{localizacao.caixa || '—'}</TableCell>
                    <TableCell>{localizacao.ativo ? 'Sim' : 'Não'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <LocalizacoesAdicionarLocalizacaoDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onCreated={() => setUpdateLocalizacoes((prev) => prev + 1)}
      />
    </Card>
  );
};
