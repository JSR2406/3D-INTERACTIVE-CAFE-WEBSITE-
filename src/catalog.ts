export type ViewType = 'shop' | 'espresso' | 'pastry';

export interface MenuItem {
  id: string;
  name: string;
  cents: number;
  description: string;
  icon: string;
}

export const DRINKS: MenuItem[] = [
  { 
    id: 'd1',
    name: 'Espresso', 
    cents: 350, 
    description: 'Rich, bold, and intense double shot.',
    icon: '☕'
  },
  { 
    id: 'd2',
    name: 'Cappuccino', 
    cents: 475, 
    description: 'Equal parts espresso, steamed milk, and foam.',
    icon: '☕'
  },
  { 
    id: 'd3',
    name: 'Oat Milk Latte', 
    cents: 525, 
    description: 'Smooth espresso with creamy oat milk.',
    icon: '☕'
  },
  { 
    id: 'd4',
    name: 'Cold Brew', 
    cents: 450, 
    description: 'Slow-steeped for 18 hours for a smooth finish.',
    icon: '☕'
  },
  { 
    id: 'd5',
    name: 'Matcha Latte', 
    cents: 550, 
    description: 'Premium ceremonial grade matcha with milk.',
    icon: '☕'
  },
];

export const PASTRIES: MenuItem[] = [
  { 
    id: 'p1',
    name: 'Butter Croissant', 
    cents: 395, 
    description: 'Flaky, buttery, and golden brown.',
    icon: '🥐'
  },
  { 
    id: 'p2',
    name: 'Pain au Chocolat', 
    cents: 450, 
    description: 'Traditional French pastry with dark chocolate.',
    icon: '🥐'
  },
  { 
    id: 'p3',
    name: 'Almond Danish', 
    cents: 425, 
    description: 'Sweet pastry filled with almond cream.',
    icon: '🥐'
  },
  { 
    id: 'p4',
    name: 'Blueberry Muffin', 
    cents: 375, 
    description: 'Bursting with fresh berries and a crumble top.',
    icon: '🥐'
  },
  { 
    id: 'p5',
    name: 'Lemon Tart', 
    cents: 595, 
    description: 'Zesty lemon curd in a shortcrust pastry.',
    icon: '🥐'
  },
];

