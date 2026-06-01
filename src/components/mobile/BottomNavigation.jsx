import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  LayoutDashboard,
  Building2,
  FileCheck2,
  Wrench,
  Menu,
  Files
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BottomNavigation({ user, onMenuClick }) {
  const location = useLocation();

  const getNavItems = () => {
    // Check both app_metadata and user_metadata
    const appMetadata = user?.app_metadata || {};
    const metadata = user?.user_metadata || {};

    // Check all possible locations for role
    const userRole = appMetadata.role || appMetadata.permissions_role ||
      metadata.role || metadata.permissions_role ||
      user?.role || 'basic';

    const accountType = metadata.account_type || user?.account_type;

    if (['admin', 'super_admin', 'org_admin'].includes(userRole)) {
      return [
        { name: 'Dashboard', icon: LayoutDashboard, page: 'Dashboard' },
        { name: 'Properties', icon: Building2, page: 'Properties' },
        { name: 'Documents', icon: Files, page: 'Documents' },
        { name: 'Work Orders', icon: Wrench, page: 'WorkOrderDashboard' },
        { name: 'More', icon: Menu, action: 'menu' },
      ];
    } else if (accountType === 'contractor' || userRole === 'contractor') {
      return [
        { name: 'My Jobs', icon: Wrench, page: 'ContractorPortal' },
        { name: 'More', icon: Menu, action: 'menu' },
      ];
    } else if (accountType === 'inspector' || userRole === 'inspector') {
      return [
        { name: 'Dashboard', icon: LayoutDashboard, page: 'Dashboard' },
        { name: 'Properties', icon: Building2, page: 'Properties' },
        { name: 'Documents', icon: Files, page: 'Documents' },
        { name: 'More', icon: Menu, action: 'menu' },
      ];
    } else {
      return [
        { name: 'Dashboard', icon: LayoutDashboard, page: 'Dashboard' },
        { name: 'More', icon: Menu, action: 'menu' },
      ];
    }
  };

  const navItems = getNavItems();

  const isActive = (page) => {
    if (!page) return false;
    return location.pathname.includes(page.toLowerCase());
  };

  const handleItemClick = (item, e) => {
    if (item.action === 'menu') {
      e.preventDefault();
      onMenuClick();
    }
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#151b23] border-t border-[#2d3748] safe-area-inset-bottom">
      <div className="grid grid-cols-5 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.page);

          if (item.action === 'menu') {
            return (
              <button
                key={item.name}
                onClick={(e) => handleItemClick(item, e)}
                className="flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-white transition-colors active:bg-[#1a2128]"
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs">{item.name}</span>
              </button>
            );
          }

          return (
            <Link
              key={item.name}
              to={createPageUrl(item.page)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 transition-colors active:bg-[#1a2128]",
                active
                  ? "text-emerald-500"
                  : "text-gray-400 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}