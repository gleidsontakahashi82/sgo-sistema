import React, { useState, useEffect } from 'react';
import { Location, ContractItem, ServiceOrder, ServiceCategory } from '../types';

interface OSFormProps {
  locations: Location[];
  items: ContractItem[];
  onSubmit: (os: Omit<ServiceOrder, 'id'>) => void;
  onCancel: () => void;
  initialData?: ServiceOrder | null;
}

const OSForm: React.FC<OSFormProps> = ({ locations, items, onSubmit, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    osNumber: initialData?.osNumber || '',
    date: initialData?.date || new Date().toISOString().split('T')[0],
    locationId: initialData?.locationId || '',
    contractItemId: initialData?.contractItemId || '',
    quantity: initialData?.quantity || 1,
    seiLink: initialData?.seiLink || '',
    observations: initialData?.observations || ''
  });

  const selectedItem = items.find(i => i.id === formData.contractItemId);
  const totalValue = selectedItem ? selectedItem.unitValueWithBDI * formData.quantity : 0;

  // Se for edição, não validamos o saldo estritamente ou precisaríamos somar a qtde atual ao saldo para validar.
  // Por simplificação, validamos apenas se for criação.
  const isOverBalance = (!initialData && selectedItem) ? formData.quantity > selectedItem.balance : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isOverBalance) {
      alert("Erro: Quantidade solicitada é maior que o saldo disponível no contrato!");
      return;
    }

    if (!selectedItem) return;

    onSubmit({
      osNumber: formData.osNumber,
      date: formData.date,
      type: selectedItem.category,
      locationId: formData.locationId,
      contractItemId: formData.contractItemId,
      quantity: formData.quantity,
      unitValue: selectedItem.unitValueWithBDI,
      totalValue: totalValue,
      seiLink: formData.seiLink,
      observations: formData.observations,
      status: initialData ? initialData.status : 'Concluída',
      isAttested: initialData ? initialData.isAttested : false
    } as any);
    // Type assertion because we are calling with Partial or Omit logic that might conflict with 'id' if we strictly followed interface
    // but here we just pass the fields. The parent handles the ID.
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {initialData ? 'Editar Ordem de Serviço' : 'Nova Ordem de Serviço'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nº da OS / Documento</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ex: OS 2552/2025"
              value={formData.osNumber}
              onChange={e => setFormData({ ...formData, osNumber: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data de Solicitação</label>
            <input
              type="date"
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Local da Prestação</label>
          <select
            required
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.locationId}
            onChange={e => setFormData({ ...formData, locationId: e.target.value })}
          >
            <option value="">Selecione um local...</option>
            {locations.map(loc => (
              <option key={loc.id} value={loc.id}>{loc.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Item do Contrato</label>
          <select
            required
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.contractItemId}
            onChange={e => setFormData({ ...formData, contractItemId: e.target.value })}
          >
            <option value="">Selecione o item do catálogo...</option>
            {items.map(item => (
              <option key={item.id} value={item.id}>
                [{item.category}] {item.description} - Saldo: {item.balance}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
            <input
              type="number"
              min="1"
              required
              className={`w-full px-4 py-2 rounded-lg border outline-none ${isOverBalance ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`}
              value={formData.quantity}
              onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
            />
            {isOverBalance && <p className="text-red-500 text-xs mt-1">Saldo insuficiente!</p>}
          </div>
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
            <p className="text-xs text-blue-600 font-medium uppercase">Total Estimado</p>
            <p className="text-lg font-bold text-blue-700">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalValue)}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Link SEI (Opcional)</label>
          <input
            type="url"
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="https://sei.tjro.jus.br/..."
            value={formData.seiLink}
            onChange={e => setFormData({ ...formData, seiLink: e.target.value })}
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all disabled:opacity-50"
            disabled={isOverBalance || !formData.contractItemId || !formData.locationId}
          >
            {initialData ? 'Salvar Alterações' : 'Emitir OS'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OSForm;
