import React, { useState } from 'react';
import { ServiceOrder, Location, ContractItem } from '../types';
import { CheckCircle, Clock, FileCheck, ExternalLink, Pencil, Trash2 } from 'lucide-react';

interface OSListProps {
  orders: ServiceOrder[];
  locations: Location[];
  items: ContractItem[];
  onAttest: (id: string, data: { attestDate: string; paymentMonth: string; paymentProcess: string }) => void;
  onDelete: (id: string) => void;
  onEdit: (os: ServiceOrder) => void;
}

const OSList: React.FC<OSListProps> = ({ orders, locations, items, onAttest, onDelete, onEdit }) => {
  const [attestingId, setAttestingId] = useState<string | null>(null);
  const [attestForm, setAttestForm] = useState({
    attestDate: new Date().toISOString().split('T')[0],
    paymentMonth: new Date().toISOString().slice(0, 7),
    paymentProcess: ''
  });

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const getLocationName = (id: string) => locations.find(l => l.id === id)?.name || 'N/A';
  const getItemName = (id: string) => items.find(i => i.id === id)?.description || 'N/A';

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold">Histórico de Ordens de Serviço</h3>
          <div className="flex gap-2">
            <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 bg-green-100 text-green-700 rounded-full">
              <CheckCircle size={12} /> Atestadas
            </span>
            <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 bg-amber-100 text-amber-700 rounded-full">
              <Clock size={12} /> Pendentes
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Status/OS</th>
                <th className="px-6 py-4 font-medium">Data</th>
                <th className="px-6 py-4 font-medium">Local</th>
                <th className="px-6 py-4 font-medium">Item</th>
                <th className="px-6 py-4 font-medium text-right">Valor</th>
                <th className="px-6 py-4 font-medium text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400">Nenhuma OS encontrada.</td>
                </tr>
              ) : (
                orders.map((os) => (
                  <tr key={os.id} className={`hover:bg-gray-50 transition-colors ${os.isAttested ? 'bg-green-50/30' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-blue-600">{os.osNumber}</span>
                        {os.isAttested ? (
                          <span className="text-[10px] text-green-600 font-bold uppercase">Atestada em {new Date(os.attestDate!).toLocaleDateString('pt-BR')}</span>
                        ) : (
                          <span className="text-[10px] text-amber-600 font-bold uppercase">Aguardando Atesto</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">{new Date(os.date).toLocaleDateString('pt-BR')}</td>
                    <td className="px-6 py-4">{getLocationName(os.locationId)}</td>
                    <td className="px-6 py-4 truncate max-w-[200px]">{getItemName(os.contractItemId)}</td>
                    <td className="px-6 py-4 text-right font-semibold">{formatCurrency(os.totalValue)}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        {os.seiLink && (
                          <a href={os.seiLink} target="_blank" className="p-1.5 text-blue-500 hover:bg-blue-50 rounded" title="Ver no SEI">
                            <ExternalLink size={16} />
                          </a>
                        )}
                        {!os.isAttested ? (
                          <>
                            <button
                              onClick={() => onEdit(os)}
                              className="p-1.5 text-slate-500 hover:bg-slate-100 rounded"
                              title="Editar"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm('Tem certeza que deseja excluir esta OS?')) {
                                  onDelete(os.id);
                                }
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                              title="Excluir"
                            >
                              <Trash2 size={16} />
                            </button>
                            <button
                              onClick={() => setAttestingId(os.id)}
                              className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 ml-2"
                            >
                              <FileCheck size={14} /> Atestar
                            </button>
                          </>
                        ) : (
                          <div className="text-[10px] text-gray-400 text-center">
                            Ref: {os.paymentMonth}<br />
                            {os.paymentProcess}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {attestingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <FileCheck className="text-blue-600" /> Atestar Execução
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Data do Atesto</label>
                <input
                  type="date"
                  className="w-full p-2 border rounded-lg"
                  value={attestForm.attestDate}
                  onChange={e => setAttestForm({ ...attestForm, attestDate: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mês de Referência do Pagamento</label>
                <input
                  type="month"
                  className="w-full p-2 border rounded-lg"
                  value={attestForm.paymentMonth}
                  onChange={e => setAttestForm({ ...attestForm, paymentMonth: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Processo SEI de Pagamento</label>
                <input
                  type="text"
                  placeholder="Ex: 0001234-55.2025.8.22.0000"
                  className="w-full p-2 border rounded-lg"
                  value={attestForm.paymentProcess}
                  onChange={e => setAttestForm({ ...attestForm, paymentProcess: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setAttestingId(null)} className="flex-1 py-2 text-gray-500 font-medium">Cancelar</button>
              <button
                onClick={() => {
                  if (attestingId) {
                    onAttest(attestingId, attestForm);
                    setAttestingId(null);
                  }
                }}
                className="flex-1 py-2 bg-green-600 text-white font-bold rounded-lg shadow-lg shadow-green-100 hover:bg-green-700"
              >
                Confirmar Atesto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OSList;
