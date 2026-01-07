
import { ContractItem, Location, ServiceCategory } from '../types';

export const INITIAL_LOCATIONS: Location[] = [
  { id: '1', name: 'Edifício Sede', address: 'Rua José Camacho, n.º 585, Olaria', city: 'Porto Velho', state: 'RO', areaSize: 16622.21 },
  { id: '2', name: 'Fórum Geral', address: 'Av. Pinheiro Machado, n. 777, Olaria', city: 'Porto Velho', state: 'RO', areaSize: 33737.89 },
  { id: '3', name: 'Ariquemes', address: 'Av. Juscelino Kubtschek, n. 2365', city: 'Ariquemes', state: 'RO', areaSize: 13089.21 },
  { id: '4', name: 'Cacoal', address: 'Av. Cuiabá, n. 2025', city: 'Cacoal', state: 'RO', areaSize: 5849.15 },
  { id: '5', name: 'Ji-Paraná', address: 'Av. Brasil, n. 595', city: 'Ji-Paraná', state: 'RO', areaSize: 9426.75 },
  { id: '6', name: 'Vilhena', address: 'Av. Luiz Mazziero, n. 4432', city: 'Vilhena', state: 'RO', areaSize: 7895.00 },
];

export const INITIAL_CONTRACT_ITEMS: ContractItem[] = [
  // Jardinagem (from Page 1/5)
  {
    id: 'gard-1',
    description: 'Jardinagem - Edifício-Sede',
    location: 'Edifício Sede',
    estimatedQuantity: 4,
    unitValueNoBDI: 1519.63,
    bdi: 0.0865,
    unitValueWithBDI: 1651.08,
    expenseElement: '33.90.39',
    subItem: '79',
    category: ServiceCategory.JARDINAGEM,
    used: 0,
    balance: 4
  },
  {
    id: 'gard-2',
    description: 'Jardinagem - Fórum Geral',
    location: 'Fórum Geral',
    estimatedQuantity: 4,
    unitValueNoBDI: 22.59,
    bdi: 0.0865,
    unitValueWithBDI: 24.55,
    expenseElement: '33.90.39',
    subItem: '79',
    category: ServiceCategory.JARDINAGEM,
    used: 0,
    balance: 4
  },
  // Diaristas (from Page 2)
  {
    id: 'diar-1',
    description: 'Diarista - Servente c/ Insalubridade',
    estimatedQuantity: 10,
    unitValueNoBDI: 160.00,
    bdi: 0.0865,
    unitValueWithBDI: 173.84,
    expenseElement: '33.90.39',
    subItem: '78',
    category: ServiceCategory.DIARISTA,
    used: 0,
    balance: 10
  },
  {
    id: 'diar-2',
    description: 'Diarista - Copeira',
    estimatedQuantity: 10,
    unitValueNoBDI: 147.67,
    bdi: 0.0865,
    unitValueWithBDI: 160.44,
    expenseElement: '33.90.37',
    subItem: '10',
    category: ServiceCategory.DIARISTA,
    used: 0,
    balance: 10
  },
  // Materiais (from Page 3)
  {
    id: 'mat-1',
    description: 'Toalha de mesa, medindo 1,45 m x 1,32 m.',
    estimatedQuantity: 40,
    unitValueNoBDI: 6.50,
    bdi: 0.0865,
    unitValueWithBDI: 7.06,
    expenseElement: '33.90.39',
    subItem: '46',
    category: ServiceCategory.MATERIAL,
    used: 0,
    balance: 40
  },
  {
    id: 'mat-2',
    description: 'Beca.',
    estimatedQuantity: 150,
    unitValueNoBDI: 22.50,
    bdi: 0.0865,
    unitValueWithBDI: 24.45,
    expenseElement: '33.90.39',
    subItem: '46',
    category: ServiceCategory.MATERIAL,
    used: 0,
    balance: 150
  }
];
