
export enum ServiceCategory {
  JARDINAGEM = 'Jardinagem',
  DIARISTA = 'Diarista',
  MATERIAL = 'Material/Suprimento',
  OUTROS = 'Outros'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'fiscal';
}

export interface ContractItem {
  id: string;
  description: string;
  location?: string;
  estimatedQuantity: number;
  unitValueNoBDI: number;
  bdi: number;
  unitValueWithBDI: number;
  expenseElement: string;
  subItem: string;
  category: ServiceCategory;
  used: number;
  balance: number;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  areaSize?: number;
}

export interface ServiceOrder {
  id: string;
  osNumber: string;
  date: string;
  type: ServiceCategory;
  locationId: string;
  contractItemId: string;
  quantity: number;
  unitValue: number;
  totalValue: number;
  seiLink?: string;
  observations?: string;
  status: 'Pendente' | 'Concluída' | 'Cancelada';
  isAttested: boolean;
  attestDate?: string;
  paymentMonth?: string;
  paymentProcess?: string;
}
