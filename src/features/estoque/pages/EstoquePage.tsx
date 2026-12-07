import { Outlet, useMatches } from 'react-router-dom';

// Componentes shadcn/ui.
export const sectionTitle = 'ESTOQUE';

export const EstoquePage = () => {
  const matches = useMatches();

  // Pega a rota filha que está ativa no momento
  const currentMatch = matches[matches.length - 1];
  const handle = currentMatch?.handle as { pageTitle?: string } | undefined;

  return (
    <div className={'mx-auto flex w-full flex-col gap-4 p-4'}>
      <div className={'grid gap-1'}>
        <h1 className={'text-xl font-semibold'}>{sectionTitle}</h1>
        <p className={'text-sm text-muted-foreground'}>
          {handle?.pageTitle ?? 'Seção de produtos'}
        </p>
      </div>
      <Outlet />
    </div>
  );
};
