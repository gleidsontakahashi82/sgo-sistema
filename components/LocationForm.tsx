import React, { useState } from 'react';
import { Location } from '../types';

interface LocationFormProps {
    onSubmit: (loc: Omit<Location, 'id'>) => void;
    onCancel: () => void;
}

const LocationForm: React.FC<LocationFormProps> = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        city: 'Porto Velho',
        state: 'RO',
        areaSize: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            ...formData,
            areaSize: formData.areaSize ? parseFloat(formData.areaSize) : undefined
        });
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 max-w-md mx-auto">
            <h3 className="text-xl font-bold mb-4">Adicionar Unidade</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nome da Unidade</label>
                    <input
                        required
                        className="w-full p-2 border rounded-lg"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ex: Fórum Geral"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Endereço</label>
                    <input
                        className="w-full p-2 border rounded-lg"
                        value={formData.address}
                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Rua, Número, Bairro"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Cidade</label>
                        <input
                            required
                            className="w-full p-2 border rounded-lg"
                            value={formData.city}
                            onChange={e => setFormData({ ...formData, city: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">UF</label>
                        <input
                            required
                            className="w-full p-2 border rounded-lg"
                            value={formData.state}
                            onChange={e => setFormData({ ...formData, state: e.target.value })}
                            maxLength={2}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Área (m²) - Opcional</label>
                    <input
                        type="number"
                        step="0.01"
                        className="w-full p-2 border rounded-lg"
                        value={formData.areaSize}
                        onChange={e => setFormData({ ...formData, areaSize: e.target.value })}
                    />
                </div>

                <div className="flex gap-3 mt-6">
                    <button type="button" onClick={onCancel} className="flex-1 py-2 text-gray-500 font-medium">Cancelar</button>
                    <button type="submit" className="flex-1 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700">Salvar</button>
                </div>
            </form>
        </div>
    );
};

export default LocationForm;
