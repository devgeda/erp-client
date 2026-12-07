import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
} from 'react-router-dom';
import { AppLayout } from '@/shared/layouts/AppLayout.tsx';
import { EstoquePage } from '@/features/estoque/pages/EstoquePage.tsx';
import { LoginPage } from '@/features/autenticacao/LoginPage.tsx';
import { PesquisarProduto } from '@/features/estoque/pages/PesquisarProduto.tsx';
import { AdicionarProduto } from '@/features/estoque/pages/AdicionarProduto.tsx';
import { AdicionarProdutoLocalizacoes } from '@/features/estoque/pages/AdicionarProdutoLocalizacoes.tsx';
import { AdicionarProdutoQuantidades } from '@/features/estoque/pages/AdicionarProdutoQuantidades.tsx';
import { SignupPage } from '@/features/autenticacao/SignupPage.tsx';
import { Localizacoes } from '@/features/estoque/pages/Localizacoes.tsx';
import { VisualizarProduto } from '@/features/estoque/pages/VisualizarProduto.tsx';
import { EditarProduto } from '@/features/estoque/pages/EditarProduto.tsx';
import { HistoricoProduto } from '@/features/estoque/pages/HistoricoProduto.tsx';
import { CategoriasPage } from '@/features/estoque/pages/CategoriasPage.tsx';
import { ProdutosRecentesPage } from '@/features/estoque/pages/ProdutosRecentesPage.tsx';

export function ProtectedRoute() {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to={'/log-in'} />;
  }

  return <Outlet />;
}

export function PublicRoute() {
  const token = localStorage.getItem('token');

  if (token) {
    return <Navigate to={'/produtos/pesquisar'} />;
  }

  return <Outlet />;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={'/produtos/pesquisar'} replace />,
  },
  {
    element: <PublicRoute />,
    children: [
      { path: '/log-in', element: <LoginPage /> },
      { path: '/sign-up', element: <SignupPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            element: <EstoquePage />,
            children: [
              {
                path: '/produtos',
                element: <Navigate to={'/produtos/pesquisar'} replace />,
              },
              {
                path: '/produtos/adicionar',
                element: <AdicionarProduto />,
                handle: {
                  pageTitle: 'Adicionar Produto',
                },
              },
              {
                path: '/categorias',
                element: <CategoriasPage />,
                handle: { pageTitle: 'Categorias' },
              },
              {
                path: '/produtos/adicionar/:produtoId/localizacoes',
                element: <AdicionarProdutoLocalizacoes />,
                handle: { pageTitle: 'Localizações do Produto' },
              },
              {
                path: '/produtos/adicionar/:produtoId/quantidades',
                element: <AdicionarProdutoQuantidades />,
                handle: { pageTitle: 'Quantidades por Estoque' },
              },
              {
                path: '/produtos/pesquisar',
                element: <PesquisarProduto />,
                handle: { pageTitle: 'Pesquisar Produto' },
              },
              {
                path: '/produtos/recentes',
                element: <ProdutosRecentesPage />,
                handle: { pageTitle: 'Produtos Adicionados Recentemente' },
              },
              {
                path: '/produtos/:produtoId',
                element: <VisualizarProduto />,
                handle: { pageTitle: 'Visualizar Produto' },
              },
              {
                path: '/produtos/:produtoId/editar',
                element: <EditarProduto />,
                handle: { pageTitle: 'Editar Produto' },
              },
              {
                path: '/produtos/:produtoId/historico',
                element: <HistoricoProduto />,
                handle: { pageTitle: 'Histórico do Produto' },
              },
              {
                path: '/localizacoes',
                element: <Localizacoes />,
                handle: { pageTitle: 'Localizações' },
              },
            ],
          },
        ],
      },
    ],
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
