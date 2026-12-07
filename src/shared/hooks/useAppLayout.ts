import { type LucideIcon, MapPin, Package } from 'lucide-react';

export const useAppLayout = () => {
  type menuProperties = {
    navbar: {
      title: string;
      items?: {
        title: string;
        url: string;
        icon: LucideIcon;
        subItems?: { title: string; url: string }[];
      }[];
    }[];
  };

  const menu: menuProperties = {
    navbar: [
      { title: 'Dashboard' },
      {
        title: 'Estoque',
        items: [
          {
            title: 'Produtos',
            url: '/produtos',
            icon: Package,
            subItems: [
              {
                title: 'Adicionar Produto',
                url: '/produtos/adicionar',
              },
              {
                title: 'Procurar Produtos',
                url: '/produtos/pesquisar',
              },
              {
                title: 'Adicionados recentemente',
                url: '/produtos/recentes',
              },
            ],
          },
          {
            title: 'Localizações',
            url: '/localizacoes',
            icon: MapPin,
          },
        ],
      },
    ],
  };
  return menu;
};
