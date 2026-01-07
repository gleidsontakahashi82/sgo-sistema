
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { ContractItem, ServiceOrder } from '../types';

interface DashboardProps {
  items: ContractItem[];
  orders: ServiceOrder[];
}

const Dashboard: React.FC<DashboardProps> = ({ items, orders }) => {
  const totalBudget = items.reduce((acc, item) => acc + (item.unitValueWithBDI * item.estimatedQuantity), 0);
  const totalSpent = orders.reduce((acc, os) => acc + (os.totalValue), 0);
  const totalAttested = orders.filter(o => o.isAttested).reduce((acc, os) => acc + (os.totalValue), 0);
  const remaining = totalBudget - totalSpent;

  const executionData = [
    { name: 'Liquidado (Atestado)', value: totalAttested, fill: '#10b981' },
    { name: 'Pendente Atesto', value: totalSpent - totalAttested, fill: '#f59e0b' },
    { name: 'Saldo Livre', value: remaining, fill: '#3b82f6' },
  ];

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 font-bold uppercase">Orçamento Total</p>
          <p className="text-xl font-extrabold text-gray-900 mt-1">{formatCurrency(totalBudget)}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs text-blue-500 font-bold uppercase">Empenhado (OS)</p>
          <p className="text-xl font-extrabold text-blue-600 mt-1">{formatCurrency(totalSpent)}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs text-green-500 font-bold uppercase">Liquidado (Atestado)</p>
          <p className="text-xl font-extrabold text-green-600 mt-1">{formatCurrency(totalAttested)}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs text-gray-400 font-bold uppercase">Saldo Disponível</p>
          <p className="text-xl font-extrabold text-gray-400 mt-1">{formatCurrency(remaining)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-6">Status da Execução Orçamentária</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={executionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={150} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {executionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-4 text-center w-full">Composição do Gasto</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={executionData}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {executionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4 w-full">
               {executionData.map(item => (
                 <div key={item.name} className="flex justify-between items-center text-xs">
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full" style={{backgroundColor: item.fill}}></div>
                     <span className="text-gray-600">{item.name}</span>
                   </div>
                   <span className="font-bold">{((item.value / totalBudget) * 100).toFixed(1)}%</span>
                 </div>
               ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
