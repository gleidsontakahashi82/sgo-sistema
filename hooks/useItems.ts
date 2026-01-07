import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ContractItem } from '../types';

export const useItems = () => {
    const [items, setItems] = useState<ContractItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchItems = async () => {
        try {
            const { data, error } = await supabase
                .from('contract_items')
                .select('*')
                .order('description');

            if (error) throw error;

            // Adaptar snake_case para camelCase se necessário, ou usar tipos compatíveis.
            // O tipo ContractItem usa camelCase. Precisamos mapear.
            const mappedItems: ContractItem[] = (data || []).map((i: any) => ({
                id: i.id,
                description: i.description,
                category: i.category,
                estimatedQuantity: i.estimated_quantity,
                unitValueNoBDI: i.unit_value_no_bdi,
                bdi: i.bdi,
                unitValueWithBDI: i.unit_value_with_bdi,
                expenseElement: i.expense_element,
                subItem: i.sub_item,
                used: 0, // Será calculado em outro lugar ou via join? Por enquanto 0.
                balance: i.estimated_quantity // Temporário
            }));

            setItems(mappedItems);
        } catch (error) {
            console.error('Erro ao buscar itens:', error);
        } finally {
            setLoading(false);
        }
    };

    const createItem = async (item: Omit<ContractItem, 'id' | 'used' | 'balance'>) => {
        const { error } = await supabase.from('contract_items').insert({
            description: item.description,
            category: item.category,
            estimated_quantity: item.estimatedQuantity,
            unit_value_no_bdi: item.unitValueNoBDI,
            bdi: item.bdi,
            unit_value_with_bdi: item.unitValueWithBDI,
            expense_element: item.expenseElement,
            sub_item: item.subItem
        });
        if (error) throw error;
        fetchItems();
    };

    const deleteItem = async (id: string) => {
        const { error } = await supabase.from('contract_items').delete().eq('id', id);
        if (error) throw error;
        fetchItems();
    };

    useEffect(() => {
        fetchItems();
    }, []);

    return { items, loading, refreshItems: fetchItems, createItem, deleteItem };
};
