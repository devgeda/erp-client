import { Construction } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card.tsx';

type StockFeaturePlaceholderProps = {
  title: string;
  description: string;
  produtoId?: string;
};

export const StockFeaturePlaceholder = ({
  title,
  description,
  produtoId,
}: StockFeaturePlaceholderProps) => {
  const navigate = useNavigate();

  return (
    <Card className={'mx-auto w-full max-w-3xl p-4'}>
      <CardHeader className={'items-center text-center'}>
        <Construction aria-hidden={'true'} className={'size-8 text-muted-foreground'} />
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className={'text-center text-sm text-muted-foreground'}>
        Esta opção está disponível no menu de ações do produto, mas ainda não
        executa alterações nem solicitações ao servidor.
      </CardContent>
      <CardFooter className={'justify-center gap-2'}>
        {produtoId && (
          <Button
            type={'button'}
            variant={'outline'}
            onClick={() => navigate(`/produtos/${produtoId}`)}
          >
            Ver produto
          </Button>
        )}
        <Button
          type={'button'}
          onClick={() => navigate('/produtos/pesquisar')}
        >
          Voltar à pesquisa
        </Button>
      </CardFooter>
    </Card>
  );
};