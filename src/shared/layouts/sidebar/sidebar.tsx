// shadcn/ui.
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/shared/components/ui/sidebar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';

// lucid-react.
import { ChevronRight } from 'lucide-react';

import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAppLayout } from '@/shared/hooks/useAppLayout';

export function LayoutSidebar() {
  const { ...menu } = useAppLayout();
  const { pathname } = useLocation();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const isActive = (url: string) =>
    pathname === url || (url !== '/' && pathname.startsWith(`${url}/`));

  return (
    <Sidebar collapsible={'icon'}>
      <SidebarHeader />
      <SidebarContent>
        {menu.navbar.map((section) => (
          <SidebarGroup key={section.title}>
            <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items?.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    {item.subItems?.length ? (
                      <Collapsible
                        asChild
                        open={openMenus[item.url] ?? isActive(item.url)}
                        onOpenChange={(open) =>
                          setOpenMenus((current) => ({
                            ...current,
                            [item.url]: open,
                          }))
                        }
                        className={'group/collapsible'}
                      >
                        <div>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton
                              isActive={isActive(item.url)}
                              tooltip={item.title}
                            >
                              <item.icon />
                              <span>{item.title}</span>
                              <ChevronRight
                                aria-hidden={'true'}
                                className={
                                  'ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90'
                                }
                              />
                            </SidebarMenuButton>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.subItems.map((subItem) => (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={isActive(subItem.url)}
                                  >
                                    <Link to={subItem.url}>
                                      <span>{subItem.title}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </div>
                      </Collapsible>
                    ) : (
                      <SidebarMenuButton
                        asChild
                        isActive={isActive(item.url)}
                        tooltip={item.title}
                      >
                        <Link to={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter></SidebarFooter>
    </Sidebar>
  );
}
