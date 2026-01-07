import React, { useState } from 'react';
import { ContractItem, ServiceCategory } from '../types';

interface ItemFormProps {
    onSubmit: (item: Omit<ContractItem, 'id' | 'used' | 'balance'>) => void;
    onCancel: () => void;
}

const ItemForm: React.FC<ItemFormProps> = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        description: '',
        category: ServiceCategory.JARDINAGEM,
        estimatedQuantity: 0,
        unitValueNoBDI: 0,
        bdi: 25.0, // Default BDI
        expenseElement: '',
        subItem: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const unitValueWithBDI = formData.unitValueNoBDI * (1 + formData.bdi / 100);

        onSubmit({
            ...formData,
            unitValueWithBDI
        });
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 max-w-2xl mx-auto">
            <h3 className="text-xl font-bold mb-4">Adicionar Item ao Contrato</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Descrição do Item</label>
                    <textarea
                        required
                        className="w-full p-2 border rounded-lg"
                        rows={2}
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Ex: Serviço de Jardinagem - Diária de Jardineiro..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Categoria</label>
                        <select
                            className="w-full p-2 border rounded-lg"
                            value={formData.category}
                            onChange={e => setFormData({ ...formData, category: e.target.value as ServiceCategory })}
                        >
                            {Object.values(ServiceCategory).map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quantidade Estimada</label>
                        <input
                            type="number"
                            required
                            min="1"
                            className="w-full p-2 border rounded-lg"
                            value={formData.estimatedQuantity}
                            onChange={e => setFormData({ ...formData, estimatedQuantity: parseFloat(e.target.value) })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Valor Unit. (Sem BDI)</label>
                        <input
                            type="number"
                            step="0.01"
                            required
                            className="w-full p-2 border rounded-lg"
                            value={formData.unitValueNoBDI}
                            onChange={e => setFormData({ ...formData, unitValueNoBDI: parseFloat(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">BDI (%)</label>
                        <input
                            type="number"
                            step="0.01"
                            required
                            className="w-full p-2 border rounded-lg"
                            value={formData.bdi}
                            onChange={e => setFormData({ ...formData, bdi: parseFloat(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Valor Final</label>
                        <div className="w-full p-2 bg-gray-100 rounded-lg text-gray-700 font-bold">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.unitValueNoBDI * (1 + formData.bdi / 100))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Elem. Despesa (Opcional)</label>
                        <input
                            className="w-full p-2 border rounded-lg"
                            value={formData.expenseElement}
                            onChange={e => setFormData({ ...formData, expenseElement: e.target.value })}
                            placeholder="Ex: 339037"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Subitem (Opcional)</label>
                        <input
                            className="w-full p-2 border rounded-lg"
                            value={formData.subItem}
                            onChange={e => setFormData({ ...formData, subItem: e.target.value })}
                            placeholder="Ex: 01"
                        />
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button type="button" onClick={onCancel} className="flex-1 py-2 text-gray-500 font-medium">Cancelar</button>
                    <button type="submit" className="flex-1 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700">Salvar Item</button>
                </div>
            </form>
        </div>
    );
};

export default ItemForm;
