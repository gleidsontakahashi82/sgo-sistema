
import React, { useState } from 'react';
import { ServiceOrder, ContractItem, Location } from '../types';
import { Printer, Download, Filter, FileSpreadsheet } from 'lucide-react';

interface ReportsProps {
  orders: ServiceOrder[];
  items: ContractItem[];
  locations: Location[];
}

const Reports: React.FC<ReportsProps> = ({ orders, items, locations }) => {
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7));

  const filteredOrders = orders.filter(o => o.paymentMonth === filterMonth && o.isAttested);
  
  const totalValue = filteredOrders.reduce((acc, o) => acc + o.totalValue, 0);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const getItemDesc = (id: string) => items.find(i => i.id === id)?.description || '';
  const getLocName = (id: string) => locations.find(l => l.id === id)?.name || '';

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (filteredOrders.length === 0) return;

    const headers = ["Nº OS", "Data OS", "Local", "Item", "Processo Pagamento", "Quantidade", "V. Unitário", "Total"];
    const rows = filteredOrders.map(os => [
      os.osNumber,
      new Date(os.date).toLocaleDateString('pt-BR'),
      getLocName(os.locationId),
      getItemDesc(os.contractItemId).replace(/,/g, ';'), // Evitar quebra no CSV
      os.paymentProcess || '',
      os.quantity.toString(),
      os.unitValue.toFixed(2),
      os.totalValue.toFixed(2)
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.join(","))
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Relatorio_SGO_${filterMonth}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 md:p-10 rounded-xl border border-gray-100 shadow-sm print:shadow-none print:border-none print:p-0">
        
        {/* Cabeçalho do Relatório (Apenas Visível na Impressão) */}
        <div className="hidden print:block mb-10 text-center border-b-2 border-gray-900 pb-6">
          <h1 className="text-2xl font-bold uppercase">Sistema de Gestão de Contratos - SGO</h1>
          <h2 className="text-lg font-semibold mt-1">Relatório de Execução e Liquidação Financeira</h2>
          <p className="text-sm mt-2">Documento gerado em: {new Date().toLocaleString('pt-BR')}</p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 no-print">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Relatório de Fechamento Mensal</h3>
            <p className="text-sm text-gray-500">Ordens de serviço liquidadas para o processo de pagamento</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border focus-within:ring-2 focus-within:ring-blue-500">
              <Filter size={16} className="text-gray-400" />
              <input 
                type="month" 
                className="bg-transparent text-sm font-semibold outline-none"
                value={filterMonth}
                onChange={e => setFilterMonth(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleExportCSV}
                disabled={filteredOrders.length === 0}
                className="p-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors border border-green-200 disabled:opacity-50"
                title="Exportar para CSV (Excel)"
              >
                <FileSpreadsheet size={20} />
              </button>
              <button 
                onClick={handlePrint}
                disabled={filteredOrders.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200 disabled:opacity-50"
              >
                <Printer size={18} />
                <span className="font-semibold text-sm">Imprimir</span>
              </button>
            </div>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-24 text-center border-2 border-dashed rounded-2xl border-gray-100 bg-gray-50/50">
            <div className="bg-gray-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter size={32} className="text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium max-w-xs mx-auto">Nenhuma ordem de serviço foi atestada para o mês selecionado ({filterMonth}).</p>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Cards de Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border-l-4 border-blue-600 bg-blue-50/30 pl-4 py-3 rounded-r-lg">
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Mês de Referência</p>
                <p className="text-lg font-bold text-gray-800">{new Date(filterMonth + '-02').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).toUpperCase()}</p>
              </div>
              <div className="border-l-4 border-green-600 bg-green-50/30 pl-4 py-3 rounded-r-lg">
                <p className="text-xs font-bold text-green-600 uppercase tracking-wider mb-1">Total a Liquidar</p>
                <p className="text-lg font-bold text-green-700">{formatCurrency(totalValue)}</p>
              </div>
              <div className="border-l-4 border-gray-400 bg-gray-50 pl-4 py-3 rounded-r-lg">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Total de Documentos</p>
                <p className="text-lg font-bold text-gray-800">{filteredOrders.length} Ordens de Serviço</p>
              </div>
            </div>

            {/* Tabela de Dados */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-900 bg-gray-50 print:bg-transparent">
                    <th className="py-3 px-2 text-xs font-bold text-gray-900 uppercase">Nº OS / DOC</th>
                    <th className="py-3 px-2 text-xs font-bold text-gray-900 uppercase">Proc. Pagamento</th>
                    <th className="py-3 px-2 text-xs font-bold text-gray-900 uppercase">Local/Unidade</th>
                    <th className="py-3 px-2 text-xs font-bold text-gray-900 uppercase">Descrição do Serviço/Item</th>
                    <th className="py-3 px-2 text-right text-xs font-bold text-gray-900 uppercase">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredOrders.map(os => (
                    <tr key={os.id} className="print:break-inside-avoid">
                      <td className="py-4 px-2 font-bold text-sm text-blue-700 print:text-black">{os.osNumber}</td>
                      <td className="py-4 px-2 text-sm">{os.paymentProcess || '---'}</td>
                      <td className="py-4 px-2 text-sm font-medium">{getLocName(os.locationId)}</td>
                      <td className="py-4 px-2 text-[11px] text-gray-600 leading-tight">
                        {getItemDesc(os.contractItemId)}
                        <span className="block text-[10px] text-gray-400 mt-0.5 no-print">Atestado em: {new Date(os.attestDate!).toLocaleDateString('pt-BR')}</span>
                      </td>
                      <td className="py-4 px-2 text-right font-bold text-sm">{formatCurrency(os.totalValue)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-900">
                    <td colSpan={4} className="py-6 px-2 text-right font-bold text-gray-900 uppercase">VALOR TOTAL DO LOTE DE PAGAMENTO:</td>
                    <td className="py-6 px-2 text-right font-extrabold text-blue-600 text-xl print:text-black">{formatCurrency(totalValue)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Espaço para Assinaturas (Apenas Impressão) */}
            <div className="hidden print:block mt-32">
              <div className="flex justify-between gap-10">
                <div className="text-center flex-1">
                   <div className="border-t-2 border-black pt-4">
                     <p className="text-sm font-bold uppercase">Gestor do Contrato</p>
                     <p className="text-xs text-gray-600">(Assinatura e Carimbo)</p>
                   </div>
                </div>
                <div className="text-center flex-1">
                   <div className="border-t-2 border-black pt-4">
                     <p className="text-sm font-bold uppercase">Fiscal Requisitante</p>
                     <p className="text-xs text-gray-600">(Assinatura e Carimbo)</p>
                   </div>
                </div>
                <div className="text-center w-48">
                   <div className="border-t-2 border-black pt-4">
                     <p className="text-sm font-bold uppercase">Data</p>
                     <p className="text-sm mt-1">_____/_____/_________</p>
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 1.5cm;
          }
          body { 
            background-color: white !important; 
            padding: 0 !important;
            margin: 0 !important;
          }
          .no-print { display: none !important; }
          .print-m-0 { margin: 0 !important; padding: 0 !important; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border-bottom: 1px solid #eee !important; }
          tr { page-break-inside: avoid; }
        }
      `}</style>
    </div>
  );
};

export default Reports;
