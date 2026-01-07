import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ServiceOrder } from '../types';

export const useOrders = () => {
    const [orders, setOrders] = useState<ServiceOrder[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const { data, error } = await supabase
                .from('service_orders')
                .select('*, contract_items (category)')
                .order('created_at', { ascending: false });

            if (error) throw error;

            const mappedOrders: ServiceOrder[] = (data || []).map((o: any) => ({
                id: o.id,
                osNumber: o.os_number,
                date: o.date,
                type: o.contract_items?.category || 'Outros',
                locationId: o.location_id,
                contractItemId: o.contract_item_id,
                quantity: o.quantity,
                unitValue: o.unit_value,
                totalValue: o.total_value,
                seiLink: o.sei_link,
                observations: o.observations,
                status: o.status,
                isAttested: o.is_attested,
                attestDate: o.attest_date,
                paymentMonth: o.payment_month,
                paymentProcess: o.payment_process
            }));

            setOrders(mappedOrders);
        } catch (error) {
            console.error('Erro ao buscar ordens:', error);
        } finally {
            setLoading(false);
        }
    };

    const createOrder = async (order: Omit<ServiceOrder, 'id' | 'isAttested' | 'status'>) => {
        const { error } = await supabase.from('service_orders').insert({
            os_number: order.osNumber,
            date: order.date,
            location_id: order.locationId,
            contract_item_id: order.contractItemId,
            quantity: order.quantity,
            unit_value: order.unitValue,
            total_value: order.totalValue,
            sei_link: order.seiLink,
            observations: order.observations,
            status: 'Pendente'
        });

        if (error) throw error;
        fetchOrders();
    };

    const attestOrder = async (id: string, attestData: { attestDate: string; paymentMonth: string; paymentProcess: string }) => {
        const { error } = await supabase.from('service_orders').update({
            is_attested: true,
            status: 'Concluída',
            attest_date: attestData.attestDate,
            payment_month: attestData.paymentMonth,
            payment_process: attestData.paymentProcess
        }).eq('id', id);

        if (error) throw error;
        fetchOrders();
    };

    const updateOrder = async (id: string, updates: Partial<ServiceOrder>) => {
        const dbUpdates: any = {};
        if (updates.osNumber) dbUpdates.os_number = updates.osNumber;
        if (updates.date) dbUpdates.date = updates.date;
        if (updates.locationId) dbUpdates.location_id = updates.locationId;
        if (updates.contractItemId) dbUpdates.contract_item_id = updates.contractItemId;
        if (updates.quantity) dbUpdates.quantity = updates.quantity;
        if (updates.unitValue) dbUpdates.unit_value = updates.unitValue;
        if (updates.totalValue) dbUpdates.total_value = updates.totalValue;
        if (updates.seiLink) dbUpdates.sei_link = updates.seiLink;
        if (updates.observations) dbUpdates.observations = updates.observations;

        const { error } = await supabase.from('service_orders').update(dbUpdates).eq('id', id);
        if (error) throw error;
        fetchOrders();
    };

    const deleteOrder = async (id: string) => {
        const { error } = await supabase.from('service_orders').delete().eq('id', id);
        if (error) throw error;
        fetchOrders();
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    return { orders, loading, refreshOrders: fetchOrders, createOrder, attestOrder, updateOrder, deleteOrder };
};
